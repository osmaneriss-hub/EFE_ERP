import { allocateFefo, stockLotsRaw, istanbulToday, nextNo } from "./stock.server.js";
import { fmt, scaled } from "./money.server.js";

const positive = (value, label) => {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) throw new Error(label + " pozitif olmalıdır.");
  return value;
};

export async function createVehicleLoadManifest(sr, actor, input) {
  const [vehicle, driver, warehouse] = await Promise.all([
    sr.entities.Vehicle.get(input.vehicle_id),
    sr.entities.Driver.get(input.driver_id),
    sr.entities.Warehouse.get(input.source_warehouse_id),
  ]);
  if (!vehicle.is_active || vehicle.status !== "active") throw new Error("Yükleme için etkin ve kullanıma uygun araç gerekli.");
  if (!driver.is_active) throw new Error("Yükleme için etkin sürücü gerekli.");
  if (vehicle.distributor_id && driver.distributor_id && vehicle.distributor_id !== driver.distributor_id) throw new Error("Araç ve sürücü aynı distribütöre bağlı olmalıdır.");
  if (!warehouse.is_active || warehouse.kind !== "main") throw new Error("Etkin ana kaynak depo seçilmelidir.");
  if (!vehicle.warehouse_id) throw new Error("Araç kartında araç içi stok deposu tanımlanmalıdır.");
  const vehicleWarehouse = await sr.entities.Warehouse.get(vehicle.warehouse_id);
  if (!vehicleWarehouse.is_active || vehicleWarehouse.id === warehouse.id) throw new Error("Etkin ve kaynak depodan farklı araç içi depo gerekli.");
  let route = null;
  if (input.route_id) {
    route = await sr.entities.DistributionRoute.get(input.route_id);
    if (!route.is_active) throw new Error("Etkin dağıtım rotası seçilmelidir.");
    if (route.default_vehicle_id && route.default_vehicle_id !== vehicle.id) throw new Error("Rota varsayılan aracı seçilen araçla uyuşmuyor.");
    if (route.default_driver_id && route.default_driver_id !== driver.id) throw new Error("Rota varsayılan sürücüsü seçilen sürücüyle uyuşmuyor.");
    if (route.distributor_id && vehicle.distributor_id && route.distributor_id !== vehicle.distributor_id) throw new Error("Rota ve araç aynı distribütöre bağlı olmalıdır.");
  }
  positive(vehicle.capacity_kg, "Araç azami ağırlık kapasitesi");
  positive(vehicle.capacity_m3, "Araç azami hacim kapasitesi");
  if (!Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 200) throw new Error("Manifestoda 1–200 ürün satırı bulunmalıdır.");
  const today = input.load_date ?? istanbulToday();
  let totalGrams = 0n, totalCubicMm = 0n;
  const normalized = [];
  const seen = new Set();
  for (const line of input.lines) {
    if (seen.has(line.product_id)) throw new Error("Aynı ürün manifestoda tek satırda birleştirilmelidir.");
    seen.add(line.product_id);
    const product = await sr.entities.Product.get(line.product_id);
    if (!product.is_active) throw new Error("Manifestoda etkin ürün kullanılmalıdır.");
    const quantity = scaled(line.qty, 3);
    if (quantity <= 0n) throw new Error("Yükleme miktarı pozitif olmalıdır.");
    if (!Number.isFinite(product.gross_weight_g) || product.gross_weight_g <= 0) throw new Error("Araç kapasite kontrolü için ürün brüt ağırlığı (g) tanımlanmalıdır: " + product.code);
    if (![product.width_mm, product.length_mm, product.height_mm].every(v => Number.isFinite(v) && v > 0)) throw new Error("Araç hacim kontrolü için ürün en, boy ve yükseklik ölçüleri (mm) tanımlanmalıdır: " + product.code);
    const unitGrams = BigInt(Math.round(product.gross_weight_g));
    const unitCubicMm = BigInt(Math.round(product.width_mm)) * BigInt(Math.round(product.length_mm)) * BigInt(Math.round(product.height_mm));
    totalGrams += unitGrams * quantity / 1000n;
    totalCubicMm += unitCubicMm * quantity / 1000n;
    const lots = await stockLotsRaw(sr, { product_id: product.id, warehouse_id: warehouse.id }, { availability: true });
    const allocations = allocateFefo(lots.filter(l => !l.held), product.id, quantity, today, product.name)
      .map(({ lot, qtyM }) => ({ lot_no: lot.lot_no, expiry_date: lot.expiry_date, qty: fmt(qtyM, 3), serial_no: lot.serial_no ?? null }));
    normalized.push({ product_id: product.id, product_code: product.code, product_name: product.name,
      unit: product.unit ?? "adet", qty: fmt(quantity, 3), unit_weight_g: product.gross_weight_g,
      width_mm: product.width_mm, length_mm: product.length_mm, height_mm: product.height_mm, allocations });
  }
  const totalKg = Number(totalGrams) / 1000;
  const totalM3 = Number(totalCubicMm) / 1e9;
  if (totalKg > vehicle.capacity_kg) throw new Error(`Araç ağırlık kapasitesi aşıldı: ${totalKg.toFixed(3)} / ${vehicle.capacity_kg} kg.`);
  if (totalM3 > vehicle.capacity_m3) throw new Error(`Araç hacim kapasitesi aşıldı: ${totalM3.toFixed(3)} / ${vehicle.capacity_m3} m³.`);
  const docNo = await nextNo(sr, "VehicleLoadManifest", `YKM-${today.slice(0,4)}-`, 6);
  return sr.entities.VehicleLoadManifest.create({
    doc_no: docNo, load_date: today, status: "draft", created_by: actor.id,
    vehicle_id: vehicle.id, vehicle_code_snapshot: vehicle.code, vehicle_plate_snapshot: vehicle.plate,
    driver_id: driver.id, driver_code_snapshot: driver.code, driver_name_snapshot: driver.full_name,
    route_id: route?.id ?? null, route_code_snapshot: route?.code ?? null, route_name_snapshot: route?.name ?? null,
    source_warehouse_id: warehouse.id, source_warehouse_name_snapshot: warehouse.name,
    vehicle_warehouse_id: vehicleWarehouse.id, vehicle_warehouse_name_snapshot: vehicleWarehouse.name,
    total_weight_kg: Number(totalKg.toFixed(3)), total_volume_m3: Number(totalM3.toFixed(6)),
    capacity_weight_kg: vehicle.capacity_kg, capacity_volume_m3: vehicle.capacity_m3,
    lines: normalized, line_count: normalized.length,
  });
}


export async function listVehicleLoadManifests(sr, filters = {}) {
  const { vehicle_id, driver_id, route_id, status, from, to, offset = 0, limit = 50 } = filters;
  const rows = await sr.entities.VehicleLoadManifest.filter();
  const matched = rows.filter(row =>
    (!vehicle_id || row.vehicle_id === vehicle_id) &&
    (!driver_id || row.driver_id === driver_id) &&
    (!route_id || row.route_id === route_id) &&
    (!status || row.status === status) &&
    (!from || row.load_date >= from) &&
    (!to || row.load_date <= to)
  ).sort((a, b) => (b.load_date ?? "").localeCompare(a.load_date ?? "") || (b.doc_no ?? "").localeCompare(a.doc_no ?? ""));
  return { items: matched.slice(offset, offset + limit), total: matched.length, offset, limit };
}
