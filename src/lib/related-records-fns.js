import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "./auth-middleware.js";
import { relationTargets } from "./related-records.js";
import { relatedRecordPage } from "./related-records.server.js";
export const getRelatedRecords=createServerFn({method:"GET"}).middleware([requireUser])
  .validator(z.object({entity:z.enum(Object.keys(relationTargets)),id:z.uuid(),target:z.enum([...new Set(Object.values(relationTargets).flat())]),offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0),limit:z.number().int().min(1).max(100).default(50)}))
  .handler(({data,context})=>relatedRecordPage(context.db,context.user,data));
