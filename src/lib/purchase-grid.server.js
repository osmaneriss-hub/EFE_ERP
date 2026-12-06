import {orgKinds} from "./organization-model.js";
import {validateGroupFilters} from "./catalog-groups.js";
import {booleanGridText} from "./shared-record-grid.js";
import { purchaseGridFields } from "./purchase-grid.js";
import { STATUS_LABEL, METHOD_LABEL } from "./format.js";
import { salesGridScope } from "./sales-grid.js";
import { permits } from "./permissions.js";

function normalize(value) {
  if (typeof value !== "string") return String(value ?? "");
  return /[I\u0080-\uFFFF]/.test(value)
    ? value.normalize("NFC").toLocaleLowerCase("tr-TR") : value.toLowerCase();
}

export const purchaseGridEntityScope = "entity IN ('PurchaseOrder','PurchaseInvoice','PurchaseReturn')";

function purchaseQuery(db,company,criteria) {
  if(!Object.hasOwn(purchaseGridFields,criteria.entity)) throw new Error("Bu kayıt görünümü desteklenmiyor.");
  return recordQuery(db,company,criteria,purchaseGridFields[criteria.entity],purchaseGridEntityScope);
}

function recordQuery(db,company,criteria,fields,restriction,bindings=[]) {
  const { entity, search, filterKey, filterValue, sortKey, descending } = criteria;
  for (const key of [filterKey, sortKey]) {
    if (key && !Object.hasOwn(fields, key)) throw new Error("Bu sütun filtreleme veya sıralama için kullanılamaz.");
  }

  db.function("efe_grid_text", { deterministic: true }, normalize);
  db.function("efe_grid_status", { deterministic: true }, value => Object.hasOwn(STATUS_LABEL, value) ? STATUS_LABEL[value] : String(value ?? ""));
  const json = key => `json_extract(data, '$.${key}')`;
  db.function("efe_grid_method", { deterministic:true }, value=>Object.hasOwn(METHOD_LABEL,value)?METHOD_LABEL[value]:String(value??""));
  db.function("efe_grid_boolean", {deterministic:true}, booleanGridText);
  const texts = key => fields[key]==="boolean"?[json(key),`efe_grid_boolean(${json(key)})`]: key === "status" ? [json(key), `efe_grid_status(${json(key)})`] : key==="method" ? [json(key),`efe_grid_method(${json(key)})`] : [json(key)];
  const includes = column => `instr(efe_grid_text(${column}), ?) > 0`;
  const where = ["company_id = ?", "entity = ?", restriction];
  const params = [company, entity,...bindings];
  if(criteria.organization_kind){if(entity!=="OrganizationUnit"||!Object.hasOwn(orgKinds,criteria.organization_kind))throw Error("Organizasyon kapsamı geçersiz.");where.push(json("kind")+"=?");params.push(criteria.organization_kind);}
  const term = normalize(search.trim());
  if (term) {
    const columns = Object.keys(fields).flatMap(texts);
    where.push(`(${columns.map(includes).join(" OR ")})`);
    params.push(...columns.map(() => term));
  }
  const filter = normalize(filterValue.trim());
  if (filterKey && filter) {
    const columns = texts(filterKey);
    where.push(`(${columns.map(column => `efe_grid_text(${column}) = ?`).join(" OR ")})`);
    params.push(...columns.map(() => filter));
  }

  for(const {field,operator,value} of validateGroupFilters(entity,criteria.filters??[],fields,{allowEmpty:true})){
    if(operator==="gte"||operator==="lte"){
      const column=json(field);
      where.push(`(typeof(${column}) IN ('integer','real') AND ${column}${operator==="gte"?">=":"<="}?)`);
      params.push(Number(value));
    }else{
      const columns=texts(field);
      where.push("("+columns.map(c=>operator==="contains"?includes(c):`efe_grid_text(${c}) = ?`).join(" OR ")+")");
      params.push(...columns.map(()=>normalize(value)));
    }
  }
  const scope = where.join(" AND ");
  const value = sortKey && json(sortKey);
  const direction = descending ? "DESC" : "ASC";
  const order = !sortKey ? "created_date DESC, id ASC"
    : `${value} IS NULL ASC, ${["number","boolean"].includes(fields[sortKey]) ? `CAST(${value} AS REAL)` : `efe_grid_text(${value})`} ${direction}, id ASC`;
  const select = `
    SELECT id, data, created_date, updated_date FROM records WHERE ${scope}
    ORDER BY ${order}
  `;
  return { select, scope, params, fields };
}

