import {normalizeGridView,parseGridViews} from "../src/lib/grid-tools.js";
import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readMasterGrid,masterExportBatches} from "../src/lib/master-grid.server.js";
const admin={company_id:"a",role:"admin"},sales={company_id:"a",role:"sales"};
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT,created_date TEXT,updated_date TEXT,PRIMARY KEY(company_id,entity,id));");
 const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
 const add=(company,entity,id,data)=>insert.run(company,entity,id,JSON.stringify(data),"2026-12-06","2026-12-06");
 return {db,add};
}
test("full master search, joined definitions, stable pages and company isolation",t=>{
 const {db,add}=setup(t);
 add("a","CatalogDefinition","m",{name:"İçecek Üreticisi",kind:"manufacturer",is_active:true});
 add("b","CatalogDefinition","m",{name:"FOREIGN",kind:"manufacturer",is_active:true});
 for(let i=0;i<5205;i++)add("a","Product","p"+String(i).padStart(5,"0"),{code:"P"+i,name:"Ürün "+i,manufacturer_id:"m",is_active:true,selling_price:i,purchase_price:i+1});
 add("b","Product","other",{name:"İçecek Üreticisi",is_active:true});
 const c={entity:"Product",search:"içecek üreticisi",sortKey:"selling_price",descending:true,offset:5000,limit:50};
 const result=readMasterGrid(db,admin,c);
 assert.equal(result.total,5205);assert.equal(result.rows[0].selling_price,204);assert.equal(result.rows[0].manufacturer_name,"İçecek Üreticisi");
 assert.equal(readMasterGrid(db,admin,{...c,filterKey:"manufacturer_name",filterValue:"FOREIGN"}).total,0);
 const next=masterExportBatches(db,admin,c);let count=0;const ids=new Set();
 for(let batch=next(2048);batch.length;batch=next(2048))for(const row of batch){count++;ids.add(row.code);assert.equal(row.manufacturer_name,"İçecek Üreticisi");}
 assert.equal(count,5205);assert.equal(ids.size,count);
});
test("sales scope excludes inactive, cost, hidden classifications and secret data",t=>{
 const {db,add}=setup(t);
 add("a","Product","p",{code:"ACTIVE",name:"Visible",is_active:true,purchase_price:991,manufacturer_id:"m",secret:"SECRET"});
 add("a","Product","q",{code:"INACTIVE",name:"Hidden",is_active:false});
 add("a","CatalogDefinition","m",{name:"PRIVATE"});
 const c={entity:"Product",offset:0,limit:50};
 const r=readMasterGrid(db,sales,c);
 assert.equal(r.total,1);assert.equal(r.rows[0].code,"ACTIVE");assert(!("purchase_price" in r.rows[0]));assert(!("secret" in r.rows[0]));assert(!("manufacturer_name" in r.rows[0]));
 assert.equal(readMasterGrid(db,sales,{...c,search:"991"}).total,0);
 assert.throws(()=>readMasterGrid(db,sales,{...c,sortKey:"purchase_price"}),/yetkisi/);
 assert.throws(()=>readMasterGrid(db,sales,{...c,entity:"CatalogDefinition"}),/yetkisi/);
 assert.throws(()=>readMasterGrid(db,{company_id:"a",role:"dealer"},c),/yetkisi/);
});
test("party filters and admin edit data, definition parents, invalid SQL keys",t=>{
 const {db,add}=setup(t);
 add("a","CatalogDefinition","s",{name:"Zincir",kind:"chain",is_active:true});
 add("a","CatalogDefinition","x",{name:"Alt",parent_id:"s",is_active:true});
 add("a","Party","p",{legal_name:"Örnek",chain_id:"s",is_active:true,tax_number:"123"});
 const c={entity:"Party",offset:0,limit:50,filterKey:"is_active",filterValue:"Evet"};
 const row=readMasterGrid(db,admin,c).rows[0];
 assert.equal(row.chain_name,"Zincir");assert.equal(row.tax_number,"123");assert.equal(row.is_active,true);
 assert(!("tax_number" in masterExportBatches(db,admin,c)(10)[0]));
 assert.equal(readMasterGrid(db,admin,{entity:"CatalogDefinition",offset:0,limit:50,filterKey:"parent_name",filterValue:"zincir"}).rows[0].id,"x");
 assert.throws(()=>readMasterGrid(db,admin,{...c,sortKey:"name); DROP TABLE records;"}),/yetkisi/);
});

test("advanced filters combine search, exact filter, numeric range and export scope",t=>{
 const {db,add}=setup(t);
 add("a","Product","a",{code:"A",name:"İçecek A",selling_price:10,is_active:true});
 add("a","Product","b",{code:"B",name:"İçecek B",selling_price:20,is_active:true});
 add("a","Product","c",{code:"C",name:"İçecek C",selling_price:"",is_active:true});
 add("a","Product","d",{code:"D",name:"İçecek D",selling_price:20,is_active:false});
 add("a","Product","e",{code:"E",name:"Gıda",selling_price:20,is_active:true});
 add("b","Product","f",{code:"F",name:"İçecek F",selling_price:20,is_active:true});
 const c={entity:"Product",search:"içecek",filterKey:"is_active",filterValue:"Evet",filters:[{field:"selling_price",operator:"gte",value:"15"},{field:"selling_price",operator:"lte",value:"25"}],offset:0,limit:50};
 assert.deepEqual(readMasterGrid(db,admin,c).rows.map(r=>r.code),["B"]);
 assert.deepEqual(masterExportBatches(db,admin,c)(10).map(r=>r.code),["B"]);
 assert.equal(readMasterGrid(db,admin,{...c,filters:c.filters.slice(0,1)}).total,1);
 assert.throws(()=>readMasterGrid(db,sales,{...c,filters:[{field:"purchase_price",operator:"gte",value:"0"}]}),/Geçersiz/);
 assert.throws(()=>masterExportBatches(db,sales,{...c,filters:[{field:"purchase_price",operator:"gte",value:"0"}]}),/Geçersiz/);
 assert.throws(()=>readMasterGrid(db,admin,{...c,filters:Array(6).fill(c.filters[0])}),/1–5/);
});

test("saved advanced views retain allowed criteria and drop invalid or out-of-scope rules",()=>{
 const columns=[{key:"name"},{key:"selling_price"}],fields={name:"text",selling_price:"number",purchase_price:"number"};
 const filters=[{field:"name",operator:"contains",value:" çay "},{field:"selling_price",operator:"gte",value:"10"}];
 const v=normalizeGridView({filters},columns,fields);
 assert.equal(v.filters[0].value,"çay");
 assert.deepEqual(parseGridViews(JSON.stringify([{name:"Çay",view:v}]),columns,fields)[0].view,v);
 assert.deepEqual(normalizeGridView({filters:[{field:"purchase_price",operator:"gte",value:"0"}]},columns,fields).filters,[]);
 assert.deepEqual(normalizeGridView({filters:[{field:"name",operator:"gte",value:"10"}]},columns,fields).filters,[]);
 assert.equal(Object.hasOwn(normalizeGridView({},columns),"filters"),false);
});
