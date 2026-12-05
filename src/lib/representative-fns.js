import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { permissionRead, permissionWrite } from './auth-middleware.js';
import { representativePerformance, saveRepresentativePlan } from './representatives.server.js';
const month=z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
export const getRepresentativePerformance=createServerFn({method:'GET'}).middleware([permissionRead('reports:read')])
  .validator(month).handler(({data,context})=>representativePerformance(context.store,data));
export const putRepresentativePlan=createServerFn({method:'POST'}).middleware([permissionWrite('orders:approve')])
  .validator(z.object({month,representative_id:z.uuid(),target_net:z.number().positive().max(1e9),commission_rate:z.number().min(0).max(100),reference:z.string().trim().min(3).max(200),expected_revision:z.number().int().nonnegative()}))
  .handler(({data,context})=>saveRepresentativePlan(context.store,data));