export function purchaseExportBatches(db, company, criteria) {
  return exportBatches(db,purchaseQuery(db,company,criteria));
}

function exportBatches(db,{select,params,fields}) {
  const statement=db.prepare(`${select} LIMIT ? OFFSET ?`);
  let offset=0;
  return count=>{
    const rows=statement.all(...params,count,offset);
    offset+=rows.length;
    return rows.map(({data})=>{
      const record=JSON.parse(data);
      return Object.fromEntries(Object.keys(fields).map(key=>[key,record[key]??null]));
    });
  };
}

export function readPurchaseGrid(db, company, criteria) {
  const { offset, limit, exportAll } = criteria;
  if (exportAll) {
    const next=purchaseExportBatches(db,company,criteria);
    const rows=[];
    for (let batch=next(2048);batch.length;batch=next(2048)) rows.push(...batch);
    return { rows, total: rows.length, offset: 0 };
  }
  return recordPage(db,purchaseQuery(db,company,criteria),offset,limit);
}

export function readOpportunityGrid(db,user,criteria) {
  const manager=["admin","sales_manager"].includes(user.role);
  const fields={name:"text",party_name:"text",estimated_amount:"number",due_date:"text",status:"text",quote_no:"text",order_no:"text"};
  const query=recordQuery(db,user.company_id,{...criteria,entity:"Opportunity"},fields,
    manager?"1=1":"json_extract(data,'$.owner_id')=?",manager?[]:[user.id]);
  return recordPage(db,query,criteria.offset,criteria.limit);
}

function recordPage(db,{select,scope,params},offset,limit) {
  const total = db.prepare(`SELECT count(*) AS total FROM records WHERE ${scope}`).get(...params).total;
  const start = Math.min(offset, Math.max(0, Math.ceil(total / limit) - 1) * limit);
  const rows = db.prepare(`${select} LIMIT ? OFFSET ?`).all(...params, limit, start)
    .map(({ data, ...metadata }) => ({ ...JSON.parse(data), ...metadata }));
  return { rows, total, offset: start };
}

export function readCashMovementGrid(db,company,criteria) {
  const fields={doc_no:"text",account_name:"text",movement_date:"text",direction:"text",amount:"number",description:"text"};
  const query=recordQuery(db,company,{...criteria,entity:"CashMovement"},fields,"1=1");
  return recordPage(db,query,criteria.offset,criteria.limit);
}

export function readMarketplaceGrid(db,company,criteria) {
  const fields={channel:"text",external_ref:"text",order_no:"text",status:"text"};
  const query=recordQuery(db,company,{...criteria,entity:"MarketplaceOrder"},fields,"1=1");
  return recordPage(db,query,criteria.offset,criteria.limit);
}

function salesQuery(db,user,criteria) {
  const scope=salesGridScope(user,criteria.entity);
  return {scope,query:recordQuery(db,user.company_id,criteria,scope.fields,scope.own?"json_extract(data,'$.created_by_user_id')=?":"1=1",scope.own?[user.id]:[])};
}
export function salesExportBatches(db,user,criteria) {
  return exportBatches(db,salesQuery(db,user,criteria).query);
}
export function readSalesGrid(db,user,criteria) {
  const {scope,query}=salesQuery(db,user,criteria);
  const page=recordPage(db,query,criteria.offset,criteria.limit);
  if(scope.masked)page.rows=page.rows.map(row=>Object.fromEntries(["id",...Object.keys(scope.fields),"delivery_address_snapshot"].filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]])));
  else if(criteria.entity==="SalesInvoice"&&!permits(user,"edoc:read","ledger:read","cash:write")){
    page.rows=page.rows.map(({billing_party:_private,...row})=>row);
  }
  return page;
}
