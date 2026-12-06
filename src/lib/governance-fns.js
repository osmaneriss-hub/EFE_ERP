import {closeVatMonth,reopenVatMonth,vatMonth} from "./vat-close.server.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permits } from "./permissions.js";
import { permissionRead, permissionWrite } from "./auth-middleware.js";
import { aiServiceStatus, checkLocalAi, probeLocalAi } from "./ai.server.js";
import { addStatementLine, financialReports, reconcileStatementLine, matchBankLineByReference,matchBankAccountByReference } from "./reports.server.js";

const allocationReason = z.string().trim().min(5).max(300);

export const prepareProductionExpenseAccounts = createServerFn({method:"POST"})
  .middleware([permissionWrite("ledger:write")])
  .handler(async ({context}) => (await import("./production-allocation.server.js"))
    .ensureProductionExpenseAccounts(context.store));

export const saveProductionAllocation = createServerFn({method:"POST"})
  .middleware([permissionWrite("ledger:write")])
  .validator(z.object({ order_no:z.string().trim().min(3).max(40), expense_no:z.string().trim().min(3).max(40),
    kind:z.enum(["labor","machine","overhead"]), amount:z.string().regex(/^\d{1,10}(\.\d{1,2})?$/).optional(), carry_date:z.iso.date().optional(), reason:allocationReason }))
  .handler(async ({data,context}) => (await import("./production-allocation.server.js"))
    .allocateProductionExpense(context.store,context.user,data));

export const stageProductionMaterials = createServerFn({method:"POST"})
  .middleware([permissionWrite("ledger:write")])
  .validator(z.object({order_no:z.string().trim().min(3).max(40),reason:allocationReason,
    qty:z.number().min(.001).max(1e7).optional(),expected_staged:z.number().min(0).max(1e7).optional()}))
  .handler(async ({data,context}) => (await import("./operations.server.js"))
    .issueWorkMaterialsToWip(context.store,context.user,data));

const productionReversal=z.object({order_no:z.string().trim().min(3).max(40),number:z.number().int().positive(),reason:allocationReason});

export const reverseProductionMaterial=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(productionReversal)
  .handler(async({data,context})=>(await import("./operations.server.js")).reverseLatestMaterialTranche(context.store,context.user,data));

export const reverseProductionBatch=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(productionReversal)
  .handler(async({data,context})=>(await import("./operations.server.js")).reverseLatestProductionBatch(context.store,context.user,data));

export const postProductionCarry = createServerFn({method:"POST"})
  .middleware([permissionWrite("ledger:write")])
  .validator(z.object({ id:z.uuid(), date:z.iso.date(), reason:allocationReason }))
  .handler(async ({data,context}) => (await import("./production-allocation.server.js"))
    .carryProductionAllocation(context.store,context.user,data));

export const withdrawProductionAllocation = createServerFn({method:"POST"})
  .middleware([permissionWrite("ledger:write")])
  .validator(z.object({ id:z.uuid(), reason:allocationReason }))
  .handler(async ({data,context}) => (await import("./production-allocation.server.js"))
    .cancelProductionAllocation(context.store,context.user,data));

const dateRange = z.object({ from:z.iso.date(), to:z.iso.date() }).refine(range => range.from <= range.to, "Tarih aralığı geçersiz.");

export const getFinanceReports = createServerFn({ method:"GET" }).middleware([permissionRead("reports:read")])
  .validator(dateRange).handler(({data,context}) => financialReports(context.store,data));

const vatPeriod=z.string().regex(/^20\d{2}-(?:0[1-9]|1[0-2])$/);
export const getVatMonth=createServerFn({method:"GET"}).middleware([permissionRead("ledger:read")])
  .validator(vatPeriod).handler(({data,context})=>vatMonth(context.store,data));

export const postVatClose=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({month:vatPeriod,reference:z.string().trim().min(2).max(100)}))
  .handler(({data,context})=>closeVatMonth(context.store,data));

export const reopenVatClose=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({month:vatPeriod,reference:z.string().trim().min(2).max(100),reason:z.string().trim().min(5).max(200)}))
  .handler(({data,context})=>reopenVatMonth(context.store,context.db,context.user.company_id,data));

export const getCashLedgerReconciliation=createServerFn({method:"GET"})
  .middleware([permissionRead("cash:read")])
  .handler(async({context})=>{
    if(!permits(context.user,"ledger:read")){
      const {setResponseStatus}=await import("@tanstack/react-start/server");
      setResponseStatus(403);
      throw new Error("Mizan karşılaştırması için muhasebe okuma yetkisi gerekir.");
    }
    return (await import("./cash-reconcile.server.js")).cashLedgerReconciliation(context.store);
  });

