import { createFileRoute } from "@tanstack/react-router";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { openDatabase } from "../lib/database.server.js";
import { requestUser, SESSION_COOKIE } from "../lib/session.server.js";
import { permits } from "../lib/permissions.js";
import { purchaseGridFields } from "../lib/purchase-grid.js";
import { purchaseCsvStream, reservePurchaseExport, validatePurchaseColumns } from "../lib/purchase-csv.server.js";

const input = z.object({
  entity:z.enum(Object.keys(purchaseGridFields)), search:z.string().max(200),filterKey:z.string().max(40),
  filterValue:z.string().max(200),sortKey:z.string().max(40),descending:z.boolean(),
  columns:z.array(z.object({key:z.string().max(40),label:z.string().max(100)})).min(1).max(20),
});
const headers = { "cache-control":"no-store", "x-content-type-options":"nosniff" };

async function readPayload(request) {
  const reader=request.body?.getReader();
  if (!reader) throw new Error("CSV isteği eksik.");
  const decoder=new TextDecoder();
  let body="",bytes=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      if (bytes>12000) throw new Error("CSV isteği çok büyük.");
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
      if (!user || !permits(user,"purchase:read")) {
        db.close();
        return new Response("Erişim yetkisi gerekli.",{status:user?403:401,headers});
      }
      const {columns,...criteria}=input.parse(await readPayload(request));
      validatePurchaseColumns(criteria.entity,columns);
      const fields=purchaseGridFields[criteria.entity];
      if ([criteria.filterKey,criteria.sortKey].some(key=>key&&!Object.hasOwn(fields,key))) throw new Error("Sütun geçersiz.");
      release=reservePurchaseExport(user.company_id);
      if (!release) {
        db.close();
        return new Response("Devam eden dışa aktarım tamamlandıktan sonra tekrar deneyin.",{
          status:429,headers:{...headers,"retry-after":"5"},
        });
      }
      const connection=db;
      const stream=purchaseCsvStream(connection,user.company_id,criteria,columns,()=>{try {connection.close();} finally {release();}});
      db=null;
      return new Response(stream,{headers:{...headers,"content-type":"text/csv; charset=utf-8",
        "content-disposition":`attachment; filename="efe-${criteria.entity}.csv"`}});
    } catch {
      try {db?.close();} finally {release?.();}
      return new Response("CSV isteği işlenemedi.",{status:400,headers});
    }
  }}},
});
