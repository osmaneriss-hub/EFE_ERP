import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {inTransaction,inSnapshot,companyStore} from "../src/lib/database.server.js";
import {saveCatalogMaster} from "../src/lib/master-data.server.js";
import {saveOrganization} from "../src/lib/organization.server.js";
import {readMasterGrid,masterExportBatches} from "../src/lib/master-grid.server.js";
import {cardAuditPage} from "../src/lib/card-audit.server.js";
const a={company_id:"a",role:"admin"},b={company_id:"b",role:"admin"};
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),"efe-product-id-")),path=join(dir,"fixture.sqlite");t.after(()=>rmSync(dir,{recursive:true,force:true}));
 await inTransaction(db=>{for(const c of ["a","b"])db.prepare("INSERT INTO companies VALUES(?,?)").run(c,c);},path);
 const write=(fn,u=a)=>inTransaction(db=>fn(companyStore(db,u,{writable:true})),path);
 const save=(data,id,u=a)=>write(s=>saveCatalogMaster(s,"Product",data,id),u);
 const org=(kind,code,u=a)=>write(s=>saveOrganization(s,u,{kind,code,name:code+" adı",is_active:true,reason:"Sentetik test"}),u);
 return {write,save,org,read:fn=>inSnapshot(fn,path)};
}
const p=code=>({code,name:code+" ürün",unit:"adet",vat_rate:20,is_active:true});
test("product tracking and identity are persistent, optional, and company scoped",async t=>{
 const {save,org,read}=await fixture(t);
 const d=await org("distributor","DA"),foreign=await org("distributor","DB",b),branch=await org("branch","BA");
 const legacy=await save(p("LEGACY"));assert.equal(legacy.tracking_no,undefined);
 const first=await save({...p("P1"),distributor_id:d.id,gtip:"123456789012",oem_code:" X ",application_area:"panorama",special_code:"ABC"});
 assert.equal(first.tracking_no,1);assert.equal(first.oem_code,"X");
 const second=await save({...p("P2"),center_code:"CENT"});assert.equal(second.tracking_no,2);
 const edited=await save({special_code:"DEF"},first.id);assert.equal(edited.tracking_no,1);assert.equal(edited.distributor_id,d.id);
 const enrolled=await save({external_code:"LEG"},legacy.id);assert.equal(enrolled.tracking_no,3);
 await assert.rejects(save({...p("P3"),distributor_id:foreign.id}),/bulunamadı/);
 await assert.rejects(save({...p("P3"),distributor_id:branch.id}),/distribütör/);
 await assert.rejects(save({...p("P3"),gtip:"123"}),/GTİP/);
 await assert.rejects(save({...p("P3"),application_area:"wrong"}),/Uygulama/);
 const other=await save({...p("P1"),special_code:"DEF"},undefined,b);assert.equal(other.tracking_no,1);
 const c={entity:"Product",search:"",filterKey:"distributor_name",filterValue:d.name,sortKey:"tracking_no",descending:false,offset:0,limit:50};
 await read(db=>{const r=readMasterGrid(db,a,c);assert.equal(r.total,1);assert.equal(r.rows[0].id,first.id);assert.equal(masterExportBatches(db,a,c)(2048)[0].distributor_name,d.name);assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},c),/sütunu/);});
});
test("active product prevents distributor deactivation; metadata can be explicitly cleared",async t=>{
 const {save,org,write}=await fixture(t);const d=await org("distributor","DA"),row=await save({...p("P1"),distributor_id:d.id,gtip:"123456789012"});
 const stop=()=>write(s=>saveOrganization(s,a,{...d,is_active:false,reason:"Sentetik kapatma"}));
 await assert.rejects(stop(),/Etkin ürünler/);
 const cleared=await save({distributor_id:"",gtip:""},row.id);assert.equal(cleared.gtip,"");assert.equal(cleared.distributor_id,"");
 assert.equal((await stop()).is_active,false);
 await assert.rejects(save({distributor_id:d.id},row.id),/distribütör/);
});
test("composition audit exposes incoming and outgoing changes without crossing company",async t=>{
 const {save,write,read}=await fixture(t);const x=await save(p("X")),y=await save(p("Y"));
 await write(s=>s.entities.ProductComposition.create({product_id:x.id,component_id:y.id,kind:"deposit",qty:2,is_active:true,reason:"Sentetik ilişki"}));
 await write(s=>s.entities.ProductComposition.create({product_id:x.id,component_id:y.id,kind:"deposit",qty:999,is_active:true}),b);
 await read(db=>{for(const id of [x.id,y.id]){const rows=cardAuditPage(db,"a",{entity:"Product",record_id:id}).rows.filter(r=>r.entity==="ProductComposition");assert.equal(rows.length,1);assert.equal(rows[0].changes.find(c=>c.field==="qty").after,2);}});
});

test("composition unit integrity is protected in both directions including inactive history",async t=>{
 const {save,write,read}=await fixture(t);
 const x=await save(p("BUNDLE")),y=await save(p("COMPONENT")),z=await save(p("UNRELATED"));
 const rel=await write(s=>s.entities.ProductComposition.create({product_id:x.id,component_id:y.id,kind:"bundle",qty:2,is_active:true,reason:"Sentetik ilişki"}));
 await assert.rejects(save({unit:"koli"},x.id),/temel birimi/);
 await assert.rejects(save({unit:"koli"},y.id),/temel birimi/);
 await write(s=>s.entities.ProductComposition.update(rel.id,{is_active:false}));
 await assert.rejects(save({unit:"koli"},y.id),/temel birimi/);
 assert.equal((await save({unit:"koli"},z.id)).unit,"koli");
 await write(s=>s.entities.ProductComposition.create({product_id:"foreign",component_id:z.id,kind:"bundle",qty:2,is_active:true}),b);
 assert.equal((await save({unit:"paket"},z.id)).unit,"paket");
 await read(async db=>{const s=companyStore(db,a);assert.equal((await s.entities.Product.get(y.id)).unit,"adet");assert.equal((await s.entities.ProductComposition.get(rel.id)).qty,2);});
});
test("serial enrollment rejects active fractional composition without changing history",async t=>{
 const {save,write,read}=await fixture(t);
 const x=await save(p("PACK")),y=await save(p("PART"));
 const rel=await write(s=>s.entities.ProductComposition.create({product_id:x.id,component_id:y.id,kind:"bundle",qty:1.5,is_active:true,reason:"Sentetik ilişki"}));
 await assert.rejects(save({serial_required:true},y.id),/Kesirli miktarlı/);
 await read(async db=>{const s=companyStore(db,a);assert.notEqual((await s.entities.Product.get(y.id)).serial_required,true);assert.equal((await s.entities.ProductComposition.get(rel.id)).qty,1.5);});
 await write(s=>s.entities.ProductComposition.update(rel.id,{qty:2}));
 assert.equal((await save({serial_required:true},y.id)).serial_required,true);
});
