import {readOpportunityGrid} from "./purchase-grid.server.js";
import {invoiceProjectProgress} from "./project-billing.server.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead, permissionWrite } from "./auth-middleware.js";
import { assignDealer, cartProductPage, dealerOrderPage, dealerOrderDocuments, dealerCreditSummary, certifyProgress, createOpportunity, createProject, dealerCatalog, dealerOrder, opportunityAction, posSale, projectsWithExpenses, scopeDealer, setDealerPrice, submitProgress } from "./commercial.server.js";
import { listCustomerVisits, planCustomerVisit, resolveCustomerVisit, listCustomerTasks, planCustomerTask, resolveCustomerTask } from "./crm-visits.server.js";
import { permits } from "./permissions.js";
const id=z.uuid();
const name=z.string().trim().min(2).max(160);
const money=z.number().min(0.01).max(1e9);
const price=z.number().min(0).max(1e9);
const qty=z.number().min(0.001).max(1e6);
const cart=z.array(z.object({product_id:id,qty,expected_price:price})).min(1).max(100);
const filtered=(rows,user)=>["admin","sales_manager"].includes(user.role)?rows:rows.filter(row=>row.owner_id===user.id);
export const opportunities=createServerFn({method:"GET"}).middleware([permissionRead("crm:read")])
  .validator(z.object({search:z.string().max(200),filterKey:z.string().max(40),filterValue:z.string().max(200),
    sortKey:z.string().max(40),descending:z.boolean(),offset:z.number().int().nonnegative(),limit:z.number().int().min(1).max(500)}).optional())
  .handler(async({data,context:{store,user,db}})=>data?readOpportunityGrid(db,user,data):
    filtered(await store.entities.Opportunity.list(),user));
export const addOpportunity=createServerFn({method:"POST"}).middleware([permissionWrite("crm:write")])
  .validator(z.object({party_id:id,name,estimated_amount:price,due_date:z.iso.date()}))
  .handler(({data,context:{store,user}})=>createOpportunity(store,user,data));
export const changeOpportunity=createServerFn({method:"POST"}).middleware([permissionWrite("crm:write")])
  .validator(z.discriminatedUnion("action",[z.object({id,action:z.literal("link"),quote_id:id}),z.object({id,action:z.literal("won")}),z.object({id,action:z.literal("lost"),reason:name})]))
  .handler(({data,context:{store,user}})=>{
    if (data.action==="link" && !permits(user,"quotes:write")) throw new Error("Teklif bağlama yetkiniz yok.");
    return opportunityAction(store,user,data);
  });
export const customerVisits = createServerFn({method:"GET"}).middleware([permissionRead("crm:read")])
  .handler(({context:{store,user}}) => listCustomerVisits(store,user));
export const addCustomerVisit = createServerFn({method:"POST"}).middleware([permissionWrite("crm:write")])
  .validator(z.object({party_id:id,subject:name,planned_date:z.iso.date()}))
  .handler(({data,context:{store,user}}) => planCustomerVisit(store,user,data));
const visitResult = z.string().trim().min(5).max(600);
export const changeCustomerVisit = createServerFn({method:"POST"}).middleware([permissionWrite("crm:write")])
  .validator(z.discriminatedUnion("decision", [
    z.object({id,decision:z.literal("complete"),visited_on:z.iso.date(),result:visitResult}),
    z.object({id,decision:z.literal("cancel"),result:visitResult}),
  ]))
  .handler(({data,context:{store,user}}) => resolveCustomerVisit(store,user,data));
export const customerTasks = createServerFn({method:"GET"}).middleware([permissionRead("crm:read")])
  .handler(async({context:{store,user,db}}) => {
    const rows=await listCustomerTasks(store,user);
    const people=new Map(db.prepare("SELECT id, full_name FROM users WHERE company_id=?").all(user.company_id)
      .map(person=>[person.id,person.full_name]));
    return rows.map(row=>({...row,owner_name:people.get(row.owner_id)??"—",
      priority_label:{low:"Düşük",normal:"Normal",high:"Yüksek"}[row.priority]}));
  });
