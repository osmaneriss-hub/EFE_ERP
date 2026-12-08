import {readCashMovementGrid} from "./purchase-grid.server.js";
import { stockSerialHistory } from "./stock-serial.server.js";
import {salesPricePreview} from "./product-trade.server.js";
import {istanbulToday} from "./stock.server.js";
import {classifyPassengerAsset,passengerTaxReport} from "./passenger-tax.server.js";
import {addAssetSchedule} from "./asset-schedule.server.js";
import {postForeignValuationBatch} from "./foreign-valuation-batch.server.js";
import {postForeignValuation} from "./foreign-valuation.server.js";
import { invoiceDelivery } from "./dispatch-invoice.server.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { settleForeignInvoice } from "./foreign-settlement.server.js";
import { reverseSalesReturn } from "./sales-return-correction.server.js";
import { permits } from "./permissions.js";
import { readDeliveryEvidencePhoto } from "./delivery-proof.js";
import { permissionRead, permissionWrite } from "@/lib/auth-middleware";
import { createOrderImpl, invoiceOrderImpl, cancelInvoiceImpl } from "@/lib/sales.server";
import { createCollectionImpl, postStockImpl, dashboardImpl } from "@/lib/finance.server";
import { postForeignCashImpl } from "./foreign-cash.server.js";
import { returnPurchaseInvoiceImpl,settlePurchaseReturnImpl } from "./purchase-return.server.js";
import { stockLotsRaw, lotsForClient } from "@/lib/stock.server";
import { accountsImpl, createManualJournalImpl, ledgerImpl, mizanImpl } from "@/lib/accounting.server";
import { syncAccountingImpl } from "@/lib/sync.server";
import { cashOverviewImpl, chequeActionImpl, createChequeImpl, createExpenseImpl, expenseApprovalAction, recordManualCash, reverseExpense } from "@/lib/cash.server";
import {
  createQuoteImpl, quoteActionImpl, convertQuoteImpl, deliverOrderImpl, confirmDeliveryImpl, createReturnImpl, returnInvoicePage, matchLegacyReturnLine,
} from "@/lib/sales-docs.server";
import {
  approvePurchaseContract, proposePurchaseContractPrices, decidePurchaseContractPrices, setPurchaseContractStatus, suspendPurchaseContract, createPurchaseContract, listPurchaseContracts, orderFromPurchaseContract, approvePurchaseOrderImpl, assignPurchaseBudgetImpl, cancelPurchaseOrderImpl, createPurchaseOrderImpl,
  invoicePurchaseOrderImpl, payPurchaseInvoiceImpl, receivePurchaseOrderImpl,
} from "@/lib/purchase.server";
import {
  electronicDocumentPage, createEDocImpl, createPendingEDocsImpl, sendEDocImpl, markEDocImpl, cancelEDocImpl, saveSettingsImpl,
} from "@/lib/etransform.server";
import { createAssetImpl, depreciateImpl, disposeImpl } from "@/lib/assets.server";
import { statementImpl } from "@/lib/statement.server";

import { createVehicleLoadManifest as createVehicleLoadManifestImpl, listVehicleLoadManifests, confirmVehicleLoadManifest, recordVehicleReturnWithFuel, reconcileVehicleReturnStock, vehicleLoadOptions, prepareRouteVehicleLoad, createRouteVehicleLoadManifest, dispatchRouteVehicleLoad } from "./vehicle-load.server.js";
import { distributionRouteDayPlan } from "./distribution-route-planning.server.js";

const sr = (ctx) => ctx.store;
const id = z.string().min(1).max(64);
const date = z.iso.date();
const exchangeFields={
  exchange_rate:z.number().min(.000001).max(1e6).optional(),
  exchange_rate_date:date.optional(),
  exchange_rate_reference:z.string().trim().min(2).max(100).optional(),
};
export const getSalesPricePreview = createServerFn({method:"GET"})
  .middleware([permissionRead(["orders:create","quotes:write"])])
  .validator(z.object({product_id:id,party_id:id,currency:z.enum(["TRY","USD","EUR","GBP"]),qty:z.number().min(.001).max(1000000),unit_id:z.uuid().optional()}))
  .handler(({data,context})=>salesPricePreview(context.store,data,istanbulToday()));
const orderCurrency={currency:z.enum(["TRY","USD","EUR","GBP"]).optional(),...exchangeFields};

export const createOrder = createServerFn({ method: "POST" })
  .middleware([permissionWrite("orders:create")])
  .validator(z.object({
    party_id: id, delivery_address_id:z.uuid().optional(), order_date: date.optional(), promised_date: date.optional(), note: z.string().max(500).optional(),...orderCurrency,
    lines: z.array(z.object({
      product_id: id, qty: z.number().min(0.001).max(10000000), unit_id:z.uuid().optional(),unit_factor:z.number().positive().max(1000000).optional(),
      unit_price: z.number().min(0).max(1000000000), discount_rate: z.number().min(0).max(100).optional(), price_rule_id:id.optional(),
    })).min(1).max(100),
  }))
  .handler(({ data, context }) => createOrderImpl(sr(context), context.user, data).then((o) => ({ id: o.id, status: o.status })));

