import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {adminWrite,permissionRead} from './auth-middleware.js';
import {productTrade,productMovementPage,saveProductTrade,previewProductPrice} from './product-trade.server.js';
const id=z.uuid(),ref=z.union([id,z.literal('')]).default(''),currency=z.enum(['TRY','USD','EUR','GBP']);
const base={product_id:id,id:id.optional()};
const active=z.boolean().default(true);
const unit=z.object({unit:z.string().trim().min(1).max(30),factor:z.number(),is_active:active,contained_unit_id:z.union([id,z.literal('')]).optional(),contained_count:z.union([z.number().int().min(1).max(1000000),z.literal(''),z.null()]).optional(),
  ...Object.fromEntries(["width_mm","length_mm","height_mm","gross_weight_g","net_weight_g","content_ml"].map(key=>[key,z.union([z.number().int().min(0).max(1e9),z.literal(""),z.null()]).optional()])),packaging_type:z.string().trim().max(80).optional()});
const barcode=z.object({barcode:z.string().trim().min(1).max(64),unit_id:ref,is_active:active});
const price=z.object({name:z.string().trim().min(1).max(100),party_id:ref,unit_id:ref,currency,valid_from:z.iso.date(),valid_to:z.iso.date(),min_qty:z.number(),unit_price:z.number(),discount_rate:z.number(),is_active:active});
export const getProductTrade=createServerFn({method:'GET'}).middleware([permissionRead('system:admin')]).validator(z.object({product_id:id,offset:z.number().int().nonnegative().default(0)})).handler(({data,context})=>productTrade(context.store,data.product_id,()=>productMovementPage(context.db,context.user.company_id,data.product_id,data.offset)));
export const putProductTrade=createServerFn({method:'POST'}).middleware([adminWrite]).validator(z.discriminatedUnion('kind',[
  z.object({...base,kind:z.literal('unit'),data:unit}),z.object({...base,kind:z.literal('barcode'),data:barcode}),z.object({...base,kind:z.literal('price'),data:price})
])).handler(({data,context})=>saveProductTrade(context.store,data.kind,data.product_id,data.data,data.id));
export const quoteProductPrice=createServerFn({method:'GET'}).middleware([permissionRead('system:admin')]).validator(z.object({product_id:id,unit_id:ref,party_id:ref,currency,date:z.iso.date(),qty:z.number()})).handler(({data,context})=>previewProductPrice(context.store,data.product_id,data));

export const getProductInventoryView=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id})).handler(async({data,context})=>(await import("./product-inventory-view.server.js")).productInventoryView(context.store,data.product_id));
export const getProductTracePage=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id,mode:z.enum(["trace","cost"]),search:z.string().max(150).default(""),offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0)})).handler(async({data,context})=>{
  await context.store.entities.Product.get(data.product_id);
  return (await import("./product-inventory-view.server.js")).productTracePage(context.db,context.user.company_id,data);
});

export const getProductLinks=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id})).handler(async({data,context})=>{
  const [{productLinks},{listPurchaseContracts}]=await Promise.all([import("./product-links.server.js"),import("./purchase.server.js")]);
  return productLinks(context.store,data.product_id,listPurchaseContracts);
});
export const putProductAlternative=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({product_id:id,alternative_id:id,id:id.optional(),is_active:z.boolean(),note:z.string().trim().max(300).default("")})).handler(async({data,context})=>(await import("./product-links.server.js")).saveProductAlternative(context.store,data));

export const getProductSuppliers=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id})).handler(async({data,context})=>(await import("./product-supplier.server.js")).listProductSuppliers(context.store,data.product_id));
export const putProductSupplier=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({product_id:id,party_id:id,id:id.optional(),supplier_code:z.string().trim().min(1).max(80),lead_days:z.number().int().min(0).max(365),is_active:z.boolean()})).handler(async({data,context})=>(await import("./product-supplier.server.js")).saveProductSupplier(context.store,data));
export const getPurchaseSupplierSnapshot=createServerFn({method:"GET"}).middleware([permissionRead("purchase:create")]).validator(z.object({product_id:id,party_id:id})).handler(async({data,context})=>{
 const [product,party]=await Promise.all([context.store.entities.Product.get(data.product_id),context.store.entities.Party.get(data.party_id)]);
 return (await import("./product-supplier.server.js")).supplierSnapshot(context.store,product,party);
});

export const getSalesUnitOptions=createServerFn({method:"GET"}).middleware([permissionRead("orders:create")]).validator(z.object({product_id:id})).handler(async({data,context})=>(await import("./sales-unit.server.js")).salesUnitOptions(context.store,data.product_id));

export const getCustomerPrices=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({party_id:id,search:z.string().max(150).default(""),offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0)})).handler(async({data,context})=>(await import("./customer-prices.server.js")).customerPricePage(context.db,context.store,context.user.company_id,data));
export const getCustomerPriceUnits=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id})).handler(async({data,context})=>(await import("./customer-prices.server.js")).customerPriceUnits(context.store,data.product_id));
export const putCustomerPrice=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({party_id:id,product_id:id,id:id.optional(),data:price.omit({party_id:true})})).handler(async({data,context})=>(await import("./customer-prices.server.js")).saveCustomerPrice(context.store,data));

export const getProductComposition=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:id})).handler(async({data,context})=>(await import("./product-composition.server.js")).productComposition(context.store,data.product_id));
export const putProductComposition=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({product_id:id,component_id:id,id:id.optional(),kind:z.enum(["deposit","bundle"]),qty:z.number().min(.001).max(1000000),is_active:z.boolean(),reason:z.string().trim().min(5).max(240)})).handler(async({data,context})=>(await import("./product-composition.server.js")).saveProductComposition(context.store,data));
