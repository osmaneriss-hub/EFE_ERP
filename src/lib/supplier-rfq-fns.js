import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {permissionRead,permissionWrite} from './auth-middleware.js';
import {rfqBoard,startRFQ,startReplenishmentRFQ,addRFQBid,rfqAction,startPurchaseRequest,reviewPurchaseRequest,requestToRFQ} from './supplier-rfq.server.js';
const id=z.uuid(),revision=z.number().int().min(1),date=z.iso.date();
const create=permissionWrite('purchase:create');
export const getRFQs=createServerFn({method:'GET'}).middleware([permissionRead('purchase:read')]).handler(({context:{store,user}})=>rfqBoard(store,user));
const requestInput=z.object({title:z.string().trim().min(2).max(120),required_date:date,budget_center_id:id.optional(),
  note:z.string().trim().max(300).default(''),lines:z.array(z.object({product_id:id,qty:z.number().min(.001).max(10000000)})).min(1).max(100)});
export const createRFQ=createServerFn({method:'POST'}).middleware([create])
  .validator(requestInput).handler(({data,context:{store,user}})=>startRFQ(store,user,data));
export const createPurchaseRequest=createServerFn({method:"POST"}).middleware([create])
  .validator(requestInput).handler(({data,context:{store,user}})=>startPurchaseRequest(store,user,data));
export const decidePurchaseRequest=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:approve")])
  .validator(z.object({id,revision,decision:z.enum(["approve","reject"]),reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context:{store,user}})=>reviewPurchaseRequest(store,user,data));
export const cancelPurchaseRequest=createServerFn({method:"POST"}).middleware([create])
  .validator(z.object({id,revision,reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context:{store,user}})=>reviewPurchaseRequest(store,user,{...data,decision:"cancel"}));
export const convertPurchaseRequest=createServerFn({method:"POST"}).middleware([create])
  .validator(z.object({id,revision})).handler(({data,context:{store,user}})=>requestToRFQ(store,user,data));

export const createReplenishmentRFQ=createServerFn({method:'POST'}).middleware([create])
  .validator(z.object({product_id:id,expected_qty:z.number().min(.001).max(10000000),required_date:date,budget_center_id:id.optional()}))
  .handler(({data,context:{store,user}})=>startReplenishmentRFQ(store,user,data));
export const recordRFQBid=createServerFn({method:'POST'}).middleware([create]).validator(z.object({id,revision,party_id:id,reference:z.string().trim().min(1).max(80),valid_until:date,promised_date:date,prices:z.array(z.object({product_id:id,unit_cost:z.number().min(.01).max(1000000000)})).min(1).max(100)})).handler(({data,context:{store,user}})=>addRFQBid(store,user,data));
export const resolveRFQ=createServerFn({method:'POST'}).middleware([permissionWrite('purchase:approve')]).validator(z.object({id,revision,action:z.enum(['award','cancel','contract']),bid_no:z.number().int().min(1).optional(),payment_term_days:z.number().int().min(0).max(365).optional(),reason:z.string().trim().min(5).max(300)})).handler(({data,context:{store,user}})=>rfqAction(store,user,data));