export const orderAction = createServerFn({ method: "POST" })
  .middleware([permissionWrite(["invoices:post", "orders:approve"])])
  .validator(z.object({ id, action: z.enum(["approve", "reject", "cancel", "invoice"]),...exchangeFields }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    if (!permits(context.user, data.action === "invoice" ? "invoices:post" : "orders:approve")) throw new Error("Bu işlem için yetkiniz yok.");
    if (data.action === "invoice") return invoiceOrderImpl(s, data.id,data).then((i) => ({ doc_no: i.doc_no }));
    const o = await s.entities.SalesOrder.get(data.id);
    const allowed = { approve: ["pending_approval"], reject: ["pending_approval"], cancel: ["pending_approval", "approved"] };
    if (data.action === "approve" && o.created_by_user_id === context.user.id) throw new Error("Siparişi oluşturan kullanıcı kendi onayını veremez.");
    if (!allowed[data.action].includes(o.status)) throw new Error("Sipariş bu durumdan değiştirilemez.");
    const status = { approve: "approved", reject: "rejected", cancel: "cancelled" }[data.action];
    await s.entities.SalesOrder.update(data.id, { status });
    return { status };
  });

export const cancelInvoice = createServerFn({ method: "POST" })
  .middleware([permissionWrite("invoices:post")])
  .validator(z.object({ id, reason: z.string().min(3).max(300) }))
  .handler(async ({ data, context }) => {
    await cancelInvoiceImpl(sr(context), data.id, data.reason);
    return { ok: true };
  });

export const createCollection = createServerFn({ method: "POST" })
  .middleware([permissionWrite("collections:write")])
  .validator(z.object({
    party_id: id, amount: z.number().min(0.01).max(1000000000),
    method: z.enum(["cash", "bank_transfer", "card"]), collection_date: date.optional(),
    allocations: z.array(z.object({ invoice_id:id, amount:z.number().min(0.01).max(1e9) })).min(1).max(100).optional(),
  }))
  .handler(({ data, context }) => createCollectionImpl(sr(context), data).then((c) => ({ doc_no: c.doc_no })));

export const postStock = createServerFn({ method: "POST" })
  .middleware([permissionWrite("warehouse:write")])
  .validator(z.object({
    movement_type: z.enum(["goods_receipt", "count_gain", "count_loss", "scrap", "expiry_destroy"]),
    product_id: id, warehouse_id: id, location_id:id.optional(), lot_no: z.string().min(1).max(60), expiry_date: date.optional(),
    serial_no: z.string().trim().min(1).max(55).optional(),
    qty: z.number().min(0.001).max(10000000), unit_cost: z.number().min(0).max(1000000000).optional(),
    movement_date: date.optional(), note: z.string().max(300).optional(),
  }))
  .handler(({ data, context }) => postStockImpl(sr(context), context.user, data).then((m) => ({ doc_no: m.doc_no })));

export const getStockSerialHistory = createServerFn({ method: "GET" })
  .middleware([permissionRead("warehouse:read")])
  .validator(z.object({product_id:id,serial_no:z.string().trim().min(1).max(55)}))
  .handler(({data,context}) => stockSerialHistory(sr(context),data));

export const getStockLots = createServerFn({ method: "GET" })
  .middleware([permissionRead("warehouse:read")])
  .handler(async ({ context }) => lotsForClient(await stockLotsRaw(sr(context))));

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([permissionRead("dashboard:read")])
  .validator(z.object({criticalPage:z.number().int().nonnegative(),expiryPage:z.number().int().nonnegative()}).optional())
  .handler(({ context,data }) => dashboardImpl(sr(context),data));

// Depoları hazırlar ve aynı kodla yinelenen kayıtları (hareketleriyle birlikte) tek kayda indirir.
export const seedDefaults = createServerFn({ method: "POST" })
  .middleware([permissionWrite("system:admin")])
  .handler(async ({ context }) => {
    const s = sr(context);
    const all = await s.entities.Warehouse.list("created_date", 100);
    if (!all.length) {
      await s.entities.Warehouse.bulkCreate([
        { code: "ANA", name: "Ana Depo", kind: "main", is_active: true },
        { code: "IADE", name: "İade Deposu", kind: "returns", is_active: true },
      ]);
      return { created: true, merged: 0 };
    }
    const keep = new Map();
    let merged = 0;
    for (const w of all) {
      const k = keep.get(w.code);
      if (!k) { keep.set(w.code, w); continue; }
      await s.entities.StockMovement.updateMany({ warehouse_id: w.id }, { $set: { warehouse_id: k.id, warehouse_name: k.name } });
      await s.entities.Warehouse.delete(w.id);
      merged += 1;
    }
    return { created: false, merged };
  });

export const getAccounts = createServerFn({ method: "GET" })
  .middleware([permissionRead("ledger:read")])
  .handler(({ context }) => accountsImpl(sr(context)));

export const getMizan = createServerFn({ method: "GET" })
  .middleware([permissionRead("ledger:read")])
  .validator(z.object({ from: date, to: date }))
  .handler(({ data, context }) => mizanImpl(sr(context), data.from, data.to));

