export async function warehouseLocation(sr, warehouseId, locationId) {
  if (!locationId) return null;
  const location = await sr.entities.WarehouseLocation.get(locationId);
  if (location.warehouse_id!==warehouseId || !location.is_active) throw new Error("Seçilen raf bu depoya ait ve etkin olmalıdır.");
  return location;
}
export async function addWarehouseLocation(sr,data) {
  const warehouse=await sr.entities.Warehouse.get(data.warehouse_id);
  if(!warehouse.is_active) throw new Error("Depo etkin olmalıdır.");
  return sr.entities.WarehouseLocation.create({...data,warehouse_name:warehouse.name,is_active:true});
}
