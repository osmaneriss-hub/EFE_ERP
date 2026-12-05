import {completeProductionBatch,reviewWorkQuality,reportBatchRework} from "./operations.server.js";
import { addWarehouseLocation } from "./location.server.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead, permissionWrite } from "./auth-middleware.js";
import { permits } from "./permissions.js";
import { createBom, materialPlan, datedMaterialPlan, previewBomNeeds, planWork, warehouseTransfer, workAction } from "./operations.server.js";

const qty=z.number().min(0.001).max(1e6);
const id=z.uuid();
export const transferLot = createServerFn({method:"POST"}).middleware([permissionWrite("warehouse:write")])
  .validator(z.object({product_id:id,from_id:id,to_id:id,from_location_id:id.optional(),to_location_id:id.optional(),lot_no:z.string().min(1).max(60),expiry_date:z.iso.date().optional(),qty,reference:z.string().trim().min(1).max(80),release_reason:z.string().trim().min(5).max(240).optional()}))
  .handler(({data,context})=>warehouseTransfer(context.store,data));

export const transferHistory = createServerFn({method:"GET"}).middleware([permissionRead("warehouse:read")])
  .handler(({context})=>context.store.entities.WarehouseTransfer.list("-created_date",100));

export const saveBom = createServerFn({method:"POST"}).middleware([permissionWrite("production:plan")])
  .validator(z.object({product_id:id,revision:z.string().trim().min(1).max(24),output_qty:qty,lines:z.array(z.object({product_id:id,qty,component_bom_id:id.optional()})).min(1).max(100)}))
  .handler(({data,context})=>createBom(context.store,data));

export const productionResources = createServerFn({method:"GET"}).middleware([permissionRead("production:plan")])
  .handler(async ({context:{db,store,user}})=>({
    boms:await store.entities.BillOfMaterials.list("-created_date",150),
    operators:db.prepare("SELECT u.id,u.full_name FROM users u JOIN user_roles r ON r.user_id=u.id WHERE u.company_id=? AND r.role='operator' ORDER BY u.full_name").all(user.company_id),
  }));

export const releaseWork = createServerFn({method:"POST"}).middleware([permissionWrite("production:plan")])
  .validator(z.object({bom_id:id,warehouse_id:id,operator_id:id,qty,due_date:z.iso.date(),quality_required:z.boolean().optional()}))
  .handler(({data,context:{db,store,user}})=>{
    if (!db.prepare("SELECT 1 FROM users u JOIN user_roles r ON r.user_id=u.id WHERE u.id=? AND u.company_id=? AND r.role='operator'").get(data.operator_id,user.company_id)) {
      throw new Error("Bu şirkete atanmış operatörü seçin.");
    }
    return planWork(store,data,user);
  });

export const productionJobs = createServerFn({method:"GET"}).middleware([permissionRead(["production:read","production:own"])])
  .handler(async ({context:{store,user}})=>{
    if (permits(user,"production:read")) return store.entities.WorkOrder.list("-created_date");
    const rows=await store.entities.WorkOrder.filter({operator_id:user.id});
    return rows.map(({id,doc_no,product_name,warehouse_name,qty,due_date,status,quality_required,quality_review,quality_submission,material_wip,accepted_qty,rejected_qty,remaining_qty})=>({id,doc_no,product_name,warehouse_name,qty,due_date,status,quality_required,quality_review,rework:quality_submission?.rework_request?{id:quality_submission.id,amount:quality_submission.rejected_qty,instruction:quality_submission.rework_request.instruction}:null,staged_material:Boolean(material_wip),accepted_qty,rejected_qty,remaining_qty}));
  });

export const changeWork = createServerFn({method:"POST"}).middleware([permissionWrite("production:work")])
  .validator(z.object({id,action:z.enum(["start","pause","complete"]),accepted_qty:z.number().min(0).max(1e6).optional(),
    rejected_qty:z.number().min(0).max(1e6).optional(),quality_note:z.string().trim().max(200).optional(),
    serials:z.array(z.string().trim().min(1).max(55)).max(500).optional()}))
  .handler(async ({data,context})=>({status:(await workAction(context.store,data,context.user)).status}));

