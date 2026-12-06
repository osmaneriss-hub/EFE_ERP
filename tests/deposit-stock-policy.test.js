import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {activeStockLinks,matchReturnStock,assertStockLinkCancelable} from "../src/lib/deposit-stock-policy.js";
const movement={kind:"return",party_id:"p",invoice_id:"i",line_index:0,component_id:"b",unit:"adet",qty:2};
const invoice={id:"i",lines:[{}, {product_id:"b",composition_snapshot:{base_unit:"adet"}}]};
const issue={...movement,id:"c",kind:"issue",qty:4};
const link={id:"l",custody_id:"c",stock_id:"s",party_id:"p",invoice_id:"i",component_id:"b",unit:"adet",invoice_line_index:1,qty:4};
const ret={id:"r",doc_no:"R",status:"posted",invoice_id:"i",party_id:"p",lines:[{product_id:"b",invoice_line_index:1,qty:2}]};
const stock={id:"in",doc_type:"sales_return",movement_type:"customer_return_in",doc_no:"R",product_id:"b",qty:2,source_issue_id:"s"};
const args={movement,invoice,returns:[ret],stock:[stock],links:[link],custody:[issue]};
test("return needs exact posted return, source issue, line and quantity",()=>{
 assert.deepEqual(matchReturnStock(args).map(s=>[s.id,s.return_id,s.source_issue_link_id]),[["in","r","l"]]);
 for(const patch of [{returns:[{...ret,status:"reversed"}]},{returns:[ret,{...ret,id:"duplicate"}]},{returns:[{...ret,party_id:"q"}]},{returns:[{...ret,lines:[{...ret.lines[0],invoice_line_index:0}]}]},{stock:[{...stock,source_issue_id:"wrong"}]},{stock:[{...stock,qty:1}]},{stock:[{...stock,serial_no:"S"}]},{custody:[issue,{reversal_of:"c"}]},{links:[]}])assert.deepEqual(matchReturnStock({...args,...patch}),[]);
});
test("remaining quantity and dependent cancellation guard",()=>{
 const child={id:"child",stock_id:"old",source_issue_link_id:"l",qty:3};
 assert.deepEqual(matchReturnStock({...args,links:[link,child]}),[]);
 assert.throws(()=>assertStockLinkCancelable(link,[link,child]),/Önce/);
 assertStockLinkCancelable(link,activeStockLinks([link,child],[{link_id:"child"}]));
 assert.throws(()=>assertStockLinkCancelable(link,[]),/daha önce/);
});
test("SQLite cancellation keeps history and releases only cancelled active pairs",()=>{
 const db=new DatabaseSync(":memory:");
 try{
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT,PRIMARY KEY(company_id,entity,id)); CREATE UNIQUE INDEX deposit_stock_link_custody ON records(company_id,json_extract(data,'$.custody_id')) WHERE entity='DepositStockLink'; CREATE UNIQUE INDEX deposit_stock_link_stock ON records(company_id,json_extract(data,'$.stock_id')) WHERE entity='DepositStockLink';");
 const insert=(entity,id,data,company="a")=>db.prepare("INSERT INTO records VALUES(?,?,?,?)").run(company,entity,id,JSON.stringify(data));
 const cancel=(id,target)=>insert("DepositStockLinkCancellation",id,{link_id:target,party_id:"p",request_id:id});
 insert("DepositStockLink","l",link);
 db.exec(readFileSync(new URL("../migrations/052_deposit_stock_link_cancel.sql",import.meta.url),"utf8"));
 assert.throws(()=>insert("DepositStockLink","duplicate",{...link,stock_id:"s2"}),/Etkin/);
 insert("DepositStockLink","child",{...link,custody_id:"return",stock_id:"in",source_issue_link_id:"l"});
 assert.throws(()=>cancel("cancel1","l"),/bağımlılığı/);
 cancel("cancel2","child");cancel("cancel1","l");
 insert("DepositStockLink","new",{...link});
 assert.throws(()=>cancel("cancel3","l"),/UNIQUE/);
 assert.throws(()=>db.exec("DELETE FROM records WHERE entity='DepositStockLinkCancellation'"),/silinemez/);
 assert.equal(db.prepare("SELECT count(*) n FROM records").get().n,5);
 }finally{db.close();}
});