export const getLedger = createServerFn({ method: "GET" })
  .middleware([permissionRead("ledger:read")])
  .validator(z.object({ code: z.string().min(1).max(10), from: date, to: date }))
  .handler(({ data, context }) => ledgerImpl(sr(context), data.code, data.from, data.to));

export const createJournalEntry = createServerFn({ method: "POST" })
  .middleware([permissionWrite("ledger:write")])
  .validator(z.object({
    entry_date: date,
    description: z.string().min(3).max(300),
    lines: z.array(z.object({
      account_code: z.string().min(1).max(10),
      debit: z.number().min(0).max(1000000000).optional(),
      center_id:id.optional(),
      credit: z.number().min(0).max(1000000000).optional(),
    })).min(2).max(50),
  }))
  .handler(({ data, context }) => {
    return createManualJournalImpl(sr(context), data);
  });

export const syncAccounting = createServerFn({ method: "POST" })
  .middleware([permissionWrite("system:admin")])
  .handler(({ context }) => {
    return syncAccountingImpl(sr(context));
  });

export const getCash = createServerFn({ method: "GET" })
  .middleware([permissionRead("cash:read")])
  .handler(({ context }) => cashOverviewImpl(sr(context)));

export const listCashMovements=createServerFn({method:"GET"}).middleware([permissionRead("cash:read")])
  .validator(z.object({search:z.string().max(200),filterKey:z.string().max(40),filterValue:z.string().max(200),
    sortKey:z.string().max(40),descending:z.boolean(),offset:z.number().int().nonnegative(),limit:z.number().int().min(1).max(500)}))
  .handler(({data,context:{db,user}})=>readCashMovementGrid(db,user.company_id,data));

export const createCashAccount = createServerFn({ method: "POST" })
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({
    code: z.string().min(1).max(20), name: z.string().min(2).max(120),
    kind: z.enum(["cash", "bank", "pos"]), gl_code: z.string().min(1).max(10),
    iban: z.string().max(34).optional(), opening_balance: z.number().min(-1000000000).max(1000000000).optional(),
  }))
  .handler(({ data, context }) => {
    return sr(context).entities.CashAccount.create({ ...data, is_active: true });
  });

export const refundAccounts = createServerFn({method:"GET"}).middleware([permissionRead("sales:refund")])
  .handler(async ({context})=>(await sr(context).entities.CashAccount.filter({is_active:true})).map(({id,name})=>({id,name})));

export const settleInvoiceCurrency=createServerFn({method:"POST"}).middleware([permissionWrite(["collections:write","purchase:pay"])])
  .validator(z.object({id,kind:z.enum(["sale","purchase"]),account_id:id,foreign_amount:z.number().min(.01).max(1e9),
    exchange_rate:z.number().min(.000001).max(1e6),reference:z.string().trim().min(2).max(80),
    difference_reference:z.string().trim().min(2).max(80).optional(),difference_net:z.number().min(.01).max(1e9).optional(),
    difference_vat:z.number().min(0).max(1e9).optional()}))
  .handler(({data,context})=>{
    if (!permits(context.user,data.kind==="sale"?"collections:write":"purchase:pay")) throw new Error("Fatura kapama yetkisi gerekli.");
    if (data.difference_reference&&!permits(context.user,"ledger:write")) throw new Error("Kur farkı için muhasebe yazma yetkisi gerekli.");
    return settleForeignInvoice(sr(context),data);
  });

export const valueForeignInvoice=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({id,kind:z.enum(["sale","purchase"]),exchange_rate:z.number().min(.000001).max(1e6),
    reference:z.string().trim().min(2).max(100)}))
  .handler(({data,context})=>postForeignValuation(sr(context),data));

export const valueForeignBatch=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({currency:z.enum(["USD","EUR","GBP"]),exchange_rate:z.number().min(.000001).max(1e6),
    reference:z.string().trim().min(2).max(100),valuation_date:date.optional()}))
  .handler(({data,context})=>postForeignValuationBatch(sr(context),data));

export const postForeignCash = createServerFn({method:"POST"}).middleware([permissionWrite("cash:write")])
  .validator(z.object({account_id:id,currency:z.enum(["USD","EUR","GBP"]),direction:z.enum(["in","out"]),
    foreign_amount:z.number().min(.01).max(1e9),exchange_rate:z.number().min(.000001).max(1e6),
    movement_date:date,reference:z.string().trim().min(2).max(80),counter_code:z.string().regex(/^\d+(?:\.\d+)*$/),
    description:z.string().trim().min(2).max(240)}))
  .handler(({context,data})=>postForeignCashImpl(sr(context),data));

export const postCash = createServerFn({ method: "POST" })
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({
    account_id: id, direction: z.enum(["in", "out"]),
    amount: z.number().min(0.01).max(1000000000),
    description: z.string().min(3).max(300),
    counter_code: z.string().min(1).max(10),
    center_id:id.optional(),
    movement_date: date.optional(),
  }))
  .handler(({ data, context }) => {
    return recordManualCash(sr(context), data).then((m) => ({ doc_no: m.doc_no }));
  });

