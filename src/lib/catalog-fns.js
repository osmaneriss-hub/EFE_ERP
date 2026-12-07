import {applicationAreas} from "./product-identity.js";
import {productTypes} from "./product-types.js";
import {productReportFiltersSchema} from "./product-report-filters.js";
import {masterGridFields} from "./master-grid.js";
import {readMasterGrid} from "./master-grid.server.js";
import { purchaseGridFields } from "./purchase-grid.js";
import { customerCurrencies, collectionMethods, collectionPreference } from "./customer-preferences.js";
import { readPurchaseGrid, readSalesGrid } from "./purchase-grid.server.js";
import { salesGridFields } from "./sales-grid.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { adminWrite, permissionRead, requireUser } from "./auth-middleware.js";

import { permits, recordPermissions } from "./permissions.js";

const code = z.string().trim().min(1).max(40);
const name = z.string().trim().min(2).max(200);
const balance = z.number().min(0).max(1e9);
const smallText = z.string().trim().max(300).optional();
const recordId = z.uuid();
const optionalRef=z.union([z.uuid(),z.literal("")]).optional();
const active=z.boolean().default(true);
const publicEntities = ["Party", "Product", "SalesOrder"];
const financialEntities = [
  "Account", "CashAccount", "CashMovement", "Cheque", "Collection", "DeliveryNote",
  "EDocument", "ETransformSettings", "Expense", "FixedAsset", "AssetSchedule", "JournalEntry",
  "PurchaseInvoice", "PurchaseReturn", "ForeignMovement", "ForeignValuationBatch", "PurchaseOrder", "Quote", "SalesInvoice", "SalesReturn",
  "CostCenter", "StockMovement", "Warehouse", "BankStatementLine", "WarehouseLocation", "Project", "CatalogDefinition", "OrganizationUnit", "Vehicle", "Driver", "DistributionRoute", "DistributionRouteStop", "Personnel", "PartyAddress",
];
const masterEntities = {
  Party: z.object({
    code, legal_name: name, short_name: z.string().trim().max(80).optional(), party_type: z.enum(["customer", "supplier", "both"]),
    tax_number: smallText, tax_office: smallText, billing_address: smallText, phone: smallText,
    email: z.union([z.literal(""),z.email().max(254)]).optional(),
    representative_id:optionalRef, region_id:optionalRef, party_group_id:optionalRef,segment_id:optionalRef,chain_id:optionalRef,
    credit_limit: balance.default(0), payment_term_days: z.number().int().min(0).max(365).default(30),
    default_currency:z.union([z.enum(customerCurrencies),z.literal("")]).optional(),
    default_payment_method:z.union([z.enum(collectionMethods),z.literal("")]).optional(),
    allow_tl_cash:z.boolean().optional(),allow_tl_bank_transfer:z.boolean().optional(),allow_tl_card:z.boolean().optional(),
    default_discount_rate:z.number().min(0).max(30).optional(),
    is_active: z.boolean().default(true),
  }),
  Product: z.object({
    code, name, short_name: z.string().trim().max(80).optional(), unit: z.enum(["adet", "kg", "lt", "koli", "paket"]).default("adet"),
    category_id:optionalRef, subcategory_id:optionalRef, product_group_id:optionalRef, brand_id:optionalRef, manufacturer_id:optionalRef,extra_product_group_id:optionalRef,product_level1_id:optionalRef,product_level2_id:optionalRef, responsible_id:optionalRef, representative_id:optionalRef,
    barcode:z.string().trim().max(64).optional(), manufacturer_code:smallText, description:smallText,
    ...Object.fromEntries(["oem_code","external_code","center_code","special_code"].map(k=>[k,z.string().trim().max(80).optional()])),application_area:z.union([z.enum(Object.keys(applicationAreas)),z.literal("")]).optional(),gtip:z.union([z.string().regex(/^\d{12}$/),z.literal("")]).optional(),distributor_id:optionalRef,
    ...Object.fromEntries(["width_mm","length_mm","height_mm","gross_weight_g","net_weight_g","content_ml"].map(key=>[key,z.union([z.number().int().min(0).max(1e9),z.literal(""),z.null()]).optional()])),
    packaging_type:z.string().trim().max(80).optional(),
    product_type:z.union([z.enum(productTypes),z.literal("")]).nullish(),
    purchase_price: balance.default(0), selling_price: balance.default(0),
    vat_rate: z.number().min(0).max(100).default(20),
    serial_required: z.boolean().optional(),
    min_stock: balance.default(0), safety_stock: z.union([balance,z.literal("")]).optional(),
    max_stock: z.union([balance,z.literal("")]).optional(), shelf_life_days: z.number().int().min(0).max(10000).default(0),
    is_active: z.boolean().default(true),
  }),
  CatalogDefinition:z.object({code,name,kind:z.enum(["category","subcategory","product_group","brand","responsible","representative","region","party_group","manufacturer","extra_product_group","segment","chain","deposit_return_movement","bank_definition","product_level1","product_level2"]),parent_id:z.union([z.uuid(),z.literal("")]).default(""),is_active:active}),
  Warehouse: z.object({ code, name, kind: z.enum(["main","returns"]), is_active: z.boolean().default(true) }),
  Vehicle: z.object({
    code, plate:z.string().trim().min(2).max(20), vehicle_type:z.enum(["truck","van","pickup","motorcycle","other"]),
    brand:smallText,model:smallText,model_year:z.number().int().min(1950).max(2100).optional(),
    capacity_kg:balance.optional(),capacity_m3:balance.optional(),distributor_id:optionalRef,default_driver_id:optionalRef,
    warehouse_id:optionalRef,odometer_km:balance.optional(),status:z.enum(["active","maintenance","out_of_service"]).default("active"),
    is_active:z.boolean().default(true),
  }),
  Driver: z.object({
    code,full_name:name,personnel_id:optionalRef,phone:smallText,license_class:z.string().trim().max(30).optional(),
    license_expiry:z.iso.date().optional(),distributor_id:optionalRef,is_active:z.boolean().default(true),
  }),
  DistributionRoute: z.object({
    code,name,distributor_id:optionalRef,region_id:optionalRef,default_vehicle_id:optionalRef,default_driver_id:optionalRef,
    weekdays:z.array(z.number().int().min(1).max(7)).max(7).optional(),
    planned_distance_km:balance.optional(),planned_duration_minutes:z.number().int().min(0).max(100000).optional(),
    stops:z.array(z.object({sequence:z.number().int().min(1),party_id:recordId,party_name:z.string().max(200).optional(),
      address_id:optionalRef,address_snapshot:z.record(z.string(),z.unknown()).optional(),planned_arrival:z.string().max(10).optional(),
      service_minutes:z.number().int().min(0).max(1440).optional()})).max(1000).optional(),
    is_active:z.boolean().default(true),
  }),
  DistributionRouteStop:z.object({
    route_id:recordId,sequence:z.number().int().min(1).max(10000),party_id:recordId,address_id:optionalRef,
    address_snapshot:z.object({label:z.string().max(80).optional(),address:z.string().max(500).optional(),city:z.string().max(100).optional(),district:z.string().max(100).optional(),postal_code:z.string().max(20).optional()}).optional(),
    planned_arrival:z.string().regex(/^([01]\\d|2[0-3]):[0-5]\\d$/).optional(),service_minutes:z.number().int().min(0).max(1440).optional(),
    note:smallText,is_active:z.boolean().default(true),
  }),

};