export const getBankPeriodReconciliation=createServerFn({method:"POST"})
  .middleware([permissionRead("cash:read")])
  .validator(z.object({account_id:z.uuid(),from:z.iso.date(),to:z.iso.date(),
    reference:z.string().trim().min(2).max(100),opening:z.number(),closing:z.number(),
    expected_count:z.number().int().nonnegative()}))
  .handler(async({data,context})=>{
    const {requireSameOrigin}=await import("./auth-http.server.js");
    requireSameOrigin();
    return (await import("./bank-period.server.js")).bankPeriodReconciliation(context.store,data);
  });

export const addBankLine = createServerFn({ method:"POST" }).middleware([permissionWrite("cash:write")])
  .validator(z.object({ account_id:z.uuid(), external_key:z.string().trim().min(1).max(80),
    date:z.iso.date(), direction:z.enum(["in","out"]), currency:z.enum(["TRY","USD","EUR","GBP"]).optional(), amount:z.number().min(0.01).max(1e9), description:z.string().max(200).optional(),
  })).handler(({data,context}) => addStatementLine(context.store,data));

export const matchBankLine = createServerFn({ method:"POST" }).middleware([permissionWrite("cash:write")])
  .validator(z.object({ id:z.uuid(), movement_id:z.uuid() }))
  .handler(({data,context}) => reconcileStatementLine(context.store,data));

export const matchBankReference=createServerFn({method:"POST"}).middleware([permissionWrite("cash:write")])
  .validator(z.object({id:z.uuid()})).handler(({data,context})=>matchBankLineByReference(context.store,data.id));

export const matchBankAccount=createServerFn({method:"POST"}).middleware([permissionWrite("cash:write")])
  .validator(z.object({account_id:z.uuid()})).handler(({data,context})=>matchBankAccountByReference(context.store,data.account_id));

const auditPageSize = 100;

export const getAuditLog = createServerFn({ method:"GET" }).middleware([permissionRead("audit:read")])
  .validator(z.object({ before:z.string().regex(/^\d{1,19}$/).optional() }).optional())
  .handler(({data,context:{db,user}}) => {
    const before = data?.before;
    const rows = db.prepare(`
      SELECT CAST(id AS TEXT) AS id,actor_id,entity,record_id,action,created_date
      FROM audit_log WHERE company_id=? ${before === undefined ? "" : "AND id < ?"}
      ORDER BY audit_log.id DESC LIMIT ?
    `).all(user.company_id, ...(before === undefined ? [] : [before]), auditPageSize + 1);
    const hasMore = rows.length > auditPageSize;
    if (hasMore) rows.pop();
    return { rows, next:hasMore ? rows.at(-1).id : null };
  });

export const localAiHealth = createServerFn({method:"GET"}).middleware([permissionRead("system:admin")])
  .handler(()=>checkLocalAi());
export const testLocalAi = createServerFn({method:"POST"}).middleware([permissionRead("system:admin")])
  .handler(async()=>{
    const {requireSameOrigin}=await import("./auth-http.server.js");
    requireSameOrigin();
    return probeLocalAi();
  });

export const getCompanyAdministration = createServerFn({ method:"GET" }).middleware([permissionRead("system:admin")])
  .handler(({context:{db,user}}) => ({
    company:db.prepare("SELECT id,name FROM companies WHERE id=?").get(user.company_id),
    users:db.prepare("SELECT id,full_name,email,role,mfa_secret IS NOT NULL AS mfa_enabled FROM users WHERE company_id=? ORDER BY full_name").all(user.company_id),
    closed:db.prepare("SELECT from_date,to_date,created_date FROM closed_periods WHERE company_id=? ORDER BY from_date DESC").all(user.company_id),
    ai:aiServiceStatus(),
  }));

export const closePeriod = createServerFn({ method:"POST" }).middleware([permissionWrite("system:admin")])
  .validator(dateRange).handler(({data,context:{db,user}}) => {
    if (db.prepare("SELECT 1 FROM closed_periods WHERE company_id=? AND from_date<=? AND to_date>=?")
      .get(user.company_id,data.to,data.from)) throw new Error("Bu aralık daha önce kapatıldı veya başka dönemle kesişiyor.");
    db.prepare("INSERT INTO closed_periods VALUES(?,?,?,?,?)").run(user.company_id,data.from,data.to,user.id,new Date().toISOString());
    return { closed:true };
  });

