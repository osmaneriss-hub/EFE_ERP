import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {productTypes,validateProductType,isDepositProduct} from "../src/lib/product-types.js";
import {depositProductPage} from "../src/lib/deposit-product-picker.server.js";
const user={role:"admin",company_id:"a"};
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT,PRIMARY KEY(company_id,entity,id))");
 const add=(id,patch={},company="a",entity="Product")=>db.prepare("INSERT INTO records VALUES(?,?,?,?)").run(company,entity,id,JSON.stringify({code:id,name:id,unit:"adet",is_active:true,...patch}));
 return {db,add};
}
test("classification preserves unknown legacy type and never infers deposit",()=>{
 assert.equal(new Set(productTypes).size,17);
 for(const type of productTypes)assert.doesNotThrow(()=>validateProductType(type));
 for(const type of [undefined,null,""])assert.doesNotThrow(()=>validateProductType(type));
 assert.throws(()=>validateProductType("DI"),/Geçersiz/);
 assert.equal(isDepositProduct({is_active:true,name:"Depozito şişe"}),false);
 assert.equal(isDepositProduct({product_type:"Depozito",is_active:true}),true);
 assert.equal(isDepositProduct({product_type:"Depozito",is_active:false}),false);
});
test("guide filters company, explicit active deposit type and Turkish search",t=>{
 const {db,add}=setup(t);
 add("a",{name:"ŞİŞE",product_type:"Depozito",serial_required:true,purchase_price:123});
 add("b",{name:"ŞİŞE",product_type:"Normal"});add("legacy",{name:"ŞİŞE"});
 add("inactive",{product_type:"Depozito",is_active:false});add("foreign",{name:"ŞİŞE",product_type:"Depozito"},"b");
 const result=depositProductPage(db,user,{search:"şişe"});
 assert.equal(result.total,1);assert.deepEqual(result.rows.map(r=>r.id),["a"]);
 assert.equal(result.rows[0].serial_required,true);assert.equal(Object.hasOwn(result.rows[0],"purchase_price"),false);
 assert.throws(()=>depositProductPage(db,{...user,role:"sales"},{}),/Yetki/);
 assert.throws(()=>depositProductPage(db,user,{offset:-1}),/geçersiz/);
});
test("code and active alternate barcode search does not match other companies or normal products",t=>{
 const {db,add}=setup(t);
 add("a",{product_type:"Depozito",barcode:"BASE"});add("b",{product_type:"Depozito"});add("normal",{product_type:"Normal",barcode:"BASE"});
 add("x",{product_id:"a",barcode:"ALT"},"a","ProductBarcode");add("y",{product_id:"b",barcode:"ALT"},"b","ProductBarcode");add("z",{product_id:"b",barcode:"ALT",is_active:false},"a","ProductBarcode");
 for(const [mode,search] of [["code","a"],["barcode","BASE"],["barcode","ALT"]])assert.deepEqual(depositProductPage(db,user,{mode,search}).rows.map(r=>r.id),["a"]);
 assert.equal(depositProductPage(db,user,{mode:"code",search:""}).total,0);
});
test("all eligible rows remain reachable by server pagination",t=>{
 const {db,add}=setup(t);for(let i=0;i<121;i++)add(String(i).padStart(3,"0"),{product_type:"Depozito"});
 const pages=[0,50,100].map(offset=>depositProductPage(db,user,{offset}));
 assert.deepEqual(pages.map(p=>p.rows.length),[50,50,21]);assert.equal(new Set(pages.flatMap(p=>p.rows.map(r=>r.id))).size,121);
 assert.equal(depositProductPage(db,user,{offset:999}).start,100);
});