export const transferCashAccounts=createServerFn({method:"POST"})
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({from_id:id,to_id:id,movement_date:date,
    amount:z.number().min(.01).max(1e9),reference:z.string().trim().min(2).max(80),
    description:z.string().trim().min(3).max(240)}))
  .handler(async({data,context})=>(await import("./cash-transfer.server.js")).postCashTransfer(sr(context),data));

export const reverseCashAccountsTransfer=createServerFn({method:"POST"})
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({original_reference:z.string().trim().min(2).max(80),movement_date:date,
    reference:z.string().trim().min(2).max(80),description:z.string().trim().min(5).max(240)}))
  .handler(async({data,context})=>(await import("./cash-transfer.server.js")).reverseCashTransfer(sr(context),data));

export const createCheque = createServerFn({ method: "POST" })
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({
    direction: z.enum(["received", "given"]), kind: z.enum(["cheque", "note"]),
    party_id: id, amount: z.number().min(0.01).max(1000000000), due_date: date,
    bank_name: z.string().max(120).optional(), note: z.string().max(300).optional(),
  }))
  .handler(({ data, context }) => {
    return createChequeImpl(sr(context), data).then((c) => ({ doc_no: c.doc_no }));
  });

export const chequeAction = createServerFn({ method: "POST" })
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({ id, action: z.enum(["collect", "bounce", "pay", "endorse", "reverse_endorsement"]), cash_account_id: id.optional(), invoice_id:id.optional(), endorsement_ref:z.string().trim().min(2).max(80).optional(), reversal_ref:z.string().trim().min(2).max(80).optional() }))
  .handler(({ data, context }) => {
    return chequeActionImpl(sr(context), data);
  });

export const getPurchaseBudgetCenters = createServerFn({ method: "GET" })
  .middleware([permissionRead("purchase:create")])
  .handler(async ({ context }) => (await sr(context).entities.CostCenter.filter({}, { sort: "code" }))
    .map(({ id, code, name }) => ({ id, code, name })));

const contractQuantity=z.number().min(.001).max(1e7);
const contractPrice=z.object({product_id:id,unit_cost:z.number().min(.01).max(1e9)});
const contractLine=contractPrice.extend({min_qty:contractQuantity,max_qty:contractQuantity});
const contractHeader=z.object({party_id:id,valid_from:date,valid_to:date,
  lead_days:z.number().int().min(0).max(365),payment_term_days:z.number().int().min(0).max(365)});
export const purchaseContracts=createServerFn({method:"GET"}).middleware([permissionRead("purchase:read")])
  .handler(({context})=>listPurchaseContracts(sr(context)));
export const addPurchaseContract=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:create")])
    .validator(z.union([contractHeader.merge(contractLine),contractHeader.extend({lines:z.array(contractLine).min(1).max(100)})]))
  .handler(({data,context})=>createPurchaseContract(sr(context),context.user,data));