export const importBankFile=createServerFn({method:"POST"}).middleware([permissionWrite("cash:write")])
  .validator(z.object({account_id:z.uuid(),contents:z.string().min(1).max(200000)}))
  .handler(async({data,context:{store}})=>{
    const { importBankStatement }=await import("./bank-import.server.js");
    return importBankStatement(store,data.account_id,data.contents);
  });

export const getSalesAnalysis=createServerFn({method:"GET"}).middleware([permissionRead("reports:read")])
  .validator(z.object({from:z.iso.date(),to:z.iso.date(),dimension:z.enum(["product","customer","month","day","category","brand","representative","region","party_group"])}).refine(r=>r.from<=r.to,"Tarih aralığı geçersiz."))
  .handler(async({data,context:{store}})=>(await import("./bi.server.js")).salesAnalysis(store,data));

export const getReceivablesOverview=createServerFn({method:'GET'}).middleware([permissionRead('reports:read')])
  .handler(async({context:{store}})=>(await import('./receivables.server.js')).receivablesOverview(store));

export const getCustomerReceivables=createServerFn({method:'GET'}).middleware([permissionRead('reports:read')])
  .validator(z.object({party_id:z.uuid()}))
  .handler(async({data,context:{store}})=>(await import('./receivables.server.js')).customerReceivables(store,data.party_id));

export const getSupplierPayables=createServerFn({method:'GET'}).middleware([permissionRead('purchase:read')])
  .validator(z.object({party_id:z.uuid()}))
  .handler(async({data,context:{store}})=>(await import('./supplier-payables.server.js')).supplierPayables(store,data.party_id,(await import('./stock.server.js')).istanbulToday()));

export const getProcurementOverview=createServerFn({method:'GET'}).middleware([permissionRead('purchase:read')])
  .validator(dateRange).handler(async({data,context:{store}})=>(await import('./procurement-overview.server.js')).procurementOverview(store,data));

const stockHoldReason=z.string().trim().min(5).max(300);
export const getStockHolds=createServerFn({method:"GET"}).middleware([permissionRead("inventory:plan:read")])
  .handler(({context:{store}})=>store.entities.StockHold.filter());
