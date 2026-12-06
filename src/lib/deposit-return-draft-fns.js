import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {adminWrite,permissionRead} from "./auth-middleware.js";
const id=z.string().min(1).max(64),offset=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0),search=z.string().max(150).default("");
const header=z.object({id:id.optional(),revision:z.number().int().positive().optional(),party_id:id,delivery_address_id:z.union([id,z.literal("")]).optional(),manufacturer_id:z.union([id,z.literal("")]).optional(),shipment_date:z.union([z.iso.date(),z.literal("")]).optional(),warehouse_id:id,representative_id:id,return_date:z.iso.date(),payment_term_days:z.number().int().min(0).max(3650),movement_type:z.string().trim().max(200),movement_type_id:z.union([id,z.literal("")]).optional(),payment_account_id:z.union([id,z.literal("")]).optional(),bank_id:z.union([id,z.literal("")]).optional(),payment_type:z.enum(["open_account","cheque","credit_card","dbs","transfer"]),matbu_no:z.string().max(80).default(""),special_code:z.string().max(80).default(""),description:z.string().max(500).default(""),lines:z.array(z.object({product_id:id,qty:z.number().positive().max(1000000),unit_id:z.union([id,z.literal("")]).optional(),unit_factor:z.number().positive().max(1000000).optional(),unit_price:z.number().min(0).max(1000000000).nullish(),discount_rate:z.number().min(0).max(100).optional(),price_rule_id:z.union([id,z.literal("")]).optional(),record_type:z.enum(["DI","DS",""]),description:z.string().max(240).default(""),special_code:z.string().max(80).default("")})).min(1).max(200)});
export const getDepositReturnDrafts=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({search,offset})).handler(async({data,context:{store,user}})=>(await import("./deposit-return-draft.server.js")).listDepositReturnDrafts(store,user,data));
export const putDepositReturnDraft=createServerFn({method:"POST"}).middleware([adminWrite]).validator(header).handler(async({data,context:{store,user}})=>(await import("./deposit-return-draft.server.js")).saveDepositReturnDraft(store,user,data));
export const cancelDepositReturn=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({id,revision:z.number().int().positive(),reason:z.string().trim().min(5).max(240)})).handler(async({data,context:{store,user}})=>(await import("./deposit-return-draft.server.js")).cancelDepositReturnDraft(store,user,data));
export const depositDraftReferences=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({entity:z.enum(["Party","Warehouse","CatalogDefinition","Manufacturer"]),search,offset})).handler(async({data,context:{store}})=>{
 const {entity,search,offset}=data,term=search.trim().toLocaleLowerCase("tr");
 const rows=(await store.entities[entity==="Manufacturer"?"CatalogDefinition":entity].filter()).filter(r=>entity==="Party"?r.is_active===true&&["customer","both"].includes(r.party_type):entity==="CatalogDefinition"?r.kind==="representative"&&r.is_active===true:entity==="Manufacturer"?r.kind==="manufacturer"&&r.is_active===true:r.is_active!==false).map(r=>({id:r.id,code:r.code,name:r.legal_name??r.name,...(entity==="Party"?{representative_id:r.representative_id,payment_term_days:r.payment_term_days}:{})})).filter(r=>[r.code,r.name].some(x=>String(x??"").toLocaleLowerCase("tr").includes(term))).sort((a,b)=>String(a.code).localeCompare(String(b.code),"tr")||a.id.localeCompare(b.id));
 const start=Math.min(Math.floor(offset/50)*50,Math.max(0,Math.ceil(rows.length/50)-1)*50);return {rows:rows.slice(start,start+50),total:rows.length,start,size:50};
});

export const previewDepositReturn=createServerFn({method:"POST"}).middleware([permissionRead("system:admin")]).validator(header).handler(async({data,context:{store,user}})=>(await import("./deposit-return-draft.server.js")).saveDepositReturnDraft(store,user,data,{preview:true}));
export const depositDraftUnits=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id})).handler(async({data,context:{store}})=>{
 const p=await store.entities.Product.get(data.product_id);
 if(!(await import("./product-types.js")).isDepositProduct(p))throw Error("Yalnız etkin depozito ürünü seçilebilir.");
 const units=await store.entities.ProductUnit.filter({product_id:p.id,is_active:true});
 return {base_unit:p.unit,units:units.map(({id,unit,factor})=>({id,unit,factor}))};
});

export const getDepositDraftTrade=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id,party_id:id,warehouse_id:id,date:z.iso.date(),qty:z.number().positive().max(1000000),unit_id:z.union([id,z.literal("")]).optional(),unit_factor:z.number().positive().max(1000000).optional()})).handler(async({data,context:{store,user}})=>{
 const [{depositDraftTrade},{salesPricePreview}]=await Promise.all([import("./deposit-draft-trade.js"),import("./product-trade.server.js")]);
 return depositDraftTrade(store,user,data,salesPricePreview);
});

export const getReturnWarehouseProducts=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({warehouse_id:id,manufacturer_id:z.union([id,z.literal("")]).optional(),existing_product_ids:z.array(id).max(200),line_count:z.number().int().min(0).max(200)})).handler(async({data,context:{store,user}})=>(await import("./deposit-return-warehouse.server.js")).returnWarehouseProducts(store,user,data));

export const getDepositQuickEntries=createServerFn({method:"POST"}).middleware([permissionRead("system:admin")]).validator(z.object({mode:z.enum(["code","barcode"]),text:z.string().min(1).max(32000),manufacturer_id:z.union([id,z.literal("")]).optional(),line_count:z.number().int().min(0).max(200)})).handler(async({data,context:{db,user}})=>(await import("./deposit-quick-entry.server.js")).resolveDepositEntries(db,user,data));

export const depositDraftAddresses=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({party_id:id})).handler(async({data,context:{store,user}})=>{
 if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");
 const party=await store.entities.Party.get(data.party_id);
 if(party.is_active!==true||!["customer","both"].includes(party.party_type))throw Error("Etkin müşteri gerekli.");
 return (await import("./deposit-draft-header.js")).deliveryChoices(store,party);
});

export const depositDraftFinance=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({payment:z.enum(["","open_account","cheque","credit_card","dbs","transfer"]),party_id:z.union([id,z.literal("")]).optional()})).handler(async({data,context:{store,user}})=>{const [finance,bank]=await Promise.all([(await import("./deposit-draft-finance.js")).draftFinanceChoices(store,user,data.payment),(await import("./bank-master.js")).draftBankChoices(store,user,data.payment)]);const choices=data.payment==="dbs"?await (await import("./customer-bank.js")).customerDbsChoices(store,user,data.party_id,bank):bank;return {...finance,...choices};});

export const getBankMasterRows=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).handler(async({context:{store,user}})=>(await import("./bank-master.js")).bankMasterRows(store,user));
export const setBankAccountLink=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({account_id:id,bank_id:z.union([id,z.literal("")]),expected_bank_id:z.union([id,z.literal("")])})).handler(async({data,context:{store,user}})=>(await import("./bank-master.js")).bankLink(store,user,data));

export const getCustomerBankAssignments=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({party_id:id})).handler(async({data,context:{store,user}})=>(await import("./customer-bank.js")).customerBankRows(store,user,data.party_id));
export const putCustomerBankAssignment=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({id:id.optional(),revision:z.number().int().positive().optional(),party_id:id,account_id:id,method:z.enum(["transfer","dbs"]),is_active:z.boolean(),reason:z.string().trim().min(5).max(240)})).handler(async({data,context:{store,user}})=>(await import("./customer-bank.js")).saveCustomerBank(store,user,data));