const fields = {
  Party: ["id","code","legal_name","short_name","party_type","is_active","payment_term_days"],
  Product: ["id","code","name","short_name","unit","selling_price","sale_price","vat_rate","is_active","serial_required"],
};
function publicRecord(entity, row) {
  return Object.fromEntries(fields[entity].filter(k => k in row).map(k => [k, row[k]]));
}

function safeOrder(row) {
  return { id: row.id, doc_no: row.doc_no, party_name: row.party_name, status: row.status,
    total_gross: row.total_gross, order_date: row.order_date,delivery_address_snapshot:row.delivery_address_snapshot };
}

export const listRecords = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({
    entity: z.enum([...publicEntities, ...financialEntities]),
    sort: z.enum(["-created_date", "created_date", "code"]).default("-created_date"),
    limit: z.number().int().min(1).max(500).default(50),
    offset: z.number().int().min(0).default(0),
  }))
  .handler(async ({ data: { entity, sort, limit, offset }, context }) => {
    const store = context.store.entities[entity];
    const user = context.user;
    if (!permits(user, ...[recordPermissions[entity]].flat())) throw new Error("Bu kayıtlar için erişim yetkiniz yok.");
    if (entity === "SalesOrder" && !permits(user, "orders:read")) {
      return (await store.filter({ created_by_user_id: user.id }, { sort, limit, offset })).map(safeOrder);
    }
    if (entity === "DeliveryNote" && user.role === "warehouse") {
      return (await store.filter({}, { sort, limit, offset })).map(row => ({
        id: row.id, doc_no: row.doc_no, party_name: row.party_name, status: row.status,
        delivery_date: row.delivery_date, invoice_no: row.invoice_no,delivery_address_snapshot:row.delivery_address_snapshot,
      }));
    }
    if (entity in fields && !permits(user, "system:admin", "ledger:read", "cash:read", "purchase:read")) {
      return (await store.filter({ is_active: true }, { sort, limit, offset })).map(row => publicRecord(entity, row));
    }
    const result = await store.filter({}, { sort, limit, offset });
    if(entity==="Vehicle") return result.map(row=>({...row,name:row.plate+" · "+row.code}));
    if(entity==="PartyAddress") return result.map(row=>({...row,name:row.label}));
    if(entity==="Driver") return permits(user,"hr:read")?result.map(row=>({...row,name:row.full_name})):result.map(({id,code,full_name,is_active,distributor_id})=>({id,code,full_name,name:full_name,is_active,distributor_id}));
    if (entity === "SalesInvoice" && !permits(user,"edoc:read","ledger:read","cash:write")) {
      return result.map(({billing_party: _private,...invoice})=>invoice);
    }
    return (await import("./master-data.server.js")).enrichMasterRows(context.store,entity,result);
  });

