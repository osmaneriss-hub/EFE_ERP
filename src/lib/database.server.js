import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { traceStockMovement } from "./stock-serial.server.js";
import { DatabaseSync } from "node:sqlite";

const entities = new Set([
  "Account", "CashAccount", "CashMovement", "Cheque", "Collection", "DeliveryNote",
  "EDocument", "ETransformSettings", "Expense", "FixedAsset", "JournalEntry", "Party", "PartyAddress", "PartyContact",
  "Product", "PurchaseInvoice", "PurchaseOrder", "PurchaseContract", "Quote", "SalesInvoice", "SalesOrder",
  "SalesReturn", "StockMovement", "StockHold", "StockDisposal", "QualityLotSplit", "PosSession", "PosSale", "Warehouse", "BankStatementLine", "BillOfMaterials", "WorkOrder", "WarehouseTransfer", "LotRepack",
  "WarehouseLocation", "Opportunity", "CustomerVisit", "CustomerTask", "Project", "ProjectProgress", "DealerPrice", "Personnel", "Attendance", "OvertimeRequest", "Absence", "PayrollDraft", "MarketplaceOrder", "PickBatch", "WorkCenter", "CapacityDay", "CapacityDowntime", "WorkSchedule", "PurchaseReturn", "ForeignMovement", "ForeignValuationBatch", "VatClose", "AssetSchedule", "CatalogDefinition", "CatalogDynamicGroup", "CatalogBulkChange", "ProductUnit", "ProductBarcode", "ProductPrice", "ProductAlternative", "ProductComposition", "ProductAttributeDefinition", "ProductAttributeValue", "DepositCustody", "DepositStockLink", "DepositStockLinkCancellation", "DepositReturnDraft", "CustomerBankAssignment", "OrganizationUnit", "ProductSupplier", "RepresentativePlan", "StockCount", "SupplierRFQ", "PurchaseRequest", "Vehicle", "Driver", "DistributionRoute", "DistributionRouteStop", "VehicleLoadManifest", "VehicleReturnCheck", "DeliveryEvidence",
  "Department", "CostCenter", "BudgetRevision", "JournalCostCenter", "BudgetPeriodEvent", "ExpenseBudgetPolicy", "PurchaseBudgetPolicy", "ProductionCostAllocation",
]);
const queues = new Map();
function migrate(db) {
  const folder = resolve(process.env.EFE_MIGRATIONS ?? "migrations");
  const files = readdirSync(folder).filter(name => /^\d+_.+\.sql$/.test(name)).sort();
  let version = db.prepare("PRAGMA user_version").get().user_version;
  if (files.every(name => Number(name.split("_")[0]) <= version)) return;
  db.exec("BEGIN IMMEDIATE");
  try {
    version = db.prepare("PRAGMA user_version").get().user_version;
    for (const name of files) {
      const target = Number(name.split("_")[0]);
      if (target <= version) continue;
      db.exec(readFileSync(resolve(folder, name), "utf8"));
      db.exec("PRAGMA user_version=" + target);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function databasePath() {
  return resolve(process.env.EFE_DB_PATH ?? "data/efe.sqlite");
}

export function openDatabase(path = databasePath()) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
    migrate(db);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export async function inTransaction(action, path = databasePath()) {
  const previous = queues.get(path) ?? Promise.resolve();
  let release;
  const next = new Promise((done) => { release = done; });
  queues.set(path, next);
  await previous;
  let db;
  let started = false;
  try {
    db = openDatabase(path);
    db.exec("BEGIN IMMEDIATE");
    started = true;
    const result = await action(db);
    db.exec("COMMIT");
    return result;
  } catch (error) {
    if (started) db.exec("ROLLBACK");
    throw error;
  } finally {
    db?.close();
    release();
    if (queues.get(path) === next) queues.delete(path);
  }
}

export async function inSnapshot(action, path = databasePath()) {
  const db = openDatabase(path);
  try {
    db.exec("BEGIN");
    return await action(db);
  } finally {
    db.close();
  }
}

const unpack = (row) => ({
  ...JSON.parse(row.data), id: row.id, created_date: row.created_date, updated_date: row.updated_date,
});
const conditions = {
  $in: (x, values) => values.includes(x),
  $gt: (x, value) => x > value,
  $lte: (x, value) => x <= value,
  $regex: (x, value) => new RegExp(value).test(String(x ?? "")),
};
function matches(row, filter) {
  return Object.entries(filter).every(([key, rule]) => {
    if (!rule || typeof rule !== "object") return row[key] === rule;
    return Object.entries(rule).every(([op, value]) => {
      if (!Object.hasOwn(conditions, op)) throw new Error("Bilinmeyen filtre.");
      return conditions[op](row[key], value);
    });
  });
}

const postingDates = {
  JournalEntry:"entry_date", SalesInvoice:"invoice_date", PurchaseInvoice:"invoice_date",
  StockMovement:"movement_date", CashMovement:"movement_date", SalesReturn:"return_date",
  Collection:"collection_date", Expense:"expense_date", PurchaseReturn:"return_date", ForeignMovement:"movement_date", ForeignValuationBatch:"valuation_date", VatClose:"to",
};

export function companyStore(db, user, { writable = false } = {}) {
  const company = user.company_id;
  function collection(entity) {
    if (!entities.has(entity)) throw new Error("Bilinmeyen veri modeli.");
    function rawGet(id) {
      return db.prepare("SELECT * FROM records WHERE company_id=? AND entity=? AND id=?").get(company, entity, id);
    }
    function guardWrite(action) {
      if (entity === "DeliveryEvidence" && action !== "create") throw new Error("Teslimat kanıtı kayıtları değiştirilemez ve silinemez.");
      if (!writable) throw new Error("Bu işlem salt okunur.");
    }
    function audit(id, action, before, after, date) {
      db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,before_json,after_json,created_date) VALUES(?,?,?,?,?,?,?,?)")
        .run(company, user.id ?? null, entity, id, action, before ?? null, after ?? null, date);
    }
    async function filter(where = {}, { sort = "-created_date", limit, offset = 0 } = {}) {
      const descending = sort.startsWith("-");
      const key = descending ? sort.slice(1) : sort;
      const rows = db.prepare("SELECT * FROM records WHERE company_id=? AND entity=?").all(company, entity)
        .map(unpack).filter(row => matches(row, where));
      rows.sort((a, b) => {
        if (a[key] === b[key]) return a.id.localeCompare(b.id);
        const order = String(a[key] ?? "").localeCompare(String(b[key] ?? ""), "en");
        return descending ? -order : order;
      });
      return rows.slice(offset, limit == null ? undefined : offset + limit);
    }
    async function get(id) {
      const row = rawGet(id);
      if (!row) throw new Error("Kayıt bulunamadı.");
      return unpack(row);
    }
    function checkPostingDate(data) {
      const key = postingDates[entity];
      if (key && data[key] && db.prepare("SELECT 1 FROM closed_periods WHERE company_id=? AND ? BETWEEN from_date AND to_date")
        .get(company, data[key])) throw new Error("Kapalı döneme işlem kaydedilemez.");
    }
    async function create(data) {
      guardWrite("create");
      checkPostingDate(data);
      const id = randomUUID();
      const now = new Date().toISOString();
      const value = JSON.stringify(entity === "StockMovement" ? traceStockMovement(db, company, data) : data);
      db.prepare("INSERT INTO records(company_id,entity,id,created_date,updated_date,data) VALUES(?,?,?,?,?,?)")
        .run(company, entity, id, now, now, value);
      audit(id, "create", null, value, now);
      return get(id);
    }
    async function update(id, patch) {
      guardWrite("update");
      const old = rawGet(id);
      if (!old) throw new Error("Kayıt bulunamadı.");
      const now = new Date().toISOString();
      const value = JSON.stringify({ ...JSON.parse(old.data), ...patch });
      db.prepare("UPDATE records SET data=?,updated_date=? WHERE company_id=? AND entity=? AND id=?")
        .run(value, now, company, entity, id);
      audit(id, "update", old.data, value, now);
      return get(id);
    }
    return {
      get, filter, list: (sort, limit) => filter({}, { sort, limit }), create, update,
      bulkCreate: (rows) => Promise.all(rows.map(create)),
      bulkUpdate: (rows) => Promise.all(rows.map(({ id, data, ...patch }) => update(id, data ?? patch))),
      updateMany: async (where, { $set }) => Promise.all((await filter(where)).map(({ id }) => update(id, $set))),
      async delete(id) {
        guardWrite("delete");
        const old = rawGet(id);
        if (!old) throw new Error("Kayıt bulunamadı.");
        db.prepare("DELETE FROM records WHERE company_id=? AND entity=? AND id=?").run(company, entity, id);
        audit(id, "delete", old.data, null, new Date().toISOString());
      },
    };
  }
  return { entities: new Proxy({}, { get: (_, entity) => collection(entity) }) };
}