export const addStockHold=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({product_id:z.uuid(),lot_no:z.string().trim().min(1).max(100),
    kind:z.enum(["quality_pending","quarantine","blocked"]),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./stock-hold.server.js")).placeStockHold(context.store,context.user,data));
export const moveHeldStock=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({id:z.uuid(),from_id:z.uuid(),to_id:z.uuid(),from_location_id:z.uuid().optional(),to_location_id:z.uuid().optional(),
    expiry_date:z.iso.date().optional(),qty:z.number().min(.001).max(1e6),reference:z.string().trim().min(3).max(60),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./operations.server.js")).transferHeldStock(context.store,context.user,data));
export const clearStockHold=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({id:z.uuid(),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./stock-hold.server.js")).releaseStockHold(context.store,context.user,data));

export const listStockDisposals=createServerFn({method:"GET"}).middleware([permissionRead("production:quality")])
  .handler(({context:{store}})=>store.entities.StockDisposal.filter());

export const addStockDisposal=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({hold_id:z.uuid(),warehouse_id:z.uuid(),location_id:z.uuid().optional(),expiry_date:z.iso.date().optional(),
    qty:z.number().min(.001).max(1e6),movement_type:z.enum(["scrap","expiry_destroy"]),
    expense_code:z.string().trim().min(1).max(40),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./stock-disposal.server.js")).requestStockDisposal(context.store,context.user,data));

export const reviewStockDisposal=createServerFn({method:"POST"}).middleware([permissionWrite("stock:disposal:approve")])
  .validator(z.object({id:z.uuid(),decision:z.enum(["approve","reject"]),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./stock-disposal.server.js")).decideStockDisposal(context.store,context.user,data));

export const cancelStockDisposal=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({id:z.uuid(),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./stock-disposal.server.js")).decideStockDisposal(context.store,context.user,{...data,decision:"cancel"}));

export const listPostedStockDisposals=createServerFn({method:"GET"}).middleware([permissionRead("ledger:read")])
  .handler(async({context:{store,user}})=>(await store.entities.StockDisposal.filter({status:"approved"}))
    .filter(row=>row.journal_id).map(row=>({
      id:row.id,doc_no:row.doc_no,product_name:row.product_name,qty:row.qty,total_cost:row.total_cost,
      expense_code:row.expense_code,correction_doc_no:row.expense_correction?.doc_no,
      corrected_expense_code:row.expense_correction?.expense_code,correction_reason:row.expense_correction?.reason,
      may_correct:!row.expense_correction&&![row.requested_by,row.reviewer_id].includes(user.id),
    })));

export const correctStockDisposal=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({id:z.uuid(),expense_code:z.string().trim().min(1).max(40),reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./stock-disposal.server.js")).correctStockDisposalExpense(context.store,context.user,data));

const qualityQuantity=z.number().min(0).max(1e6);
const qualityDecision=z.object({id:z.uuid(),reason:stockHoldReason});
export const listQualitySplits=createServerFn({method:"GET"}).middleware([permissionRead("production:quality")])
  .handler(({context:{store}})=>store.entities.QualityLotSplit.filter());
export const addQualitySplit=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({hold_id:z.uuid(),warehouse_id:z.uuid(),location_id:z.uuid().optional(),expiry_date:z.iso.date().optional(),
    accepted:qualityQuantity,quarantined:qualityQuantity,rejected:qualityQuantity,reason:stockHoldReason}))
  .handler(async({data,context})=>(await import("./quality-split.server.js")).requestQualitySplit(context.store,context.user,data));
export const reviewQualitySplit=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality:approve")])
  .validator(qualityDecision.extend({decision:z.enum(["approve","reject"])}))
  .handler(async({data,context})=>(await import("./quality-split.server.js")).decideQualitySplit(context.store,context.user,data));
export const cancelQualitySplit=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(qualityDecision)
  .handler(async({data,context})=>(await import("./quality-split.server.js")).decideQualitySplit(context.store,context.user,{...data,decision:"cancel"}));

export const getLotRecall = createServerFn({method:"GET"}).middleware([permissionRead("inventory:plan:read")])
  .validator(z.object({product_id:z.uuid(),lot:z.string().trim().min(1).max(100),direction:z.enum(["forward","backward"]).default("forward")}))
  .handler(async({data,context:{store,user}})=>(await import("./lot-recall.server.js"))
    .lotRecall(store,data,permits(user,"invoices:read","orders:read"),permits(user,"purchase:read")));

export const explainStockWithAi=createServerFn({method:"POST"}).middleware([permissionRead("inventory:plan:read")])
  .validator(z.enum(["critical","idle"]))
  .handler(async({data,context})=>{
    const {requireSameOrigin}=await import("./auth-http.server.js");
    requireSameOrigin();
    return (await import("./ai-stock.server.js")).analyzeStockWithAi(context.store,data);
  });

export const getStockAge = createServerFn({method:"GET"}).middleware([permissionRead("inventory:plan:read")])
  .validator(z.object({as_of:z.iso.date(),idle_days:z.number().int().min(1).max(3650)}))
  .handler(async({data,context:{store}})=>(await import("./stock-age.server.js")).stockAgeReport(store,data));

export const getReplenishmentOverview=createServerFn({method:'GET'}).middleware([permissionRead('inventory:plan:read')])
  .validator(z.object({days:z.number().int().min(0).max(365)}))
  .handler(async({data,context:{store}})=>(await import('./replenishment.server.js')).replenishmentOverview(store,data));

export const getDeliveryPerformance=createServerFn({method:'GET'}).middleware([permissionRead('purchase:read')])
  .validator(dateRange).handler(async({data,context:{store}})=>(await import('./delivery-performance.server.js')).deliveryPerformance(store,data));

export const getProductionCosts=createServerFn({method:'GET'}).middleware([permissionRead('production:cost:read')])
  .validator(dateRange).handler(async({data,context:{store,user}})=>(await import('./production-cost.server.js')).productionCostOverview(store,data,undefined,permits(user,'ledger:read','cash:read')));

export const getCashPlan=createServerFn({method:'GET'}).middleware([permissionRead('finance:plan:read')])
  .validator(z.object({days:z.number().int().min(7).max(90),collectionPercent:z.number().int().min(0).max(100)}))
  .handler(async({data,context:{store}})=>(await import('./cash-plan.server.js')).cashPlan(store,data));
const costAmount=z.number().min(0).max(1000000000);
export const getProductionCostScenario=createServerFn({method:'GET'}).middleware([permissionRead('production:cost:read')])
  .validator(z.object({id:z.uuid(),from:z.iso.date(),to:z.iso.date(),labor:costAmount,machine:costAmount,overhead:costAmount}).refine(r=>r.from<=r.to,'Tarih aralığı geçersiz.'))
  .handler(async({data,context:{store}})=>(await import('./production-cost.server.js')).productionCostScenario(store,data));
