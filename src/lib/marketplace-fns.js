import {readMarketplaceGrid} from "./purchase-grid.server.js";
import {tradePickerPage} from "./trade-picker.server.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead,permissionWrite } from "./auth-middleware.js";
import { importMarketplaceOrder } from "./marketplace.server.js";
const text=max=>z.string().trim().min(1).max(max);
export const marketplaceHistory=createServerFn({method:"GET"}).middleware([permissionRead("marketplace:read")])
  .validator(z.object({search:z.string().max(200),filterKey:z.string().max(40),filterValue:z.string().max(200),
    sortKey:z.string().max(40),descending:z.boolean(),offset:z.number().int().nonnegative(),limit:z.number().int().min(1).max(500)}).optional())
  .handler(async({data,context:{store,db,user}})=>data?readMarketplaceGrid(db,user.company_id,data):
    (await store.entities.MarketplaceOrder.list("-created_date",100))
    .map(({id,channel,external_ref,order_no,status})=>({id,channel,external_ref,order_no,status})));
export const marketplaceCustomerPicker=createServerFn({method:"GET"}).middleware([permissionRead("marketplace:import")])
  .validator(z.object({entity:z.literal("Party"),search:z.string().max(150),offset:z.number().int().nonnegative(),exactCode:z.boolean()}))
  .handler(({data,context:{db,user}})=>tradePickerPage(db,user.company_id,false,data));

export const marketplaceImport=createServerFn({method:"POST"}).middleware([permissionWrite("marketplace:import")])
  .validator(z.object({channel:text(40),external_ref:text(80),party_id:z.uuid(),
    lines:z.array(z.object({product_code:text(40),qty:z.number().min(.001).max(1e6),unit_price:z.number().min(0).max(1e9)})).min(1).max(100)}))
  .handler(({data,context:{store,user}})=>importMarketplaceOrder(store,user,data));