export const collectionInvoicePage=createServerFn({method:"GET"}).middleware([permissionRead("invoices:read")])
  .validator(z.object({party_id:z.uuid(),offset:z.number().int().nonnegative()}))
  .handler(({data,context:{db,user}})=>{
    const rows=db.prepare(`
      SELECT id,json_extract(data,'$.doc_no') AS doc_no,json_extract(data,'$.total_gross') AS total_gross,
        json_extract(data,'$.paid_amount') AS paid_amount,json_extract(data,'$.returned_amount') AS returned_amount,
        json_extract(data,'$.refunded_amount') AS refunded_amount
      FROM records WHERE company_id=? AND entity='SalesInvoice'
        AND json_extract(data,'$.party_id')=? AND json_extract(data,'$.status')='posted'
        AND coalesce(json_extract(data,'$.currency'),'')=''
        AND total_gross>coalesce(paid_amount,0)+coalesce(returned_amount,0)-coalesce(refunded_amount,0)
      ORDER BY created_date DESC,id LIMIT 51 OFFSET ?
    `).all(user.company_id,data.party_id,data.offset);
    return {rows:rows.slice(0,50),more:rows.length>50};
  });

export const listPurchaseGrid = createServerFn({ method: "GET" })
  .middleware([permissionRead("purchase:read")])
  .validator(z.object({
    entity: z.enum(Object.keys(purchaseGridFields)),
    filters:z.array(z.object({field:z.string().max(60),operator:z.enum(["eq","contains","gte","lte"]),value:z.string().trim().min(1).max(150)})).max(5).optional(),
    search: z.string().max(200).default(""),
    filterKey: z.string().max(40).default(""),
    filterValue: z.string().max(200).default(""),
    sortKey: z.string().max(40).default(""),
    descending: z.boolean().default(false),
    limit: z.number().int().min(1).max(500).default(50),
    offset: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0),
    exportAll: z.boolean().default(false),
  }))
  .handler(({ data, context }) => readPurchaseGrid(context.db, context.user.company_id, data));

export const listCategoryDefinitions = createServerFn({ method: "GET" })
  .middleware([permissionRead("system:admin")])
  .handler(async ({ context }) => (await import("./master-data.server.js")).categoryDefinitions(context.store));

export const saveMasterRecord = createServerFn({ method: "POST" })
  .middleware([adminWrite])
  .validator(z.discriminatedUnion("entity", Object.entries(masterEntities).map(([entity, data]) =>
    z.object({ entity: z.literal(entity), data, id: recordId.optional() }),
  )))
  .handler(async ({ data, context }) => {
    const {saveDefinition,saveCatalogMaster}=await import("./master-data.server.js");
    return data.entity==="CatalogDefinition"?saveDefinition(context.store,data.data,data.id):saveCatalogMaster(context.store,data.entity,data.data,data.id);
  });

