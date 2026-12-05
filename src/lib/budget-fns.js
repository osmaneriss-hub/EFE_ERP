import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead, permissionWrite } from "./auth-middleware.js";
import { permits } from "./permissions.js";
import { setExpenseBudgetPolicy, setPurchaseBudgetPolicy, revenueBudgetReport, submitRevenueBudget, annualBudgetReport, budgetDimensions, budgetReport, classifyBudgetLine, reviewBudget, saveBudgetDimension, setBudgetPeriod, submitBudget } from "./budget.server.js";

const month = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
const code = z.string().trim().regex(/^[A-Za-z0-9_-]{1,25}$/);
const name = z.string().trim().min(2).max(120);
const reason = z.string().trim().min(3).max(400);

export const explainBudgetWithAi=createServerFn({method:"POST"}).middleware([permissionRead("budget:read")])
  .validator(month)
  .handler(async({data,context})=>{
    const {requireSameOrigin}=await import("./auth-http.server.js");
    requireSameOrigin();
    return (await import("./ai-budget.server.js")).analyzeBudgetWithAi(context.store,data);
  });

export const getBudgetReport = createServerFn({ method: "GET" }).middleware([permissionRead("budget:read")])
  .validator(month).handler(({ data, context }) => budgetReport(context.store, data));

export const changeExpenseBudgetPolicy = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:approve")])
  .validator(z.object({ enabled: z.boolean(), base_version: z.number().int().nonnegative(), reason }))
  .handler(({ data, context }) => setExpenseBudgetPolicy(context.store, context.user, data));

export const changePurchaseBudgetPolicy = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:approve")])
  .validator(z.object({ enabled: z.boolean(), base_version: z.number().int().nonnegative(), reason }))
  .handler(({ data, context }) => setPurchaseBudgetPolicy(context.store, context.user, data));

export const getWorkforceDimensions = createServerFn({ method: "GET" }).middleware([permissionRead("hr:read")])
  .handler(({ context }) => budgetDimensions(context.store));

export const createBudgetDimension = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:write")])
  .validator(z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("department"), code, name }),
    z.object({ kind: z.literal("center"), code, name, department_id: z.uuid() }),
  ])).handler(({ data, context }) => saveBudgetDimension(context.store, data));

export const proposeBudget = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:write")])
  .validator(z.object({
    month, center_id: z.uuid(), account_code: z.string().trim().min(1).max(32),
    amount: z.string().regex(/^\d{1,10}(\.\d{1,2})?$/), reason, base_revision: z.number().int().nonnegative(),
  })).handler(({ data, context }) => submitBudget(context.store, context.user, data));

export const decideBudget = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:approve")])
  .validator(z.object({ id: z.uuid(), approve: z.boolean(), reason }))
  .handler(({ data, context }) => reviewBudget(context.store, context.user, data));

export const assignBudgetLine = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:classify")])
  .validator(z.object({ journal_id: z.uuid(), line_index: z.number().int().nonnegative(),
    center_id: z.uuid().nullable(), previous_center_id: z.uuid().nullable(), reason }))
  .handler(({ data, context }) => classifyBudgetLine(context.store, data));

export const getAnnualBudgetReport = createServerFn({ method: "GET" }).middleware([permissionRead("budget:read")])
  .validator(z.string().regex(/^20\d{2}$/)).handler(({ data, context }) => annualBudgetReport(context.store, data, permits(context.user,"cash:read")));

export const changeBudgetPeriod = createServerFn({ method: "POST" }).middleware([permissionWrite("budget:approve")])
  .validator(z.object({ month, locked: z.boolean(), base_version: z.number().int().nonnegative(), reason }))
  .handler(({ data, context }) => setBudgetPeriod(context.store, context.user, data));

export const getRevenueBudget=createServerFn({method:"GET"}).middleware([permissionRead("budget:read")])
  .validator(month).handler(({data,context})=>revenueBudgetReport(context.store,data));
export const proposeRevenueBudget=createServerFn({method:"POST"}).middleware([permissionWrite("budget:write")])
  .validator(z.object({month,account_code:z.string().trim().min(1).max(32),
    amount:z.string().regex(/^\d{1,10}(\.\d{1,2})?$/),reason,base_revision:z.number().int().nonnegative()}))
  .handler(({data,context})=>submitRevenueBudget(context.store,context.user,data));

export const getCashBudget=createServerFn({method:"GET"})
  .middleware([permissionRead("budget:read")])
  .validator(month)
  .handler(async({data,context})=>
    (await import("./budget.server.js")).cashBudgetReport(context.store,data,undefined,permits(context.user,"cash:read")));

export const proposeCashBudget=createServerFn({method:"POST"})
  .middleware([permissionWrite("budget:write")])
  .validator(z.object({
    month,
    account_code:z.enum(["cash_in","cash_out"]),
    amount:z.string().regex(/^\d{1,10}(\.\d{1,2})?$/),
    reason,
    base_revision:z.number().int().nonnegative()
  }))
  .handler(async({data,context})=>
    (await import("./budget.server.js")).submitCashBudget(
      context.store,context.user,data
    ));