export const addCustomerTask = createServerFn({method:"POST"}).middleware([permissionWrite("crm:write")])
  .validator(z.object({visit_id:id,subject:name,due_date:z.iso.date(),priority:z.enum(["low","normal","high"]),
    assignee:z.enum(["self","visit_owner"])}))
  .handler(({data,context:{store,user}}) => planCustomerTask(store,user,data));
export const changeCustomerTask = createServerFn({method:"POST"}).middleware([permissionWrite("crm:write")])
  .validator(z.object({id,decision:z.enum(["complete","cancel"]),result:visitResult}))
  .handler(({data,context:{store,user}}) => resolveCustomerTask(store,user,data));
export const projects=createServerFn({method:"GET"}).middleware([permissionRead("projects:read")])
  .handler(({context:{store}})=>projectsWithExpenses(store));
export const progressRows=createServerFn({method:"GET"}).middleware([permissionRead("projects:read")])
  .handler(({context:{store}})=>store.entities.ProjectProgress.list("-created_date",100));
export const addProject=createServerFn({method:"POST"}).middleware([permissionWrite("projects:write")])
  .validator(z.object({party_id:id,name,code:z.string().trim().min(1).max(25),contract_amount:money}))
  .handler(({data,context:{store}})=>createProject(store,data));
export const addProgress=createServerFn({method:"POST"}).middleware([permissionWrite("projects:write")])
  .validator(z.object({project_id:id,reference:name,date:z.iso.date(),amount:money,description:name}))
  .handler(({data,context:{store,user}})=>submitProgress(store,user,data));
export const approveProgress=createServerFn({method:"POST"}).middleware([permissionWrite("projects:approve")])
  .validator(z.object({id})).handler(({data,context:{store,user}})=>certifyProgress(store,user,data.id));
export const billProgress=createServerFn({method:"POST"}).middleware([permissionWrite("invoices:post")])
  .validator(z.object({id,acceptance_date:z.iso.date(),acceptance_reference:name,vat_rate:z.number().min(.01).max(100),
    ordinary_vat:z.literal("confirmed")}))
  .handler(({data,context:{store}})=>invoiceProjectProgress(store,data));

const catalogPageInput=z.object({search:z.string().trim().max(160),offset:z.number().int().nonnegative()});
export const posProducts=createServerFn({method:"GET"}).middleware([permissionRead("pos:order")])
  .validator(catalogPageInput).handler(({data,context:{db,user}})=>cartProductPage(db,user.company_id,null,data));
export const dealerProducts=createServerFn({method:"GET"}).middleware([permissionRead("dealer:order")])
  .validator(catalogPageInput).handler(async({data,context:{db,store,user}})=>
    cartProductPage(db,user.company_id,(await scopeDealer(db,store,user)).id,data));

export const dealerHome=createServerFn({method:"GET"}).middleware([permissionRead("dealer:order")])
  .validator(z.object({summary:z.boolean()}).optional())
  .handler(async({data,context:{db,store,user}})=>{
    const party=await scopeDealer(db,store,user);
    const products=data?.summary?undefined:await dealerCatalog(store,party);
    const orders=data?.summary?undefined:(await store.entities.SalesOrder.filter({party_id:party.id,created_by_user_id:user.id}))
      .map(({id,doc_no,total_gross,status,order_date})=>({id,doc_no,total_gross,status,order_date}));
    return {party:party.legal_name,products,orders,credit:await dealerCreditSummary(store,party)};
  });
export const dealerOrderHistory=createServerFn({method:"GET"}).middleware([permissionRead("dealer:order")])
  .validator(catalogPageInput).handler(async({data,context:{db,store,user}})=>
    dealerOrderPage(db,user,(await scopeDealer(db,store,user)).id,data));

export const dealerDocuments=createServerFn({method:"GET"}).middleware([permissionRead("dealer:order")])
  .validator(z.object({id})).handler(async({data,context:{db,store,user}})=>
    dealerOrderDocuments(store,user,await scopeDealer(db,store,user),data.id));