export const getInventoryHealth=createServerFn({method:'GET'}).middleware([requireUser])
  .validator(z.object({days:z.number().int().min(0).max(365)}))
  .handler(async({data,context})=>{
    if(!permits(context.user,'warehouse:read')) throw new Error('Stok raporu yetkisi gerekli.');
    return (await import('./inventory-health.server.js')).inventoryHealth(context.store,data);
  });

const tradePickerInput=z.object({exactCode:z.boolean().default(false),entity:z.enum(["Party","Product"]),search:z.string().max(150),offset:z.number().int().nonnegative()});
export const salesPicker=createServerFn({method:"GET"}).middleware([permissionRead(["orders:create","quotes:write"])])
  .validator(tradePickerInput).handler(async({context:{db,user},data})=>
    (await import("./trade-picker.server.js")).tradePickerPage(db,user.company_id,false,data));
export const purchasePicker=createServerFn({method:"GET"}).middleware([permissionRead("purchase:create")])
  .validator(tradePickerInput).handler(async({context:{db,user},data})=>
    (await import("./trade-picker.server.js")).tradePickerPage(db,user.company_id,true,data));

export const ledgerAccountPicker=createServerFn({method:"GET"}).middleware([permissionRead("ledger:read")])
  .validator(tradePickerInput.extend({entity:z.literal("Account")}))
  .handler(async({context:{db,user},data})=>(await import("./trade-picker.server.js")).tradePickerPage(db,user.company_id,false,data));

export const listDefinitionOptions=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")])
  .validator(z.object({kind:z.enum(["category","subcategory","product_group","brand","responsible","representative","region","party_group","manufacturer","extra_product_group","segment","chain","bank_definition","product_level1","product_level2"]),
    parent:z.uuid().optional(),selected:z.uuid().optional(),offset:z.number().int().nonnegative(),search:z.string().max(150)}))
  .handler(async({data,context:{db,user}})=>(await import("./master-data.server.js")).definitionOptions(db,user.company_id,data));

export const listSalesGrid=createServerFn({method:"GET"})
  .middleware([requireUser])
  .validator(z.object({
    entity:z.enum(Object.keys(salesGridFields)),organization_kind:z.string().max(40).optional(),filters:z.array(z.object({field:z.string().max(60),operator:z.enum(["eq","contains","gte","lte"]),value:z.string().trim().min(1).max(150)})).max(5).optional(),search:z.string().max(200).default(""),
    filterKey:z.string().max(40).default(""),filterValue:z.string().max(200).default(""),
    sortKey:z.string().max(40).default(""),descending:z.boolean().default(false),
    limit:z.number().int().min(1).max(500).default(50),
    offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0),
  }))
  .handler(({data,context})=>readSalesGrid(context.db,context.user,data));

export const getCollectionPreference=createServerFn({method:"GET"}).middleware([permissionRead("collections:write")])
  .validator(z.object({party_id:recordId}))
  .handler(async({data,context})=>{
    const party=await context.store.entities.Party.get(data.party_id);
    if(!party.is_active||party.party_type==="supplier")throw new Error("Etkin müşteri seçilmelidir.");
    return collectionPreference(party);
  });

export const listMasterGrid=createServerFn({method:"GET"}).middleware([requireUser]).validator(z.object({
 filters:z.array(z.object({field:z.string().max(60),operator:z.enum(["eq","contains","gte","lte"]),value:z.string().trim().min(1).max(150)})).max(5).optional(),
 entity:z.enum(Object.keys(masterGridFields)),report_from:z.iso.date().optional(),report_to:z.iso.date().optional(),report_granularity:z.enum(["day","month"]).optional(),report_group:z.enum(["detail","product","customer","representative","customer_product","representative_product","customer_representative"]).optional(),report_filters:productReportFiltersSchema.optional(),definition_kind:z.string().max(40).optional(),product_definition_id:recordId.optional(),product_type_scope:z.enum(productTypes).optional(),search:z.string().max(200).default(""),filterKey:z.string().max(40).default(""),filterValue:z.string().max(200).default(""),sortKey:z.string().max(40).default(""),descending:z.boolean().default(false),limit:z.number().int().min(1).max(500).default(50),offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0),
})).handler(({data,context})=>readMasterGrid(context.db,context.user,data));

export const getDepositProductPage=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({search:z.string().max(150).default(""),mode:z.enum(["search","code","barcode"]).default("search"),manufacturer_id:z.string().max(64).optional(),offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0)})).handler(async({data,context:{db,user}})=>(await import("./deposit-product-picker.server.js")).depositProductPage(db,user,data));