export const postProductionBatch = createServerFn({method:"POST"}).middleware([permissionWrite("production:work")])
  .validator(z.object({id,qty:z.number().min(0).max(1e6),rejected_qty:z.number().min(0).max(1e6).optional(),quality_note:z.string().trim().max(200).optional(),expected_completed:z.number().min(0).max(1e6),
    serials:z.array(z.string().trim().min(1).max(55)).max(500).optional()}))
  .handler(async({data,context})=>({status:(await completeProductionBatch(context.store,context.user,data)).status}));

export const recordBatchRework=createServerFn({method:"POST"}).middleware([permissionWrite("production:work")])
  .validator(z.object({id,submission_id:id,recovered_qty:z.number().min(0).max(1e6),reason:z.string().trim().min(2).max(200),
    serials:z.array(z.string().trim().min(1).max(55)).max(500).optional()}))
  .handler(async({data,context})=>({status:(await reportBatchRework(context.store,context.user,data)).status}));

export const reviewQuality=createServerFn({method:"POST"}).middleware([permissionWrite("production:quality")])
  .validator(z.object({id,decision:z.enum(["approve","return","rework"]),expected_submission_id:id.optional(),loss_type:z.enum(["normal","abnormal"]).optional(),
    expense_code:z.string().regex(/^\d+(?:\.\d+)*$/).max(40).optional(),reason:z.string().trim().min(2).max(200).optional()}))
  .handler(async({data,context})=>({status:(await reviewWorkQuality(context.store,data,context.user)).status}));

export const getMaterialPlan = createServerFn({method:"GET"}).middleware([permissionRead("production:plan")])
  .handler(({context})=>materialPlan(context.store));

export const saveLocation=createServerFn({method:"POST"}).middleware([permissionWrite("warehouse:write")])
 .validator(z.object({warehouse_id:id,code:z.string().trim().min(1).max(32),name:z.string().trim().min(1).max(100)}))
 .handler(({data,context:{store}})=>addWarehouseLocation(store,data));

export const previewRequirements=createServerFn({method:"GET"}).middleware([permissionRead("production:plan")])
  .validator(z.object({bom_id:id,warehouse_id:id,qty,mode:z.enum(["gross","net"]).default("gross")})).handler(({data,context:{store}})=>previewBomNeeds(store,data));

export const getDatedMaterialPlan=createServerFn({method:"GET"}).middleware([permissionRead("production:plan")])
  .validator(z.object({to:z.iso.date()})).handler(({data,context:{store}})=>datedMaterialPlan(store,data));

const repackLine=z.object({lot:z.string().trim().min(1).max(60),qty:z.number().min(.001).max(1e7)});
export const recordLotRepack=createServerFn({method:"POST"}).middleware([permissionWrite("warehouse:write")])
  .validator(z.object({product_id:id,warehouse_id:id,location_id:id.optional(),sources:z.array(repackLine).min(1).max(50),
    targets:z.array(repackLine).min(1).max(50),reason:z.string().trim().min(5).max(240)}))
  .handler(async({data,context})=>(await import("./lot-repack.server.js")).repackLots(context.store,context.user,data));
export const lotRepackHistory=createServerFn({method:"GET"}).middleware([permissionRead("warehouse:read")])
  .handler(({context})=>context.store.entities.LotRepack.list("-created_date"));

export const recordSerialRegroup=createServerFn({method:"POST"}).middleware([permissionWrite("warehouse:write")])
  .validator(z.object({product_id:id,warehouse_id:id,target:z.string().trim().min(1).max(60),
    serials:z.array(z.string().trim().min(1).max(55)).min(1).max(500),reason:z.string().trim().min(5).max(240)}))
  .handler(async({data,context})=>(await import("./lot-repack.server.js")).regroupSerials(context.store,context.user,data));
