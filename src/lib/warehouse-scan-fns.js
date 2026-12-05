import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {permissionRead,permissionWrite} from './auth-middleware.js';
import {warehouseScan,barcodeTransfer,barcodeDestinations} from './warehouse-scan.server.js';
export const scanWarehouseBarcode=createServerFn({method:'GET'}).middleware([permissionRead('warehouse:read')]).validator(z.object({barcode:z.string().trim().min(1).max(64)})).handler(({data,context:{store}})=>warehouseScan(store,data));

export const getBarcodeDestinations=createServerFn({method:'GET'}).middleware([permissionRead('warehouse:write')]).handler(({context:{store}})=>barcodeDestinations(store));
export const postBarcodeTransfer=createServerFn({method:'POST'}).middleware([permissionWrite('warehouse:write')]).validator(z.object({barcode:z.string().trim().min(1).max(64),product_id:z.uuid(),expected_unit:z.string().min(1).max(100),expected_factor:z.number().positive(),from_id:z.uuid(),to_id:z.uuid(),from_location_id:z.uuid().optional(),to_location_id:z.uuid().optional(),lot_no:z.string().min(1).max(60),expiry_date:z.iso.date().optional(),qty:z.number().positive().max(1e6),reference:z.string().trim().min(1).max(80)})).handler(({data,context:{store,user}})=>barcodeTransfer(store,user,data));