export const submitDealerOrder=createServerFn({method:"POST"}).middleware([permissionWrite("dealer:order")])
  .validator(cart).handler(async({data,context:{db,store,user}})=>dealerOrder(store,user,await scopeDealer(db,store,user),data));
export const dealerUsers=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")])
  .handler(({context:{db,user}})=>db.prepare("SELECT u.id,u.full_name,a.party_id FROM users u JOIN user_roles r ON r.user_id=u.id LEFT JOIN dealer_accounts a ON a.user_id=u.id WHERE u.company_id=? AND r.role='dealer' ORDER BY u.full_name").all(user.company_id));
export const configureDealer=createServerFn({method:"POST"}).middleware([permissionWrite("system:admin")])
  .validator(z.object({user_id:id,party_id:id}))
  .handler(({data,context:{db,store,user}})=>assignDealer(db,store,user,data));
export const saveDealerPrice=createServerFn({method:"POST"}).middleware([permissionWrite("system:admin")])
  .validator(z.object({party_id:id,product_id:id,unit_price:price}))
  .handler(({data,context:{store}})=>setDealerPrice(store,data));
export const submitPosOrder=createServerFn({method:"POST"}).middleware([permissionWrite("pos:order")])
  .validator(z.object({party_id:id,lines:cart}))
  .handler(({data,context:{store,user}})=>posSale(store,user,data));


const tillAmount=z.number().min(0).max(1e9);
export const getPosSessionDesk=createServerFn({method:"GET"}).middleware([permissionRead(["pos:checkout","pos:refund"])])
  .validator(z.object({invoice_no:z.string().trim().min(1).max(80)}).optional())
  .handler(async({data,context:{store,user}})=>(await import("./pos-session.server.js")).posSessionDesk(store,user,data?.invoice_no));
export const startPosSession=createServerFn({method:"POST"}).middleware([permissionWrite("pos:checkout")])
  .validator(z.object({cash_account_id:id,opening_cash:tillAmount}))
  .handler(async({data,context:{store,user}})=>(await import("./pos-session.server.js")).openPosSession(store,user,data));
export const postPosCheckout=createServerFn({method:"POST"}).middleware([permissionWrite("pos:checkout")])
  .validator(z.object({session_id:id,party_id:id,lines:cart,cash:tillAmount,card:tillAmount}))
  .handler(async({data,context:{store,user}})=>(await import("./pos-session.server.js")).checkoutPos(store,user,data));
export const postPosRefund=createServerFn({method:"POST"}).middleware([permissionWrite("pos:refund")])
  .validator(z.union([
    z.object({cancel:z.literal(true),session_id:id,sale_id:id,reason:name,serials:z.array(name).max(500).optional()}),
    z.object({cancel:z.literal(false).optional(),session_id:id,sale_id:id,invoice_line_index:z.number().int().nonnegative(),qty,
      method:z.enum(["cash","card","mixed"]),cash:tillAmount.optional(),card:tillAmount.optional(),reason:name,serials:z.array(name).max(500).optional()}),
  ]))
  .handler(async({data,context:{store,user}})=>(await import("./pos-session.server.js")).refundPosSale(store,user,data));
export const finishPosSession=createServerFn({method:"POST"}).middleware([permissionWrite("pos:checkout")])
  .validator(z.object({session_id:id,counted_cash:tillAmount,reason:z.string().trim().max(160).optional()}))
  .handler(async({data,context:{store,user}})=>(await import("./pos-session.server.js")).closePosSession(store,user,data));

export const getPosChannelTotals=createServerFn({method:"GET"}).middleware([permissionRead(["reports:read","ledger:read"])])
  .validator(z.object({from:z.iso.date(),to:z.iso.date()}).refine(range=>range.from<=range.to,"Tarih aralığı geçersiz."))
  .handler(async({data,context:{store}})=>(await import("./pos-session.server.js")).posChannelTotals(store,data));
