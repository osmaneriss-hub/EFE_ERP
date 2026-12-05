import { fmt,scaled } from "./money.server.js";
import { costTotal } from "./stock.server.js";

export async function salesAnalysis(sr,{from,to,dimension}) {
  const [sales,returns]=await Promise.all([
    sr.entities.SalesInvoice.filter({status:"posted"}),
    sr.entities.SalesReturn.filter({status:{$in:["posted","reversed"]}}),
  ]);
  const dimensions={category:["Product","category_id"],brand:["Product","brand_id"],representative:["Party","representative_id"],region:["Party","region_id"],party_group:["Party","party_group_id"]};
  const grouping=dimensions[dimension];
  const masters=grouping?new Map((await sr.entities[grouping[0]].filter()).map(r=>[r.id,r])):null;
  const definitions=grouping?new Map((await sr.entities.CatalogDefinition.filter()).map(r=>[r.id,r.name])):null;
  const result=new Map();
  for(const [docs,sign,dateField] of [[sales,1n,"invoice_date"],[returns,-1n,"return_date"],[returns,1n,"reversal_date"]]){
    for(const doc of docs){
      const date=doc[dateField];
      if(!date || date<from || date>to) continue;
      for(const line of doc.lines??[]){
        const groupId=grouping?masters.get(grouping[0]==="Product"?line.product_id:doc.party_id)?.[grouping[1]]:null;
        const [key,name]=grouping?[groupId||"unassigned",definitions.get(groupId)||"Tanımsız"]:dimension==="product"?[line.product_id??(doc.project_id?"project:"+doc.project_id:line.product_name),line.product_name]:
          dimension==="customer"?[doc.party_id,doc.party_name]:dimension==="day"?[date,date]:[date.slice(0,7),date.slice(0,7)];
        const row=result.get(key)??{key,name,net:0n,vat:0n,cost:0n};
        row.net+=sign*scaled(line.line_net,2);
        row.vat+=sign*scaled(line.line_vat,2);
        row.cost+=sign*(line.line_cost_total==null ? costTotal(scaled(line.qty,3),scaled(line.unit_cost,6)) : scaled(line.line_cost_total,2));
        result.set(key,row);
      }
    }
  }
  return [...result.values()].map(({key,name,net,vat,cost})=>({key,name,net:fmt(net),vat:fmt(vat),cost:fmt(cost),margin:fmt(net-cost)}))
    .sort((a,b)=>["month","day"].includes(dimension)?a.key.localeCompare(b.key):b.net-a.net || a.name.localeCompare(b.name,"tr"));
}
