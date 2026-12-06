import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {inTransaction,inSnapshot,companyStore} from "../src/lib/database.server.js";
import {saveOrganization,organizationTree} from "../src/lib/organization.server.js";
import {readSalesGrid,salesExportBatches} from "../src/lib/purchase-grid.server.js";
import {cardAuditPage} from "../src/lib/card-audit.server.js";
import {saveDefinition} from "../src/lib/master-data.server.js";
const admin={role:"admin",company_id:"a"},other={role:"admin",company_id:"b"};
const input=(kind,code,patch={})=>({kind,code,name:code+" adı",is_active:true,reason:"Sentetik test",...patch});
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),"efe-org-")),path=join(dir,"fixture.sqlite");t.after(()=>rmSync(dir,{recursive:true,force:true}));
 await inTransaction(db=>{for(const c of ["a","b"])db.prepare("INSERT INTO companies VALUES(?,?)").run(c,c);},path);
 const write=(fn,u=admin)=>inTransaction(db=>fn(companyStore(db,u,{writable:true}),db),path);
 const read=fn=>inSnapshot(fn,path);
 const save=(data,u=admin)=>write(s=>saveOrganization(s,u,data),u);
 return {save,write,read};
}
test("organization types, hierarchy, revisions, duplicate codes and isolation in real SQLite",async t=>{
 const {save,read}=await fixture(t);
 const branch=await save(input("branch","B1")),dist=await save(input("distributor","D1",{parent_id:branch.id,legal_name:"Dağıtım",group_code:"G"}));
 assert.equal(branch.tracking_no,1);assert.equal(dist.tracking_no,2);assert.equal(dist.parent_name,branch.name);
 const foreign=await save(input("branch","B1"),other);
 await assert.rejects(save(input("distributor","X",{parent_id:foreign.id})),/bulunamadı/);
 await assert.rejects(save(input("branch","b1")),/zaten/);
 await assert.rejects(save(input("branch","B2",{parent_id:dist.id})),/üst organizasyon/);
 await assert.rejects(save(input("branch","B1",{id:branch.id,revision:1,is_active:false})),/alt organizasyon/);
 await assert.rejects(save(input("distributor","D1",{id:dist.id,revision:99})),/sürümü/);
 await assert.rejects(save(input("store","S"),{...admin,role:"sales"}),/Yetki/);
 const p=await read(db=>organizationTree(db,admin,{parent_id:branch.id}));assert.equal(p.rows[0].id,dist.id);
 const roots=await read(db=>organizationTree(db,admin,{}));assert.equal(roots.total,1);
 const renamed=await save(input("branch","B1",{id:branch.id,revision:1,name:"Yeni şube"}));assert.equal(renamed.revision,2);
 await assert.rejects(save(input("distributor","D1",{id:dist.id,revision:1,parent_id:branch.id,is_active:false})),/sürümü/);
 const updated=await save(input("distributor","D1",{id:dist.id,revision:2,parent_id:branch.id,is_active:false}));assert.equal(updated.revision,3);assert.equal(updated.parent_name,"Yeni şube");
 const a=await read(db=>cardAuditPage(db,"a",{entity:"OrganizationUnit",record_id:dist.id}));assert.equal(a.rows.length,3);assert.equal(a.rows[0].reason,"Sentetik test");
});
test("bank branches use real bank definition, per-bank code and deactivation protection",async t=>{
 const {save,write}=await fixture(t);
 const bank=await write(s=>saveDefinition(s,{kind:"bank_definition",code:"BK",name:"Banka",is_active:true,parent_id:""}));
 const second=await write(s=>saveDefinition(s,{kind:"bank_definition",code:"BK2",name:"Banka 2",is_active:true,parent_id:""}));
 await assert.rejects(save(input("bank_branch","01")),/Banka zorunlu/);
 const br=await save(input("bank_branch","01",{bank_id:bank.id}));
 await save(input("bank_branch","01",{bank_id:second.id}));
 await assert.rejects(save(input("bank_branch","01",{bank_id:bank.id})),/zaten/);
 await assert.rejects(save(input("bank_branch","01",{id:br.id,revision:1,bank_id:second.id})),/değiştirilemez/);
 await assert.rejects(write(s=>saveDefinition(s,{...bank,is_active:false},bank.id)),/şubeleri/);
});
test("eight organization kinds, shared SQL and CSV have identical kind and company scope",async t=>{
 const {save,read}=await fixture(t);
 for(const kind of ["branch","distributor","regional_directorate","sales_channel","profit_center","workplace","store"])await save(input(kind,kind));
 await save(input("branch","foreign"),other);
 const c={entity:"OrganizationUnit",organization_kind:"branch",search:"",filterKey:"",filterValue:"",sortKey:"",descending:false,offset:0,limit:50};
 await read(db=>{const page=readSalesGrid(db,admin,c);assert.equal(page.total,1);assert.equal(page.rows[0].code,"branch");assert.equal(salesExportBatches(db,admin,c)(2048).length,1);assert.throws(()=>readSalesGrid(db,{...admin,role:"sales"},c),/yetkiniz/);assert.throws(()=>readSalesGrid(db,admin,{...c,organization_kind:"bad"}),/kapsam/);});
});
