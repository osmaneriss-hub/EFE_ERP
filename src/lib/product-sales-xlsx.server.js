import {deflateRawSync} from "node:zlib";
import {masterExportBatches} from "./master-grid.server.js";
import {masterGridFields,masterGridScope} from "./master-grid.js";

const MAX_ROWS=50000;
const groupDimensions={
 detail:["party_name","representative_name","product_name"],
 product:["product_name"],
 customer:["party_name"],
 representative:["representative_name"],
 customer_product:["party_name","product_name"],
 representative_product:["representative_name","product_name"],
 customer_representative:["party_name","representative_name"],
};
const dimensionLabels={period_key:"Dönem",party_name:"Cari",representative_name:"Temsilci",product_name:"Ürün"};
const additive=["sales_qty","sales_return_qty","sales_return_reversal_qty","sales_cancel_qty","net_sales_qty","sales_net","sales_return_net","sales_return_reversal_net","sales_cancel_net","net_sales_net","sales_cost","sales_return_cost","sales_return_reversal_cost","sales_cancel_cost","net_sales_cost","gross_profit","sales_invoice_lines","sales_return_lines","sales_return_reversal_lines","sales_cancel_lines","missing_cost_count","missing_amount_count","missing_qty_count","missing_event_date_count","missing_source_count"];
const strictTotals=new Set(["sales_qty","sales_return_qty","sales_return_reversal_qty","sales_cancel_qty","net_sales_qty","sales_net","sales_return_net","sales_return_reversal_net","sales_cancel_net","net_sales_net","sales_cost","sales_return_cost","sales_return_reversal_cost","sales_cancel_cost","net_sales_cost","gross_profit"]);
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
const crc32=buffer=>{let c=0xffffffff;for(const byte of buffer)c=crcTable[(c^byte)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
const xml=value=>String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
function zip(files){
 const local=[],central=[];let offset=0;
 const dosDate=0x0021,dosTime=0;
 for(const [filename,source] of files){
  const name=Buffer.from(filename,"utf8"),data=Buffer.isBuffer(source)?source:Buffer.from(source,"utf8"),compressed=deflateRawSync(data),crc=crc32(data);
  const header=Buffer.alloc(30);header.writeUInt32LE(0x04034b50,0);header.writeUInt16LE(20,4);header.writeUInt16LE(0x0800,6);header.writeUInt16LE(8,8);header.writeUInt16LE(dosTime,10);header.writeUInt16LE(dosDate,12);header.writeUInt32LE(crc,14);header.writeUInt32LE(compressed.length,18);header.writeUInt32LE(data.length,22);header.writeUInt16LE(name.length,26);header.writeUInt16LE(0,28);
  local.push(header,name,compressed);
  const directory=Buffer.alloc(46);directory.writeUInt32LE(0x02014b50,0);directory.writeUInt16LE(20,4);directory.writeUInt16LE(20,6);directory.writeUInt16LE(0x0800,8);directory.writeUInt16LE(8,10);directory.writeUInt16LE(dosTime,12);directory.writeUInt16LE(dosDate,14);directory.writeUInt32LE(crc,16);directory.writeUInt32LE(compressed.length,20);directory.writeUInt32LE(data.length,24);directory.writeUInt16LE(name.length,28);directory.writeUInt16LE(0,30);directory.writeUInt16LE(0,32);directory.writeUInt16LE(0,34);directory.writeUInt16LE(0,36);directory.writeUInt32LE(0,38);directory.writeUInt32LE(offset,42);
  central.push(directory,name);offset+=header.length+name.length+compressed.length;
 }
 const centralBytes=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(0,4);end.writeUInt16LE(0,6);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(centralBytes.length,12);end.writeUInt32LE(offset,16);end.writeUInt16LE(0,20);
 return Buffer.concat([...local,centralBytes,end]);
}
function columnName(index){let n=index+1,out="";while(n){const r=(n-1)%26;out=String.fromCharCode(65+r)+out;n=Math.floor((n-1)/26);}return out;}
function numeric(value){if(value===null||value===undefined||value==="")return null;const n=typeof value==="number"?value:Number(value);return Number.isFinite(n)?n:null;}
function aggregate(rows){
 const result={};
 for(const key of additive){
  const values=rows.map(row=>row[key]);
  if(strictTotals.has(key)&&values.some(value=>value===null||value===undefined||value==="")){result[key]=null;continue;}
  result[key]=values.reduce((sum,value)=>sum+(numeric(value)??0),0);
 }
 const net=result.net_sales_net,profit=result.gross_profit;
 result.margin_pct=net!==null&&net!==0&&profit!==null?Math.round(profit/net*10000)/100:null;
 result.data_status=rows.some(row=>row.data_status!=="Kayıtlı")?"Eksik veri":"Kayıtlı";
 if(rows.length){result.period_from=rows[0].period_from;result.period_to=rows[0].period_to;}
 return result;
}
function sortedChildren(node){
 return [...node.children.values()].sort((a,b)=>{
  if(a.field==="period_key"&&a.label==="__undated__")return 1;
  if(b.field==="period_key"&&b.label==="__undated__")return -1;
  return a.label.localeCompare(b.label,"tr",{numeric:true,sensitivity:"base"});
 });
}
function groupedRows(rows,grouping,columns){
 const dimensions=groupDimensions[grouping]??groupDimensions.detail;
 const root={children:new Map(),rows:[]};
 for(const row of rows){
  root.rows.push(row);let node=root;
  for(const field of ["period_key",...dimensions]){
   const value=String(row[field]??"(boş)");
   let child=node.children.get(value);
   if(!child){child={field,label:value,children:new Map(),rows:[],leafRows:[]};node.children.set(value,child);}
   child.rows.push(row);node=child;
  }
  node.leafRows.push(row);
 }
 const result=[];
 function render(node,depth){
  for(const child of sortedChildren(node)){
   const label=child.field==="period_key"?(child.label==="__undated__"?"Tarihi belirsiz":child.label):(dimensionLabels[child.field]??child.field)+": "+child.label;
   result.push({kind:child.field==="period_key"?"DÖNEM":"GRUP",label,values:{[child.field]:child.label},outline:Math.min(depth,7)});
   if(child.children.size){render(child,depth+1);result.push({kind:"ALT TOPLAM",label,values:aggregate(child.rows),outline:Math.min(depth,7)});}
   else for(const row of child.leafRows)result.push({kind:"DETAY",label:"",values:row,outline:Math.min(depth+1,7)});
  }
 }
 render(root,0);
 const groupKeys=["period_key",...dimensions];
 const map=new Map(columns.map(column=>[column.key,column]));
 const keys=[...new Set([...groupKeys,...columns.map(column=>column.key)])];
 return {columns:[{key:"row_type",label:"Satır türü",type:"text"},{key:"group_label",label:"Grup açıklaması",type:"text"},...keys.map(key=>map.get(key)??{key,label:dimensionLabels[key]??key,type:masterGridFields.ProductSalesPeriodReport[key]??"text"})],
  rows:result.map(row=>({kind:row.kind,label:row.label,values:row.values,outline:row.outline}))};
}
function worksheet(columns,rows,{autoFilter=false}={}){
 const last=columnName(columns.length-1),total=rows.length+1;
 const widths=columns.map((column,index)=>{const key=column.key;const width=key==="group_label"?42:key==="row_type"?14:key==="period_key"?16:/name|unvan|description/i.test(key)?26:column.type==="number"?16:20;return '<col min="'+(index+1)+'" max="'+(index+1)+'" width="'+width+'" customWidth="1"/>';}).join("");
 const makeCell=(ref,value,type,style)=>{
  if(value===null||value===undefined||value==="")return '<c r="'+ref+'" s="'+style+'"/>';
  if(type==="number"){const n=numeric(value);if(n!==null)return '<c r="'+ref+'" s="'+style+'"><v>'+n+'</v></c>';}
  return '<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
 };
 const header=columns.map((column,index)=>makeCell(columnName(index)+"1",column.label,"text",1)).join("");
 const body=rows.map((row,index)=>{
  const number=index+2,style=row.kind==="GRUP"||row.kind==="DÖNEM"?2:row.kind==="ALT TOPLAM"?3:0;
  const cells=columns.map((column,col)=>{
   let value;
   if(column.key==="row_type")value=row.kind??"";
   else if(column.key==="group_label")value=row.label??"";
   else value=row.values?.[column.key];
   return makeCell(columnName(col)+number,value,column.type??"text",style);
  }).join("");
  const outline=row.outline? ' outlineLevel="'+row.outline+'"':"";
  return '<row r="'+number+'"'+outline+'>'+cells+'</row>';
 }).join("");
 const filter=autoFilter?'<autoFilter ref="A1:'+last+total+'"/>':"";
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:'+last+total+'"/>'+
  '<sheetViews><sheetView workbookViewId="0" showGridLines="1"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
  '<sheetFormatPr defaultRowHeight="15" outlineLevelRow="7"/><cols>'+widths+'</cols><sheetData><row r="1">'+header+'</row>'+body+'</sheetData>'+filter+'</worksheet>';
}
const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
 '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
 '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'+
 '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD9EAF7"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE2F0D9"/><bgColor indexed="64"/></patternFill></fill></fills>'+
 '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'+
 '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
 '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>'+
 '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function workbookFiles(detailColumns,detailRows,groupColumns,groupData){
 const grouped=Boolean(groupColumns&&groupData);
 const types='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
  '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
  '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'+
  (grouped?'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>':'')+
  '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
 const rootRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
 const book='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Detay" sheetId="1" r:id="rId1"/>'+
  (grouped?'<sheet name="Gruplu" sheetId="2" r:id="rId2"/>':'')+'</sheets><calcPr calcId="191029"/></workbook>';
 const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'+
  (grouped?'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>':'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>')+'</Relationships>';
 return [
  ["[Content_Types].xml",types],["_rels/.rels",rootRels],["xl/workbook.xml",book],["xl/_rels/workbook.xml.rels",rels],["xl/styles.xml",styles],
  ["xl/worksheets/sheet1.xml",worksheet(detailColumns,detailRows,{autoFilter:true})],
  ...(grouped?[["xl/worksheets/sheet2.xml",worksheet(groupColumns,groupData)]]:[])
 ];
}
function productSalesRows(db,user,criteria,columns,label){
 if(criteria.entity!=="ProductSalesPeriodReport")throw Error(label+" yalnız günlük/aylık satış raporunda kullanılabilir.");
 const {fields}=masterGridScope(user,criteria.entity);
 if(!Array.isArray(columns)||!columns.length||new Set(columns.map(c=>c.key)).size!==columns.length||columns.some(c=>!Object.hasOwn(fields,c.key)))throw Error("Excel sütunları geçersiz.");
 const next=masterExportBatches(db,user,criteria),rows=[];
 for(;;){const batch=next(2048);if(!batch.length)break;rows.push(...batch);if(rows.length>MAX_ROWS)throw Error(label+" en fazla 50.000 satır oluşturabilir; daha büyük sonuçlarda CSV aktarımını kullanın.");}
 const detailColumns=columns.map(column=>({key:column.key,label:column.label,type:fields[column.key]}));
 const detailRows=rows.map(row=>({kind:"DETAY",values:row}));
 return {rows,detailColumns,detailRows};
}
export function productSalesDetailWorkbook(db,user,criteria,columns){
 const {detailColumns,detailRows}=productSalesRows(db,user,criteria,columns,"Excel");
 return zip(workbookFiles(detailColumns,detailRows));
}
export function productSalesGroupedWorkbook(db,user,criteria,columns){
 const {rows,detailColumns,detailRows}=productSalesRows(db,user,criteria,columns,"Excel (Gruplu)");
 const grouped=groupedRows(rows,criteria.report_group??"detail",detailColumns);
 return zip(workbookFiles(detailColumns,detailRows,grouped.columns,grouped.rows));
}