export const confirmPurchaseContract=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:approve")])
  .validator(z.object({id,reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>approvePurchaseContract(sr(context),context.user,data));
export const pausePurchaseContract=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:approve")])
  .validator(z.object({id,reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>suspendPurchaseContract(sr(context),context.user,data));
export const changePurchaseContractStatus=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:approve")])
  .validator(z.object({id,action:z.enum(["resume","terminate"]),reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>setPurchaseContractStatus(sr(context),context.user,data));
export const createContractPurchaseOrder=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:create")])
  .validator(z.object({id,qty:contractQuantity.optional(),budget_center_id:id.optional(),
    lines:z.array(z.object({product_id:id,qty:contractQuantity})).min(1).max(100).optional()}))
  .handler(({data,context})=>orderFromPurchaseContract(sr(context),data));

export const proposeContractPrices=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:create")])
  .validator(z.object({id,revision:z.number().int().positive(),prices:z.array(contractPrice).min(1).max(100),reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>proposePurchaseContractPrices(sr(context),context.user,data));
export const reviewContractPrices=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:approve")])
  .validator(z.object({id,revision:z.number().int().positive(),decision:z.enum(["approve","reject"]),reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>decidePurchaseContractPrices(sr(context),context.user,data));

export const createPurchaseOrder = createServerFn({ method: "POST" })
  .middleware([permissionWrite("purchase:create")])
  .validator(z.object({
    party_id: id, budget_center_id: id.optional(), order_date: date.optional(), promised_date: date.optional(), note: z.string().max(500).optional(),...orderCurrency,
    lines: z.array(z.object({
      product_id: id, qty: z.number().min(0.001).max(10000000),
      unit_cost: z.number().min(0).max(1000000000),
    })).min(1).max(100),
  }))
  .handler(({ data, context }) => {
    return createPurchaseOrderImpl(sr(context), data).then((o) => ({ doc_no: o.doc_no, status: o.status }));
  });

export const assignPurchaseBudget = createServerFn({ method: "POST" })
  .middleware([permissionWrite("purchase:approve")])
  .validator(z.object({ id, center_id: id, reason: z.string().trim().min(5).max(400) }))
  .handler(({ data, context }) => assignPurchaseBudgetImpl(sr(context), context.user, data));

export const purchaseAction = createServerFn({ method: "POST" })
  .middleware([permissionWrite("purchase:approve")])
  .validator(z.object({ id, action: z.enum(["approve", "receive", "invoice", "cancel"]), receipt_batch: z.number().int().positive().optional(), ...exchangeFields }))
  .handler(({ data, context }) => {
    const s = sr(context);
    if (data.action === "approve") return approvePurchaseOrderImpl(s, data.id);
    if (data.action === "receive") return receivePurchaseOrderImpl(s, data.id);
    if (data.action === "invoice") return invoicePurchaseOrderImpl(s, data.id,data);
    return cancelPurchaseOrderImpl(s, data.id);
  });

const stockSerials = z.array(z.string().trim().min(1).max(55)).max(500).optional();

export const receivePurchasePart=createServerFn({method:"POST"}).middleware([permissionWrite("purchase:approve")])
  .validator(z.object({id,lines:z.array(z.object({line_index:z.number().int().min(0).max(99),qty:z.number().min(.001).max(1e7),serials:stockSerials,quality_required:z.boolean().optional()})).min(1).max(100)}))
  .handler(({data,context})=>receivePurchaseOrderImpl(sr(context),data.id,data.lines,context.user));

export const returnPurchaseInvoice = createServerFn({ method:"POST" }).middleware([permissionWrite("purchase:pay")])
  .validator(z.object({ id, line_index:z.number().int().min(0).max(99), qty:z.number().min(.001).max(1e7), reference:z.string().trim().min(2).max(80),serials:stockSerials,
    quality_lot_no:z.string().trim().min(1).max(100).optional(),refund_account_id:id.optional(),refund_reference:z.string().trim().min(2).max(80).optional() }))
  .handler(({ data,context })=>returnPurchaseInvoiceImpl(sr(context),data));

export const settlePurchaseReturn = createServerFn({method:"POST"}).middleware([permissionWrite("purchase:pay")])
  .validator(z.object({id,refund_account_id:id,refund_reference:z.string().trim().min(2).max(80),amount:z.number().min(.01).max(1e9).optional()}))
  .handler(({data,context})=>settlePurchaseReturnImpl(sr(context),data));

export const payPurchaseInvoice = createServerFn({ method: "POST" })
  .middleware([permissionWrite("purchase:pay")])
  .validator(z.object({ id, amount: z.number().min(0.01).max(1000000000), cash_account_id: id }))
  .handler(({ data, context }) => {
    return payPurchaseInvoiceImpl(sr(context), data);
  });

const quoteLines = z.array(z.object({
  product_id: id, qty: z.number().min(0.001).max(10000000),
  unit_price: z.number().min(0).max(1000000000), discount_rate: z.number().min(0).max(100).optional(), price_rule_id:id.optional(),
})).min(1).max(100);

export const createQuote = createServerFn({ method: "POST" })
  .middleware([permissionWrite("quotes:write")])
  .validator(z.object({ party_id: id, note: z.string().max(500).optional(), lines: quoteLines }))
  .handler(({ data, context }) => {
    return createQuoteImpl(sr(context), data).then((q) => ({ doc_no: q.doc_no }));
  });

export const quoteAction = createServerFn({ method: "POST" })
  .middleware([permissionWrite("quotes:write")])
  .validator(z.object({ id, action: z.enum(["send", "accept", "reject", "cancel", "convert"]) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    if (data.action === "convert") {
      const o = await convertQuoteImpl(s, context.user, data.id);
      return { order_no: o.doc_no, status: o.status };
    }
    return quoteActionImpl(s, data);
  });

export const deliverOrder = createServerFn({ method: "POST" })
  .middleware([permissionWrite("dispatch:write")])
  .validator(z.object({id,lines:z.array(z.object({line_index:z.number().int().min(0).max(99),qty:z.number().min(.001).max(1e7)})).min(1).max(100).optional(),vehicle_id:id.optional(),driver_id:id.optional(),route_id:id.optional(),vehicle_load_id:id.optional()}))
  .handler(({ data, context }) => {
    return deliverOrderImpl(sr(context), data.id,data.lines,data).then((d) => ({ doc_no: d.doc_no }));
  });

export const getDeliveryEvidencePhoto=createServerFn({method:"GET"}).middleware([permissionRead("dispatch:read")])
  .validator(z.object({id}))
  .handler(({data,context})=>readDeliveryEvidencePhoto(context.db,context.user.company_id,data.id));

export const getDeliveryEvidence=createServerFn({method:"GET"}).middleware([permissionRead("dispatch:read")])
  .validator(z.object({id}))
  .handler(async({data,context})=>{
    const note=await sr(context).entities.DeliveryNote.get(data.id);
    return sr(context).entities.DeliveryEvidence.filter({delivery_note_id:note.id},{sort:"recorded_at"});
  });

export const confirmDelivery=createServerFn({method:"POST"}).middleware([permissionWrite("dispatch:write")])
  .validator(z.object({id,result:z.enum(["delivered","partial","failed"]),recipient_name:z.string().trim().max(120).optional(),reason:z.string().trim().max(500).optional(),note:z.string().trim().max(500).optional(),delivered_lines:z.array(z.object({line_index:z.number().int().min(0).max(99),qty:z.number().min(0).max(1e7)})).max(100).optional(),evidence:z.object({signer_name:z.string().trim().min(2).max(120).optional(),signature_strokes:z.array(z.array(z.object({x:z.number().min(0).max(1),y:z.number().min(0).max(1)}).strict()).min(2).max(100)).max(20).optional(),latitude:z.number().min(-90).max(90).optional(),longitude:z.number().min(-180).max(180).optional(),accuracy_m:z.number().min(0).max(1000).optional(),photo_data_url:z.string().max(1_400_000).optional(),photo_file_name:z.string().trim().max(160).optional()}).strict().optional()}))
  .handler(({data,context})=>confirmDeliveryImpl(sr(context),data.id,data,context.user,context.db));

export const invoiceDispatch=createServerFn({method:"POST"}).middleware([permissionWrite("invoices:post")])
  .validator(z.object({id,...exchangeFields})).handler(({data,context})=>invoiceDelivery(sr(context),data.id,data));

export const returnInvoices=createServerFn({method:"GET"}).middleware([permissionRead("invoices:post")])
  .validator(z.object({offset:z.number().int().nonnegative(),number:z.string().trim().max(100)}))
  .handler(({data,context:{db,user}})=>returnInvoicePage(db,user.company_id,data));

export const createReturn = createServerFn({ method: "POST" })
  .middleware([permissionWrite("invoices:post")])
  .validator(z.object({
    invoice_id: id, refund_account_id:id.optional(), refund_reference:z.string().trim().min(2).max(80).optional(), note: z.string().max(300).optional(),
    lines: z.array(z.object({ product_id:id, invoice_line_index:z.number().int().min(0).max(9999).optional(), qty: z.number().min(0.001).max(10000000), serials:stockSerials, lots:z.array(z.object({lot:z.string().trim().min(1).max(100),qty:z.number().min(.001).max(1e7)})).max(100).optional() })).min(1).max(100),
  }))
  .handler(({ data, context }) => {
    if(data.refund_account_id&&!permits(context.user,"sales:refund")) throw new Error("Geri ödeme kaydı için kasa yetkisi gerekli.");
    return createReturnImpl(sr(context), data).then((r) => ({ doc_no: r.doc_no }));
  });

export const correctSalesReturn=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({id,reference:z.string().trim().min(2).max(80),reason:z.string().trim().min(5).max(240),recovery_account_id:id.optional(),recovery_reference:z.string().trim().min(2).max(80).optional()}))
  .handler(({data,context})=>{
    if (data.recovery_account_id&&!permits(context.user,"sales:refund")) throw new Error("Geri ödeme tahsilatı yetkisi gerekli.");
    return reverseSalesReturn(sr(context),data);
  });

export const matchLegacyReturn=createServerFn({method:"POST"}).middleware([permissionWrite("ledger:write")])
  .validator(z.object({id,return_line_index:z.number().int().min(0).max(9999),invoice_line_index:z.number().int().min(0).max(9999),reference:z.string().trim().min(2).max(100)}))
  .handler(({data,context})=>matchLegacyReturnLine(sr(context),data));

export const createExpense = createServerFn({ method: "POST" })
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({
    cash_account_id: id, project_id:id.optional(), center_id:id.optional(), amount: z.number().min(0.01).max(1000000000),
    category: z.enum(["rent", "salary", "utility", "transport", "office", "marketing", "tax", "other"]),
    description: z.string().min(3).max(300), counter_code: z.string().min(1).max(10).optional(),
    expense_date: date.optional(), note: z.string().max(300).optional(),
    approval_mode:z.enum(["direct","request"]).optional(),
  }))
  .handler(({ data, context }) => {
    return createExpenseImpl(sr(context), data, context.user).then((e) => ({ doc_no: e.doc_no }));
  });

export const decideExpense = createServerFn({method:"POST"})
  .middleware([permissionWrite("budget:approve")])
  .validator(z.object({id,action:z.enum(["approve","reject"]),reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>expenseApprovalAction(sr(context),context.user,data));

export const cancelExpense = createServerFn({method:"POST"})
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({id,reason:z.string().trim().min(5).max(300)}))
  .handler(({data,context})=>expenseApprovalAction(sr(context),context.user,{...data,action:"cancel"}));

export const reversePostedExpense=createServerFn({method:"POST"}).middleware([permissionWrite("cash:write")])
  .validator(z.object({id,date,reason:z.string().trim().min(5).max(240),reference:z.string().trim().min(2).max(80)}))
  .handler(({data,context})=>reverseExpense(sr(context),context.user,data));

export const postApprovedExpense = createServerFn({method:"POST"})
  .middleware([permissionWrite("cash:write")])
  .validator(z.object({id,amount:z.number().min(.01).max(1e9).optional(),expected_remaining:z.number().min(0).max(1e9).optional()}))
  .handler(({data,context})=>expenseApprovalAction(sr(context),context.user,{...data,action:"post"}));

export const createEDoc = createServerFn({ method: "POST" })
  .middleware([permissionWrite("edoc:write")])
  .validator(z.object({ invoice_id: id.optional(), delivery_note_id: id.optional() }))
  .handler(({ data, context }) => {
    if (Boolean(data.invoice_id) === Boolean(data.delivery_note_id)) throw new Error("Fatura veya irsaliye seçilmelidir.");
    return createEDocImpl(sr(context), data).then((d) => ({ uuid: d.uuid, doc_type: d.doc_type, invoice_no: d.invoice_no }));
  });

export const listEDocPage=createServerFn({method:"GET"}).middleware([permissionRead("edoc:read")])
  .validator(z.object({offset:z.number().int().nonnegative(),search:z.string().trim().max(150)}))
  .handler(({data,context})=>electronicDocumentPage(context.db,context.user.company_id,data));

export const readEDocXml=createServerFn({method:"GET"}).middleware([permissionRead("edoc:read")])
  .validator(z.object({id}))
  .handler(async({data,context})=>(await sr(context).entities.EDocument.get(data.id)).xml??"");

export const queuePendingEDocs = createServerFn({ method: "POST" })
  .middleware([permissionWrite("edoc:write")])
  .handler(({ context }) => {
    return createPendingEDocsImpl(sr(context));
  });

export const sendEDoc = createServerFn({ method: "POST" })
  .middleware([permissionWrite("edoc:write")])
  .validator(z.object({ id }))
  .handler(({ data, context }) => {
    return sendEDocImpl(sr(context), data.id);
  });

export const markEDoc = createServerFn({ method: "POST" })
  .middleware([permissionWrite("edoc:write")])
  .validator(z.object({
    id, status: z.enum(["accepted", "rejected"]), message: z.string().max(300).optional(),
  }))
  .handler(({ data, context }) => {
    return markEDocImpl(sr(context), data).then((d) => ({ status: d.status }));
  });

export const cancelEDoc = createServerFn({ method: "POST" })
  .middleware([permissionWrite("edoc:write")])
  .validator(z.object({ id, reason: z.string().min(3).max(300) }))
  .handler(async ({ data, context }) => {
    await cancelEDocImpl(sr(context), data.id, data.reason);
    return { ok: true };
  });

export const saveETransformSettings = createServerFn({ method: "POST" })
  .middleware([permissionWrite("edoc:write")])
  .validator(z.object({
    company_name: z.string().min(2).max(200),
    tax_number: z.string().regex(/^\d{10,11}$/),
    tax_office: z.string().max(100).optional(),
    city: z.string().max(60).optional(),
    sender_alias: z.string().max(100).optional(),
    integrator: z.literal("manual"),
    environment: z.literal("test"),
    invoice_days: z.number().int().min(0).max(7).default(7),
  }))
  .handler(({ data, context }) => {
    return saveSettingsImpl(sr(context), data);
  });

export const createAssetSchedule=createServerFn({method:"POST"}).middleware([permissionWrite("assets:write")])
  .validator(z.object({schedule_code:z.string().trim().min(1).max(30),description:z.string().trim().min(2).max(160),
    category:z.enum(["machinery","furniture","building","it_equipment","other"]),valid_from:date,valid_to:date.optional(),
    useful_life_years:z.number().int().min(1).max(50),normal_rate:z.number().min(.01).max(100),
    source_reference:z.string().trim().min(2).max(160)}))
  .handler(({data,context})=>addAssetSchedule(sr(context),data));

const passengerTaxFields={passenger_acquisition_type:z.enum(["new","used"]),
  passenger_tax_treatment:z.enum(["excluded","capitalized"]),passenger_tax_reference:z.string().trim().min(2).max(160)};
export const classifyPassenger = createServerFn({method:"POST"}).middleware([permissionWrite("assets:write")])
  .validator(z.object({id,...passengerTaxFields})).handler(({data,context})=>classifyPassengerAsset(sr(context),data));
export const getPassengerTaxReport = createServerFn({method:"GET"}).middleware([permissionRead("assets:read")])
  .validator(z.object({year:z.number().int().min(1900).max(2100)})).handler(({data,context})=>passengerTaxReport(sr(context),data));

export const createFixedAsset = createServerFn({ method: "POST" })
  .middleware([permissionWrite("assets:write")])
  .validator(z.object({
    name: z.string().min(2).max(160),
    category: z.enum(["machinery", "vehicle", "furniture", "building", "it_equipment", "other"]),
    acquisition_date: date,
    acquisition_cost: z.number().positive().max(100000000000),
    vat_rate: z.number().min(0).max(100).optional(),
    salvage_value: z.number().min(0).max(100000000000).optional(),
    useful_life_years: z.number().min(1).max(50).optional(),schedule_id:id.optional(),
    depreciation_method:z.enum(["monthly_internal","annual_linear","annual_declining","passenger_prorata"]).optional(),
    statutory_reference:z.string().trim().min(2).max(120).optional(),
    passenger_acquisition_type:passengerTaxFields.passenger_acquisition_type.optional(),
    passenger_tax_treatment:passengerTaxFields.passenger_tax_treatment.optional(),
    passenger_tax_reference:passengerTaxFields.passenger_tax_reference.optional(),
    party_id: id.optional(),
    counter_code: z.string().min(1).max(10).optional(),
    note: z.string().max(300).optional(),
  }))
  .handler(({ data, context }) => {
    return createAssetImpl(sr(context), data);
  });

export const depreciateAsset = createServerFn({ method: "POST" })
  .middleware([permissionWrite("assets:write")])
  .validator(z.object({ id, upto: date.optional() }))
  .handler(({ data, context }) => {
    return depreciateImpl(sr(context), data);
  });

export const disposeAsset = createServerFn({ method: "POST" })
  .middleware([permissionWrite("assets:write")])
  .validator(z.object({
    id, disposal_date: date,
    disposal_amount: z.number().min(0).max(100000000000),
    counter_code: z.string().min(1).max(10).optional(),
  }))
  .handler(({ data, context }) => {
    return disposeImpl(sr(context), data);
  });

export const getPartyStatement = createServerFn({ method: "GET" })
  .middleware([permissionRead("ledger:read")])
  .validator(z.object({ party_id: id, from: date, to: date }).refine(data=>data.from<=data.to,{message:"Başlangıç tarihi bitişten sonra olamaz.",path:["to"]}))
  .handler(({ data, context }) => statementImpl(sr(context), data));

export const getVehicleLoadManifests = createServerFn({ method: "GET" })
  .middleware([permissionRead("dispatch:read")])
  .validator(z.object({
    vehicle_id:id.optional(), driver_id:id.optional(), route_id:id.optional(),
    status:z.enum(["draft","loaded","in_transit","completed","cancelled"]).optional(),
    from:date.optional(), to:date.optional(),
    offset:z.number().int().min(0).max(1000000).default(0),
    limit:z.number().int().min(1).max(200).default(50),
  }).refine(data=>!data.from||!data.to||data.from<=data.to,{message:"Başlangıç tarihi bitişten sonra olamaz.",path:["to"]}))
  .handler(({data,context})=>listVehicleLoadManifests(sr(context),data));

export const createVehicleLoadManifest = createServerFn({ method: "POST" })
  .middleware([permissionWrite("dispatch:write")])
  .validator(z.object({
    vehicle_id: id, driver_id: id, source_warehouse_id: id, route_id: id.optional(), order_id:id.optional(),
    load_date: date.optional(),
    lines: z.array(z.object({ product_id: id, qty: z.number().positive().max(10000000) })).min(1).max(200),
  }))
  .handler(({ data, context }) => createVehicleLoadManifestImpl(sr(context), context.user, data));

export const confirmVehicleLoad = createServerFn({method:"POST"})
  .middleware([permissionWrite("dispatch:write")])
  .validator(z.object({id}))
  .handler(({data,context})=>confirmVehicleLoadManifest(sr(context),context.user,data.id));

export const recordVehicleReturn = createServerFn({method:"POST"})
  .middleware([permissionWrite(["dispatch:write","warehouse:write"])])
  .validator(z.object({
    manifest_id:id,return_date:date.optional(),odometer_km:z.number().min(0).max(10000000),
    fuel_added_liters:z.number().min(0).max(100000).optional(),
    fuel_cost:z.number().min(0).max(1000000000).optional(),
    fuel_cash_account_id:id.optional(),fuel_center_id:id.optional(),
    return_condition:z.enum(["good","damaged","maintenance"]),
    damage_note:z.string().trim().max(2000).optional(),
  }))
  .handler(({data,context})=>recordVehicleReturnWithFuel(sr(context),context.user,data));

export const reconcileVehicleReturn = createServerFn({method:"POST"})
 .middleware([permissionWrite(["dispatch:write","warehouse:write"])])
 .validator(z.object({check_id:id,reason:z.string().trim().min(10).max(500),physical_return_confirmed:z.literal(true)}))
 .handler(({data,context})=>reconcileVehicleReturnStock(sr(context),context.user,data));

export const getVehicleLoadOptions = createServerFn({method:"GET"})
  .middleware([permissionRead("dispatch:write")])
  .handler(({context})=>vehicleLoadOptions(sr(context)));


export const getDistributionRouteDayPlan=createServerFn({method:"GET"})
  .middleware([permissionRead("dispatch:read")])
  .validator(z.object({date,route_id:id.optional(),distributor_id:id.optional()}))
  .handler(({data,context})=>distributionRouteDayPlan(sr(context),data));

export const getRouteVehicleLoadPreview=createServerFn({method:"GET"})
 .middleware([permissionRead("dispatch:write")])
 .validator(z.object({vehicle_id:id,driver_id:id,source_warehouse_id:id,route_id:id,load_date:date,order_ids:z.array(id).min(1).max(100)}))
 .handler(({data,context})=>prepareRouteVehicleLoad(sr(context),data));

export const createRouteLoadManifest=createServerFn({method:"POST"})
 .middleware([permissionWrite("dispatch:write")])
 .validator(z.object({vehicle_id:id,driver_id:id,source_warehouse_id:id,route_id:id,load_date:date,order_ids:z.array(id).min(1).max(100)}))
 .handler(({data,context})=>createRouteVehicleLoadManifest(sr(context),context.user,data));

export const dispatchRouteLoadManifest=createServerFn({method:"POST"})
 .middleware([permissionWrite(["dispatch:write","warehouse:write"])])
 .validator(z.object({id}))
 .handler(({data,context})=>dispatchRouteVehicleLoad(sr(context),context.user,data.id));
