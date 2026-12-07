import { createFileRoute } from "@tanstack/react-router";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { openDatabase } from "../lib/database.server.js";
import { requestUser, SESSION_COOKIE } from "../lib/session.server.js";
import { permits, recordPermissions } from "../lib/permissions.js";
import {productTypes} from "../lib/product-types.js";
import {productReportFiltersSchema} from "../lib/product-report-filters.js";
import {productSalesDetailWorkbook,productSalesGroupedWorkbook} from "../lib/product-sales-xlsx.server.js";
import {masterGridFields,masterGridScope} from "../lib/master-grid.js";
import { purchaseGridFields } from "../lib/purchase-grid.js";
import { salesGridFields, salesGridScope } from "../lib/sales-grid.js";
import { purchaseCsvStream, salesCsvStream, masterCsvStream, reservePurchaseExport, validatePurchaseColumns } from "../lib/purchase-csv.server.js";

const input = z.object({
  entity:z.enum([...Object.keys(purchaseGridFields),...Object.keys(salesGridFields),...Object.keys(masterGridFields)]), search:z.string().max(200),filterKey:z.string().max(40),
  report_from:z.iso.date().optional(),report_to:z.iso.date().optional(),report_granularity:z.enum(["day","month"]).optional(),report_group:z.enum(["detail","product","customer","representative","customer_product","representative_product","customer_representative"]).optional(),report_filters:productReportFiltersSchema.optional(),organization_kind:z.string().max(40).optional(),definition_kind:z.string().max(40).optional(),product_definition_id:z.uuid().optional(),product_type_scope:z.enum(productTypes).optional(),filterValue:z.string().max(200),sortKey:z.string().max(40),descending:z.boolean(),
  filters:z.array(z.object({field:z.string().max(60),operator:z.enum(["eq","contains","gte","lte"]),value:z.string().trim().min(1).max(150)})).max(5).optional(),
  columns:z.array(z.object({key:z.string().max(40),label:z.string().max(100)})).min(1).max(64),format:z.enum(["csv","xlsx","xlsx_grouped"]).default("csv"),
});
const headers = { "cache-control":"no-store", "x-content-type-options":"nosniff" };

async function readPayload(request) {
  const reader=request.body?.getReader();
  if (!reader) throw new Error("Dışa aktarım isteği eksik.");
  const decoder=new TextDecoder();
  let body="",bytes=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      if (bytes>12000) throw new Error("Dışa aktarım isteği çok büyük.");
      body+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(new URLSearchParams(body+decoder.decode()).get("criteria"));
  } finally {await reader.cancel().catch(()=>{});}
}

export const Route = createFileRoute("/api/purchase-export")({
  server:{handlers:{POST:async({request})=>{
    const origin=request.headers.get("origin");
    const expected=process.env.EFE_ORIGIN??new URL(request.url).origin;
    const site=request.headers.get("sec-fetch-site");
    if (origin!==expected || (site && site!=="same-origin")) return new Response("İstek kaynağı geçersiz.",{status:403,headers});
    let db, release;
    try {
      db=openDatabase();
      db.exec("BEGIN");
      const user=requestUser(db,getCookie(SESSION_COOKIE));
      if (!user) {
        db.close();
        return new Response("Erişim yetkisi gerekli.",{status:user?403:401,headers});
      }
      const {columns,format,...criteria}=input.parse(await readPayload(request));
      // Only the expanded product summary needs more than the historical 32-column cap.
      if(criteria.report_granularity!==undefined&&criteria.entity!=="ProductSalesPeriodReport")throw Error("Satış raporu periyodu geçersiz.");
      if(criteria.report_group!==undefined&&criteria.entity!=="ProductSalesPeriodReport")throw Error("Satış raporu gruplaması geçersiz.");
      if(criteria.report_filters!==undefined&&criteria.entity!=="ProductSalesPeriodReport")throw Error("Satış raporu filtre kapsamı geçersiz.");
      if(columns.length>32&&!["ProductInvoiceSummaryReport","ProductSalesPeriodReport"].includes(criteria.entity))throw Error("CSV sütun sayısı geçersiz.");
      if((criteria.report_from!==undefined||criteria.report_to!==undefined)&&!["ProductMovementReport","ProductPeriodReport","ProductInvoiceSummaryReport","ProductInvoiceLineReport","ProductPartyPerformanceReport","ProductRepresentativePerformanceReport","ProductSalesPeriodReport"].includes(criteria.entity))throw Error("Rapor tarih kapsamı geçersiz.");
      if(criteria.organization_kind&&criteria.entity!=="OrganizationUnit")throw Error("Organizasyon kapsamı geçersiz.");
      if(criteria.product_type_scope!==undefined&&criteria.entity!=="Product")throw Error("Ürün tipi kapsamı geçersiz.");
      if((criteria.definition_kind&&criteria.entity!=="CatalogDefinition")||(criteria.product_definition_id&&criteria.entity!=="Product"))throw Error("Ürün tanım kapsamı geçersiz.");
      const purchase=Object.hasOwn(purchaseGridFields,criteria.entity);
      const master=Object.hasOwn(masterGridFields,criteria.entity);
      if ((purchase&&!permits(user,"purchase:read"))||(!purchase&&!permits(user,...[recordPermissions[criteria.entity]].flat()))) {
        db.close();db=null;
        return new Response("Erişim yetkisi gerekli.",{status:403,headers});
      }
      if(purchase)validatePurchaseColumns(criteria.entity,columns);
      const fields=purchase?purchaseGridFields[criteria.entity]:master?masterGridScope(user,criteria.entity).fields:salesGridScope(user,criteria.entity).fields;
      if(!purchase&&(new Set(columns.map(c=>c.key)).size!==columns.length||columns.some(c=>!Object.hasOwn(fields,c.key))))throw new Error("CSV sütunları geçersiz.");
      if ([criteria.filterKey,criteria.sortKey].some(key=>key&&!Object.hasOwn(fields,key))) throw new Error("Sütun geçersiz.");
      if(format==="xlsx"||format==="xlsx_grouped"){
        if(criteria.entity!=="ProductSalesPeriodReport")throw new Error("Excel yalnız günlük/aylık satış raporunda kullanılabilir.");
        release=reservePurchaseExport(user.company_id);
        if(!release){db.close();db=null;return new Response("Devam eden dışa aktarım tamamlandıktan sonra tekrar deneyin.",{status:429,headers:{...headers,"retry-after":"5"}});}
        const grouped=format==="xlsx_grouped";
        const workbook=(grouped?productSalesGroupedWorkbook:productSalesDetailWorkbook)(db,user,criteria,columns);
        db.close();db=null;release();release=null;
        return new Response(workbook,{headers:{...headers,"content-type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","content-disposition":`attachment; filename="efe-${criteria.entity}${grouped?"-gruplu":""}.xlsx"`}});
      }
      release=reservePurchaseExport(user.company_id);
      if (!release) {
        db.close();
        return new Response("Devam eden dışa aktarım tamamlandıktan sonra tekrar deneyin.",{
          status:429,headers:{...headers,"retry-after":"5"},
        });
      }
      const connection=db;
      const cleanup=()=>{try {connection.close();} finally {release();}};
      const stream=purchase?purchaseCsvStream(connection,user.company_id,criteria,columns,cleanup):master?masterCsvStream(connection,user,criteria,columns,cleanup):salesCsvStream(connection,user,criteria,columns,cleanup);
      db=null;
      return new Response(stream,{headers:{...headers,"content-type":"text/csv; charset=utf-8",
        "content-disposition":`attachment; filename="efe-${criteria.entity}.csv"`}});
    } catch (error) {
      try {db?.close();} finally {release?.();}
      const message=String(error?.message??"");
      return new Response(message.startsWith("Excel")||message.startsWith("Gruplu Excel")?message:"Dışa aktarım isteği işlenemedi.",{status:400,headers});
    }
  }}},
});
