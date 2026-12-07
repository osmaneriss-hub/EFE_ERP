import { masterGridFields } from "../src/lib/master-grid.js";
import { roleProfiles } from "../src/lib/permissions.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { postStockImpl } from "../src/lib/finance.server.js";
import { postForeignCashImpl } from "../src/lib/foreign-cash.server.js";
import { addDays,istanbulToday } from "../src/lib/stock.server.js";
import { addUser,totp } from "../src/lib/session.server.js";
import { inSnapshot, inTransaction, companyStore } from "../src/lib/database.server.js";

const enabled = process.env.EFE_HTTP_TEST === "1";
test("Üretim derlemesi: HTTP oturum, yetki, tekrar, izolasyon ve kaynak denetimi", {skip:!enabled}, async t => {
  const {fromCrossJSON,toJSONAsync}=await import("seroval");
  const folder=mkdtempSync(join(tmpdir(),"efe-http-"));
  const path=join(folder,"test.sqlite");
  const password="http-fixture-password";
  const alpha=await addUser({email:"admin@a.test",password,companyId:"alpha",companyName:"A",fullName:"Admin",role:"admin"},path);
  const salesId=await addUser({email:"sales@a.test",password,companyId:"alpha",companyName:"A",fullName:"Satış",role:"sales"},path);
  await addUser({email:"dealer@a.test",password,companyId:"alpha",companyName:"A",fullName:"Bayi",role:"dealer"},path);
  const operatorId=await addUser({email:"operator@a.test",password,companyId:"alpha",companyName:"A",fullName:"Operatör",role:"operator"},path);
  const mfaId=await addUser({email:"mfa@a.test",password,companyId:"alpha",companyName:"A",fullName:"MFA",role:"sales"},path);
  const beta=await addUser({email:"admin@b.test",password,companyId:"beta",companyName:"B",fullName:"Admin B",role:"admin"},path);
  await addUser({email:"finance@a.test",password,companyId:"alpha",companyName:"A",fullName:"Finans",role:"finance"},path);
  await addUser({email:"exec@a.test",password,companyId:"alpha",companyName:"A",fullName:"Yönetim",role:"executive"},path);
  await addUser({email:"r87-accounting@a.test",password,companyId:"alpha",companyName:"A",fullName:"Muhasebe R87",role:"accounting"},path);
  const port=Number(process.env.EFE_TEST_PORT || 18766);
  const host="http://127.0.0.1:"+port;
  const app=spawn(process.execPath,[".output/server/index.mjs"],{env:{...process.env,HOST:"127.0.0.1",PORT:String(port),EFE_DB_PATH:path,EFE_ORIGIN:host},stdio:["ignore","pipe","pipe"]});
  let serverLog="";
  app.stdout.on("data",b=>{serverLog+=b.toString();});
  app.stderr.on("data",b=>{serverLog+=b.toString();});
  t.after(async()=>{if (app.exitCode==null) await new Promise(resolve=>{app.once("exit",resolve);app.kill();}); rmSync(folder,{recursive:true,force:true});});
  await Promise.race([
    new Promise((resolve,reject)=>{
      app.stdout.on("data",chunk=>{if (chunk.toString().includes("Listening")) resolve();});
      app.once("exit",()=>reject(new Error(serverLog)));
    }),
    new Promise((_,reject)=>{const timer=setTimeout(()=>reject(new Error("Yerel test sunucusu başlatılamadı. "+serverLog)),5000);timer.unref();}),
  ]);

  const appCode = readdirSync(".output/server/_ssr").filter(n=>/^(session|catalog|server|supplier-rfq|commercial|workspace|governance|workforce|budget|picking|marketplace|accounts-admin|capacity|operations|organization)-fns-.+\.mjs$/.test(n))
    .map(n=>readFileSync(join(".output/server/_ssr",n),"utf8")).join("\n");
  function rpcId(name) {
    const match=new RegExp('id: "([a-f0-9]+)",\\s+name: "'+name+'"').exec(appCode);
    assert(match, "Derlenmiş çağrı eksik: "+name);
    return match[1];
  }
  async function rpc(name,{method="POST",data,cookie,origin=host,key}={}) {
    const url=new URL("/_serverFn/"+rpcId(name),host);
    const payload=data==null ? undefined : JSON.stringify(await toJSONAsync({data}));
    const headers={"x-tsr-serverFn":"true","accept":"application/json","origin":origin};
    if(cookie) headers.cookie=cookie;
    if(key) headers["idempotency-key"]=key;
    if(method==="POST" && payload) headers["content-type"]="application/json";
    if(method==="GET" && payload) url.searchParams.set("payload",payload);
    return fetch(url,{method,headers,body:method==="POST" ? payload : undefined});
  }
  async function login(email) {
    const response=await rpc("signIn",{data:{email,password}});
    assert.equal(response.status,200,await response.text());
    const cookie=response.headers.get("set-cookie");
    assert.match(cookie,/HttpOnly/i);
    assert.match(cookie,/SameSite=Strict/i);
    return cookie.split(";")[0];
  }
  assert.match(await (await fetch(host+"/login")).text(),/EFE ERP/);
  assert.equal((await rpc("getDashboard",{method:"GET"})).status,401);
  const admin=await login("admin@a.test");
  const sales=await login("sales@a.test");
  const other=await login("admin@b.test");
  const dealer=await login("dealer@a.test");
  const orgData={kind:"branch",code:"HTTP-ORG",name:"Sentetik şube",is_active:true,reason:"HTTP kabul testi"};
  assert.equal((await rpc("putOrganization",{data:orgData,cookie:sales})).status,403);
  const orgResponse=await rpc("putOrganization",{data:orgData,cookie:admin});
  assert.equal(orgResponse.status,200);
  const orgRow=fromCrossJSON(await orgResponse.json(),{refs:new Map()}).result;
  assert.equal(orgRow.code,"HTTP-ORG");
  const orgRead=await rpc("getOrganizationTree",{method:"GET",data:{parent_id:""},cookie:admin});
  assert.equal(orgRead.status,200);
  assert.equal(fromCrossJSON(await orgRead.json(),{refs:new Map()}).result.total,1);
  const orgOther=await rpc("getOrganizationTree",{method:"GET",data:{parent_id:""},cookie:other});
  assert.equal(orgOther.status,200);
  assert.equal(fromCrossJSON(await orgOther.json(),{refs:new Map()}).result.total,0);
  assert.equal((await rpc("getOrganizationTree",{method:"GET",data:{parent_id:""},cookie:dealer})).status,403);
  t.diagnostic("B03 organizasyon HTTP şirket ve rol izolasyonu.");

  const cashBudgetInput={method:"GET",data:"2020-01"};
  assert.equal((await rpc("getCashBudget",cashBudgetInput)).status,401);
  assert.equal((await rpc("getCashBudget",{...cashBudgetInput,cookie:dealer})).status,403);
  assert.equal((await rpc("getCashBudget",{...cashBudgetInput,cookie:admin})).status,200);
  assert.equal((await rpc("getCashBudget",{...cashBudgetInput,cookie:other})).status,200);
  assert.equal((await rpc("proposeCashBudget",{cookie:dealer,data:{
    month:"2020-01",account_code:"cash_in",amount:"100",
    base_revision:0,reason:"Yetki testi"
  }})).status,403);
  t.diagnostic("R85 nakit bütçesi HTTP oturum ve rol kontrolü.");
  const r87Accounting=await login("r87-accounting@a.test");
  const r87Read=async(name,data,cookie)=>{
    const response=await rpc(name,{method:"GET",data,cookie});
    assert.equal(response.status,200);
    return fromCrossJSON(await response.json(),{refs:new Map()}).result;
  };
  const r87Monthly=await r87Read("getCashBudget","2020-01",r87Accounting);
  assert.equal(r87Monthly.actualsVisible,false);
  assert.equal(r87Monthly.net.cash_actual_in,null);
  assert.equal(r87Monthly.net.cash_variance_net,null);
  assert.equal(r87Monthly.issues,null);
  assert.equal(r87Monthly.excluded,null);
  const r87Annual=await r87Read("getAnnualBudgetReport","2020",r87Accounting);
  assert.equal(r87Annual.cashActualsVisible,false);
  assert.equal(r87Annual.cashTotals.cash_actual_net,null);
  assert(r87Annual.rows.every(row=>row.cash_actual_in===null&&row.cash_actual_out===null));
  assert.equal(r87Annual.cashExcluded,null);
  assert.equal((await r87Read("getCashBudget","2020-01",admin)).actualsVisible,true);
  t.diagnostic("R87 muhasebe rolü: nakit gerçekleşmeleri sunucuda kısıtlanır; bütçe hedefleri korunur.");
  assert.equal(r87Monthly.net.cash_transfer_volume,null);
  assert.equal(r87Annual.cashTotals.cash_transfer_volume,null);
  const transferInput={from_id:"unauthorized-from",to_id:"unauthorized-to",movement_date:"2020-01-01",
    amount:10,reference:"R88-HTTP",description:"Yetki kontrolü"};
  assert.equal((await rpc("transferCashAccounts",{data:transferInput})).status,401);
  assert.equal((await rpc("transferCashAccounts",{data:transferInput,cookie:dealer})).status,403);
  assert.equal((await rpc("transferCashAccounts",{data:transferInput,cookie:r87Accounting})).status,403);
  t.diagnostic("R88 kasa virmanı yazma yetkisi kontrolü.");
  const r90ReverseInput={original_reference:"R90-NO",reference:"R90-HTTP",movement_date:"2020-01-01",description:"Yetki kontrolü"};
  for(const [cookie,status] of [[undefined,401],[dealer,403],[r87Accounting,403]]){
    assert.equal((await rpc("reverseCashAccountsTransfer",{data:r90ReverseInput,cookie})).status,status);
  }
  const r89Finance=await login("finance@a.test");
  for(const [cookie,status] of [[undefined,401],[dealer,403],[r87Accounting,403],[r89Finance,403],[admin,200]]){
    assert.equal((await rpc("getCashLedgerReconciliation",{method:"GET",cookie})).status,status);
  }
  t.diagnostic("R89 mizan farkı için kasa ve muhasebe okuma yetkisi birlikte gerekir.");
  const bankPeriodInput={account_id:"00000000-0000-4000-8000-000000000000",from:"2020-01-01",to:"2020-01-31",
    reference:"R91-HTTP",opening:0,closing:0,expected_count:0};
  for(const [cookie,status] of [[undefined,401],[dealer,403],[r87Accounting,403]]){
    assert.equal((await rpc("getBankPeriodReconciliation",{data:bankPeriodInput,cookie})).status,status);
  }

  assert.equal((await rpc("getDashboard",{method:"GET",cookie:sales})).status,403);
  assert.equal((await rpc("opportunities",{method:"GET",cookie:dealer})).status,403);
  assert.equal((await rpc("addWorkspaceVersion",{cookie:sales,data:{role:"sales",paths:["/crm"]}})).status,403);
  assert.equal((await rpc("addWorkspaceVersion",{cookie:admin,data:{role:"sales",paths:["/crm"]}})).status,200);
  assert.equal((await rpc("importBankFile",{cookie:dealer,data:{account_id:"00000000-0000-4000-8000-000000000000",contents:"fixture"}})).status,403);
  assert.equal((await rpc("workforceRows",{method:"GET",cookie:sales,data:"PayrollDraft"})).status,403);
  assert.equal((await rpc("pickingData",{method:"GET",cookie:dealer})).status,403);
  assert.equal((await rpc("marketplaceHistory",{method:"GET",cookie:dealer})).status,403);
  assert.equal((await rpc("getPurchaseBudgetCenters", { method: "GET" })).status, 401);
  assert.equal((await rpc("getPurchaseBudgetCenters", { method: "GET", cookie: dealer })).status, 403);
  assert.equal((await rpc("getPurchaseBudgetCenters", { method: "GET", cookie: admin })).status, 200);
  assert.equal((await rpc("getRFQs", { method: "GET" })).status, 401);
  assert.equal((await rpc("getRFQs", { method: "GET", cookie: dealer })).status, 403);
  assert.equal((await rpc("getAuditLog",{method:"GET"})).status,401);
  assert.equal((await rpc("getAuditLog",{method:"GET",cookie:sales})).status,403);
  const auditFixtureIds=await inTransaction(db=>{
    const insert=db.prepare("INSERT INTO audit_log(company_id,entity,record_id,action,before_json,created_date) VALUES(?,?,?,?,?,?)");
    return Array.from({length:257},(_,index)=>{
      insert.run("beta","Product",`beta-${index}`,"create",null,"2026-12-01");
      return String(insert.run("alpha","Product",`alpha-${index}`,"create","private-fixture","2026-12-01").lastInsertRowid);
    }).reverse();
  },path);
  const readAudit=async(cookie,before)=>{
    const response=await rpc("getAuditLog",{method:"GET",cookie,data:{before}});
    assert.equal(response.status,200);
    return fromCrossJSON(await response.json(),{refs:new Map()}).result;
  };
  const first=await readAudit(admin);
  await inTransaction(db=>db.prepare("INSERT INTO audit_log(company_id,entity,record_id,action,created_date) VALUES('alpha','Product','new','create','2026-12-01')").run(),path);
  const second=await readAudit(admin,first.next);
  const third=await readAudit(admin,second.next);
  const auditRows=[...first.rows,...second.rows,...third.rows];
  assert.deepEqual(auditRows.filter(row=>row.record_id.startsWith("alpha-")).map(row=>row.id),auditFixtureIds);
  assert(auditRows.every(row=>!row.record_id.startsWith("beta-") && row.record_id!=="new" && !("before_json" in row)));
  assert.equal(third.next,null);
  assert((await readAudit(other,first.next)).rows.every(row=>row.record_id.startsWith("beta-")));
  assert.equal((await rpc("listRecords",{method:"GET",cookie:admin,data:{entity:"Product",offset:100001}})).status,200);
  t.diagnostic("Denetim izi: 257 kayıt, 3 sayfa, şirket izolasyonu, eşzamanlı yeni kayıt ve hassas alan kontrolü.");
  const customerPicker={method:"GET",data:{entity:"Party",search:"",offset:0,exactCode:false}};
  assert.equal((await rpc("marketplaceCustomerPicker",{...customerPicker,cookie:sales})).status,403);
  assert.equal((await rpc("marketplaceCustomerPicker",{...customerPicker,cookie:admin})).status,200);
  assert.equal((await rpc("reversePostedExpense",{cookie:sales,data:{id:"00000000-0000-4000-8000-000000000001",
    date:istanbulToday(),reference:"R79-TEST",reason:"Yetki kontrolü"}})).status,403);
  const cashPage={method:"GET",data:{search:"",filterKey:"",filterValue:"",sortKey:"",descending:false,offset:0,limit:50}};
  assert.equal((await rpc("listCashMovements",{...cashPage,cookie:sales})).status,403);
  assert.equal((await rpc("listCashMovements",{...cashPage,cookie:admin})).status,200);
  const catalogRequest={search:"İZ-R54",offset:0};
  await inTransaction(db=>{
    const product=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    product.run("alpha","Product","r54-alpha","2026-12-01","2026-12-01",JSON.stringify({
      code:"İZ-R54-A",name:"Yetkili katalog kaydı",is_active:true,selling_price:10,
    }));
    product.run("beta","Product","r54-beta","2026-12-01","2026-12-01",JSON.stringify({
      code:"İZ-R54-B",name:"Diğer şirket katalog kaydı",is_active:true,selling_price:10,
    }));
  },path);
  assert.equal((await rpc("posProducts",{method:"GET",cookie:dealer,data:catalogRequest})).status,403);
  assert.equal((await rpc("dealerProducts",{method:"GET",cookie:sales,data:catalogRequest})).status,403);
  const visibleCatalog=await rpc("posProducts",{method:"GET",cookie:sales,data:catalogRequest});
  assert.equal(visibleCatalog.status,200);
  assert.deepEqual(fromCrossJSON(await visibleCatalog.json(),{refs:new Map()}).result.rows.map(row=>row.code),["İZ-R54-A"]);
  assert.equal((await rpc("capacityOrderPicker",{method:"GET",cookie:sales,data:{entity:"WorkOrder",offset:0,search:"",exactCode:false}})).status,403);
  assert.equal((await rpc("recordBatchRework",{cookie:sales,data:{id:"00000000-0000-4000-8000-000000000001",
    submission_id:"00000000-0000-4000-8000-000000000002",recovered_qty:1,reason:"Yetki kontrolü"}})).status,403);
  const pickerInput={entity:"Product",offset:0,search:"R63"};
  assert.equal((await rpc("purchasePicker",{method:"GET",cookie:sales,data:pickerInput})).status,403);
  assert.equal((await rpc("salesPicker",{method:"GET",cookie:dealer,data:pickerInput})).status,403);
  assert.equal((await rpc("salesPicker",{method:"GET",cookie:sales,data:pickerInput})).status,200);
  assert.equal((await rpc("getWorkspaceVersions",{method:"GET",cookie:sales,data:{role:"sales",offset:5000}})).status,403);
  assert.equal((await rpc("listEDocPage",{method:"GET",cookie:dealer,data:{offset:0,search:""}})).status,403);
  assert.equal((await rpc("readEDocXml",{method:"GET",cookie:dealer,data:{id:"00000000-0000-4000-8000-000000000001"}})).status,403);
  assert.equal((await rpc("collectionInvoicePage",{method:"GET",cookie:dealer,
    data:{party_id:"00000000-0000-4000-8000-000000000000",offset:0}})).status,403);
  t.diagnostic("R54 katalog: POS ve bayi uçlarında rol ayrımı, POS şirket kapsamı ve tahsilat fatura okuma reddi doğrulandı.");
  const deliveryDay = istanbulToday();
  const foreignSessionId="00000000-0000-4000-8000-000000000000";
  assert.equal((await rpc("startPosSession",{cookie:dealer,data:{cash_account_id:foreignSessionId,opening_cash:100}})).status,403);
  assert.equal((await rpc("getPosSessionDesk",{method:"GET",cookie:dealer})).status,403);
  assert.equal((await rpc("postPosRefund",{cookie:sales,data:{session_id:foreignSessionId,sale_id:foreignSessionId,
    invoice_line_index:0,qty:1,method:"cash",reason:"HTTP yetki sınaması"}})).status,403);
  assert.equal((await rpc("getPosSessionDesk",{method:"GET",cookie:sales})).status,200);
  assert.equal((await rpc("getPosChannelTotals",{method:"GET",cookie:sales,data:{from:deliveryDay,to:deliveryDay}})).status,403);
  assert.equal((await rpc("getPosChannelTotals",{method:"GET",cookie:admin,data:{from:deliveryDay,to:deliveryDay}})).status,200);
  const stageInput={order_no:"R55-HTTP",qty:10,expected_staged:0,reason:"HTTP yetki kontrolü"};
  const reverseInput={order_no:stageInput.order_no,number:1,reason:stageInput.reason};
  assert.equal((await rpc("stageProductionMaterials",{cookie:sales,data:stageInput})).status,403);
  assert.equal((await rpc("reverseProductionBatch",{cookie:sales,data:reverseInput})).status,403);
  assert.equal((await rpc("reverseProductionMaterial",{cookie:sales,data:reverseInput})).status,403);
  assert.match(await (await rpc("reverseProductionBatch",{cookie:admin,data:reverseInput})).text(),/Açık kısmi sarf emrinde/);
  const probes = [
    ["getRFQs", undefined],
    ["getDeliveryPerformance", { from: deliveryDay, to: deliveryDay }],
  ];
  const loadStarted = performance.now();
  const responses = await Promise.all(Array.from({ length: 32 }, async (_, index) => {
    const [endpoint, data] = probes[index % probes.length];
    const response = await rpc(endpoint, { method: "GET", cookie: admin, data });
    await response.text();
    return response.status;
  }));
  assert(responses.every(status => status === 200), JSON.stringify(responses));
  t.diagnostic(`Sentetik HTTP eşzamanlı okuma: 32/32, toplam ${Math.round(performance.now() - loadStarted)} ms`);
  const ageInput={as_of:istanbulToday(),idle_days:90};
  assert.equal((await rpc("getStockAge",{method:"GET",cookie:sales,data:ageInput})).status,403);
  assert.equal((await rpc("getStockAge",{method:"GET",cookie:admin,data:ageInput})).status,200);
  assert.equal((await rpc("listCategoryDefinitions",{method:"GET",cookie:sales})).status,403);
  assert.equal((await rpc("listCategoryDefinitions",{method:"GET",cookie:admin})).status,200);
  assert.equal((await rpc("customerTasks",{method:"GET",cookie:dealer})).status,403);
  assert.equal((await rpc("customerTasks",{method:"GET",cookie:sales})).status,200);
  assert.equal((await rpc("workforceRows",{method:"GET",cookie:sales,data:"OvertimeRequest"})).status,403);
  assert.equal((await rpc("workforceRows",{method:"GET",cookie:admin,data:"OvertimeRequest"})).status,200);
  assert.equal((await rpc("getStockHolds",{method:"GET",cookie:sales})).status,403);
  assert.equal((await rpc("getStockHolds",{method:"GET",cookie:admin})).status,200);
  assert.equal((await rpc("explainStockWithAi",{cookie:sales,data:"critical"})).status,403);
  const stockExplanation=await rpc("explainStockWithAi",{cookie:admin,data:"critical"});
  assert.equal(stockExplanation.status,200);
  assert.match(await stockExplanation.text(),/needed_after_open_orders/);
  const roleCases=[
    ["productionJobs",undefined,["operator","planning"]],
    ["getStockHolds",undefined,["planning","procurement"]],
    ["purchaseContracts",undefined,["finance","procurement"]],
    ["workforceRows","PayrollDraft",["hr"]],
    ["customerTasks",undefined,["employee","sales","sales_manager"]],
    ["getBudgetReport","2026-11",["executive","accounting","finance","audit"]],
    ["getAuditLog",{},["audit"]],
  ];
  const matrixActor={id:alpha,company_id:"alpha",role:"admin"};
  const matrixProduct=await inTransaction(async db=>{
    const store=companyStore(db,matrixActor,{writable:true});
    const product=await store.entities.Product.create({code:"ROLE-STOCK",name:"Rol matrisi ürünü",is_active:true});
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    for (const role of ["admin","planning"]) {
      await postStockImpl(store,matrixActor,{product_id:product.id,warehouse_id:warehouse.id,
        qty:1,lot_no:`M-${role}`,unit_cost:1,movement_type:"goods_receipt"});
    }
    return product;
  },path);
  const writeCases=[
    ["createBudgetDimension","Department",["finance"],role=>({kind:"department",code:`M-${role}`,name:"Rol bütçe testi"})],
    ["savePersonnel","Personnel",["hr"],role=>({code:`M-${role}`,name:"Rol personel testi",department:"Test",start_date:deliveryDay})],
    ["addStockHold","StockHold",["planning"],role=>({product_id:matrixProduct.id,lot_no:`M-${role}`,kind:"quarantine",reason:"Rol karantina testi"})],
  ];
  const writeCounts=()=>inSnapshot(async db=>{
    const store=companyStore(db,matrixActor);
    const counts=await Promise.all([...writeCases.map(([,entity])=>entity),"StockMovement","JournalEntry"].map(async entity=>
      (await store.entities[entity].filter()).length));
    const audit=db.prepare("SELECT count(*) AS total FROM audit_log WHERE company_id=?").get(matrixActor.company_id);
    return [...counts,audit.total];
  },path);
  for(const role of Object.keys(roleProfiles)){
    const email=`matrix-${role}@a.test`;
    await addUser({email,password,companyId:"alpha",companyName:"A",fullName:"Yetki matrisi",role},path);
    const cookie=await login(email);
    await Promise.all(roleCases.map(async([endpoint,data,allowed])=>{
      const response=await rpc(endpoint,{method:"GET",cookie,data});
      assert.equal(response.status,role==="admin"||allowed.includes(role)?200:403,`${role} → ${endpoint}`);
      await response.text();
    }));
    for(const [index,[endpoint,,allowed,input]] of writeCases.entries()){
      const before=await writeCounts();
      const permitted=role==="admin"||allowed.includes(role);
      const response=await rpc(endpoint,{cookie,data:input(role)});
      assert.equal(response.status,permitted?200:403,`${role} → ${endpoint} ${await response.text()}`);
      if (permitted) {before[index]++;before[before.length-1]++;}
      assert.deepEqual(await writeCounts(),before,`${role} → ${endpoint} kayıt, stok ve yevmiye`);
      t.diagnostic(`Yazma yetkisi ${role} → ${endpoint}: ${permitted?"izinli":"engelli"}`);
    }
  }
  t.diagnostic(`Rol matrisi: ${Object.keys(roleProfiles).length} rol × ${roleCases.length} sunucu okuma kontrolü`);
  const buyer=await login("matrix-procurement@a.test");
  assert.equal((await rpc("reviewContractPrices",{cookie:buyer,data:{id:matrixProduct.id,revision:2,
    decision:"approve",reason:"HTTP sözleşme rol sınaması"}})).status,403);
  assert.equal((await rpc("proposeContractPrices",{cookie:sales,data:{id:matrixProduct.id,revision:1,
    prices:[{product_id:matrixProduct.id,unit_cost:20}],reason:"HTTP sözleşme rol sınaması"}})).status,403);
  const purchaseRequestInput={title:"HTTP satın alma talebi",required_date:deliveryDay,lines:[{product_id:matrixProduct.id,qty:1}]};
  assert.equal((await rpc("createPurchaseRequest",{cookie:sales,data:purchaseRequestInput})).status,403);
  assert.equal((await rpc("createPurchaseRequest",{cookie:buyer,data:purchaseRequestInput})).status,200);
  const requestState=()=>inSnapshot(async db=>(await companyStore(db,matrixActor).entities.PurchaseRequest.filter())[0],path);
  const pendingRequest=await requestState();
  const requestApproval={id:pendingRequest.id,revision:1,decision:"approve",reason:"Bağımsız HTTP talep kararı"};
  assert.equal((await rpc("decidePurchaseRequest",{cookie:buyer,data:requestApproval})).status,403);
  assert.match(await (await rpc("decidePurchaseRequest",{cookie:other,data:requestApproval})).text(),/Kayıt bulunamadı/);
  assert.equal((await requestState()).status,"pending");
  assert.equal((await rpc("decidePurchaseRequest",{cookie:admin,data:requestApproval})).status,200);
  assert.equal((await rpc("convertPurchaseRequest",{cookie:buyer,data:{id:pendingRequest.id,revision:2}})).status,200);
  assert.equal((await requestState()).status,"rfq_opened");
  const planner=await login("matrix-planning@a.test");
  const qualityScope=await inTransaction(async db=>{
    const store=companyStore(db,matrixActor,{writable:true});
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(store,matrixActor,{product_id:matrixProduct.id,warehouse_id:warehouse.id,
      qty:10,lot_no:"HTTP-QUALITY",unit_cost:1,movement_type:"goods_receipt"});
    const {placeStockHold}=await import("../src/lib/stock-hold.server.js");
    const hold=await placeStockHold(store,matrixActor,{product_id:matrixProduct.id,lot_no:"HTTP-QUALITY",
      kind:"quality_pending",reason:"HTTP kalite partisi"});
    return {hold_id:hold.id,warehouse_id:warehouse.id};
  },path);
  const qualityInput={...qualityScope,accepted:7,quarantined:2,rejected:1,reason:"HTTP kalite ayrımı"};
  assert.equal((await rpc("addQualitySplit",{cookie:sales,data:qualityInput})).status,403);
  assert.equal((await rpc("addQualitySplit",{cookie:planner,data:qualityInput})).status,200);
  const qualityState=()=>inSnapshot(async db=>(await companyStore(db,matrixActor).entities.QualityLotSplit.filter())[0],path);
  const qualityDraft=await qualityState();
  const qualityApproval={id:qualityDraft.id,decision:"approve",reason:"HTTP bağımsız onay"};
  const qualityBefore=await writeCounts();
  assert.equal((await rpc("reviewQualitySplit",{cookie:planner,data:qualityApproval})).status,403);
  assert.match(await (await rpc("reviewQualitySplit",{cookie:other,data:qualityApproval})).text(),/Kayıt bulunamadı/);
  assert.deepEqual(await writeCounts(),qualityBefore);
  assert.equal((await qualityState()).status,"pending");
  assert.equal((await rpc("reviewQualitySplit",{cookie:admin,data:qualityApproval})).status,200);
  assert.deepEqual((await qualityState()).children.map(row=>row.qty),[7,2,1]);
  assert.equal((await rpc("listQualitySplits",{method:"GET",cookie:sales})).status,403);
  const {hold,warehouse}=await inSnapshot(async db=>{
    const store=companyStore(db,matrixActor);
    const [hold]=await store.entities.StockHold.filter({lot_no:"M-planning"});
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    return {hold,warehouse};
  },path);
  const request={hold_id:hold.id,warehouse_id:warehouse.id,qty:1,movement_type:"scrap",expense_code:"689",reason:"HTTP tasfiye talebi"};
  assert.equal((await rpc("addStockDisposal",{cookie:sales,data:request})).status,403);
  assert.equal((await rpc("addStockDisposal",{cookie:planner,data:request})).status,200);
  const [disposal]=await inSnapshot(db=>companyStore(db,matrixActor).entities.StockDisposal.filter(),path);
  assert.equal(disposal?.status,"pending");
  const disposalDecision={id:disposal.id,decision:"approve",reason:"HTTP bağımsız karar"};
  const beforeDisposal=await writeCounts();
  assert.equal((await rpc("reviewStockDisposal",{cookie:planner,data:disposalDecision})).status,403);
  assert.deepEqual(await writeCounts(),beforeDisposal);
  const state=()=>inSnapshot(db=>companyStore(db,matrixActor).entities.StockDisposal.get(disposal.id),path);
  await (await rpc("reviewStockDisposal",{cookie:other,data:disposalDecision})).text();
  assert.equal((await state()).status,"pending");
  assert.deepEqual(await writeCounts(),beforeDisposal);
  assert.equal((await rpc("reviewStockDisposal",{cookie:admin,data:disposalDecision})).status,200);
  const approvedDisposal=await state();
  assert.equal(approvedDisposal.status,"approved");
  assert(approvedDisposal.movement_id&&approvedDisposal.journal_id);
  t.diagnostic("Tasfiye HTTP: satış talebi engellendi; planlama talebi açtı; planlama ve şirket dışı onay engellendi; bağımsız yönetici onayladı.");
  const accountant=await login("matrix-accounting@a.test");
  const disposalCorrection={id:disposal.id,expense_code:"770",reason:"HTTP gider hesabı düzeltmesi"};
  const beforeCorrection=await writeCounts();
  assert.equal((await rpc("correctStockDisposal",{cookie:planner,data:disposalCorrection})).status,403);
  assert.match(await (await rpc("correctStockDisposal",{cookie:admin,data:disposalCorrection})).text(),/bağımsız kullanıcı gerekli/);
  assert.match(await (await rpc("correctStockDisposal",{cookie:other,data:disposalCorrection})).text(),/Kayıt bulunamadı/);
  assert.deepEqual(await writeCounts(),beforeCorrection);
  assert.equal((await rpc("correctStockDisposal",{cookie:accountant,data:disposalCorrection})).status,200);
  const afterCorrection=await state();
  assert.equal(afterCorrection.movement_id,approvedDisposal.movement_id);
  assert.equal(afterCorrection.expense_correction.original_journal_id,approvedDisposal.journal_id);
  assert.match(await (await rpc("listPostedStockDisposals",{method:"GET",cookie:accountant})).text(),new RegExp(afterCorrection.expense_correction.doc_no));
  assert.equal((await rpc("listPostedStockDisposals",{method:"GET",cookie:planner})).status,403);
  assert.match(await (await rpc("correctStockDisposal",{cookie:accountant,data:disposalCorrection})).text(),/daha önce düzeltilmiş/);
  const afterCorrectionCounts=await writeCounts();
  assert.deepEqual(afterCorrectionCounts.slice(0,-1),[...beforeCorrection.slice(0,-2),beforeCorrection.at(-2)+1]);
  t.diagnostic("Tasfiye gider düzeltmesi: bağımsız muhasebe onayı, şirket izolasyonu, tek fiş ve mevcut stok hareketi korundu.");
  const budgetMonth = "2026-11";
  assert.equal((await rpc("explainBudgetWithAi",{cookie:sales,data:"2026-11"})).status,403);
  const explainedBudget=await rpc("explainBudgetWithAi",{cookie:admin,data:"2026-11"});
  assert.equal(explainedBudget.status,200);
  assert.match(await explainedBudget.text(),/onayli_butce_tl/);
  const dimension = { kind: "department", code: "HTTP-DEP", name: "Bütçe kabul departmanı" };
  assert.equal((await rpc("getBudgetReport", { method: "GET", data: budgetMonth })).status, 401);
  assert.equal((await rpc("getBudgetReport", { method: "GET", cookie: sales, data: budgetMonth })).status, 403);
  assert.equal((await rpc("getWorkforceDimensions", { method: "GET", cookie: sales })).status, 403);
  assert.equal((await rpc("createBudgetDimension", { cookie: sales, data: dimension })).status, 403);
  assert.equal((await rpc("createBudgetDimension", { cookie: admin, origin: "https://app.invalid", data: dimension })).status, 403);
  assert.equal((await rpc("createBudgetDimension", { cookie: admin, data: dimension })).status, 200);
  const ownBudget = await rpc("getBudgetReport", { method: "GET", cookie: admin, data: budgetMonth });
  assert.equal(ownBudget.status, 200);
  assert.match(await ownBudget.text(), /HTTP-DEP/);
  const otherBudget = await rpc("getBudgetReport", { method: "GET", cookie: other, data: budgetMonth });
  assert.equal(otherBudget.status, 200);
  assert.doesNotMatch(await otherBudget.text(), /HTTP-DEP/);
  assert.equal((await fetch(host + "/butce-kontrol", { headers: { cookie: admin }, redirect: "manual" })).status, 200);
  const product={entity:"Product",data:{code:"HTTP-A",name:"Kabul ürünü",selling_price:20,purchase_price:10}};
  assert.equal((await rpc("saveMasterRecord",{cookie:sales,data:product})).status,403);
  assert.equal((await rpc("saveMasterRecord",{cookie:admin,origin:"https://app.invalid",data:product})).status,403);
  const key="same-fixture-request-1";
  assert.equal((await rpc("saveMasterRecord",{cookie:admin,data:product,key})).status,200);
  const replay=await rpc("saveMasterRecord",{cookie:admin,data:product,key});
  assert.equal(replay.status,200);
  assert.doesNotMatch(await replay.text(),/UNIQUE/);
  const replayedProducts=await inSnapshot(db=>companyStore(db,matrixActor).entities.Product.filter({code:"HTTP-A"}),path);
  assert.equal(replayedProducts.length,1);
  const [alphaProduct]=replayedProducts;
  await assert.rejects(inSnapshot(db=>companyStore(db,{id:beta,company_id:"beta"}).entities.Product.get(alphaProduct.id),path));
  const otherRows=await rpc("listRecords",{method:"GET",cookie:other,data:{entity:"Product"}});
  assert.equal(otherRows.status,200);
  assert.doesNotMatch(await otherRows.text(),/HTTP-A/);
  const ids=await inTransaction(async db=>{
    const store=companyStore(db,{id:alpha,company_id:"alpha"},{writable:true});
    const party=await store.entities.Party.create({code:"HTTP-C",legal_name:"Kabul carisi",party_type:"customer",is_active:true});
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    return {party:party.id,warehouse:warehouse.id,product:alphaProduct.id};
  },path);
  const purchase = await inTransaction(async db => {
    const store = companyStore(db, { id: alpha, company_id: "alpha" }, { writable: true });
    const supplier = await store.entities.Party.create({ code: "HTTP-T", legal_name: "Kabul tedarikçisi", party_type: "supplier", is_active: true });
    const department = (await store.entities.Department.filter({ code: "HTTP-DEP" }))[0];
    const center = await store.entities.CostCenter.create({ code: "HTTP-STOK", name: "Kabul stok", department_id: department.id });
    return { party_id: supplier.id, center_id: center.id };
  }, path);
  const changePolicy = { enabled: true, base_version: 0, reason: "Sentetik kabul" };
  assert.equal((await rpc("changePurchaseBudgetPolicy", { cookie: sales, data: changePolicy })).status, 403);
  assert.equal((await rpc("changePurchaseBudgetPolicy", { cookie: admin, data: changePolicy })).status, 200);
  const input = { party_id: purchase.party_id, lines: [{ product_id: ids.product, qty: 1, unit_cost: 10 }] };
  assert.equal((await rpc("createPurchaseOrder", { cookie: admin, data: { ...input, budget_center_id: purchase.center_id } })).status, 200);
  const readPurchases = () => inSnapshot(db => companyStore(db, { id: alpha, company_id: "alpha" }).entities.PurchaseOrder.list(), path);
  assert.equal((await readPurchases())[0].budget_center_id, purchase.center_id);
  assert.equal((await rpc("createPurchaseOrder", { cookie: admin, data: input })).status, 200);
  const draft = (await readPurchases()).find(row => !row.budget_center_id);
  const assignment = { id: draft.id, center_id: purchase.center_id, reason: "Sentetik atama" };
  assert.equal((await rpc("assignPurchaseBudget", { cookie: sales, data: assignment })).status, 403);
  assert.equal((await rpc("assignPurchaseBudget", { cookie: admin, data: assignment })).status, 200);
  assert.equal((await readPurchases()).find(row => row.id === draft.id).budget_assignment.reason, "Sentetik atama");
  const gridData = { entity: "PurchaseOrder", search: "Kabul tedarikçisi", limit: 1 };
  assert.equal((await rpc("listPurchaseGrid", { method: "GET", data: gridData })).status, 401);
  assert.equal((await rpc("listPurchaseGrid", { method: "GET", cookie: sales, data: gridData })).status, 403);
  const otherGrid = await rpc("listPurchaseGrid", { method: "GET", cookie: other, data: gridData });
  assert.equal(otherGrid.status, 200);
  assert.doesNotMatch(await otherGrid.text(), /Kabul tedarikçisi/);
  const firstGrid = await rpc("listPurchaseGrid", { method: "GET", cookie: admin, data: gridData });
  assert.equal(firstGrid.status, 200);
  assert.match(await firstGrid.text(), /Kabul tedarikçisi/);
  const wholeGrid = await rpc("listPurchaseGrid", { method: "GET", cookie: admin, data: { ...gridData, exportAll: true } });
  assert.equal(wholeGrid.status, 200);
  const streamCriteria={entity:"PurchaseOrder",search:"Kabul tedarikçisi",filterKey:"",filterValue:"",
    sortKey:"",descending:false,columns:[{key:"doc_no",label:"Belge"},{key:"party_name",label:"Cari"}]};
  const download=(cookie,origin=host,criteria=streamCriteria)=>fetch(host+"/api/purchase-export",{
    method:"POST",headers:{origin,...(cookie?{cookie}:{})},body:new URLSearchParams({criteria:JSON.stringify(criteria)}),
  });
  assert.equal((await download(undefined)).status,401);
  assert.equal((await download(sales)).status,403);
  assert.equal((await download(admin,"https://other.invalid")).status,403);
  assert.equal((await download(admin,host,{...streamCriteria,columns:[{key:"budget_assignment",label:"Gizli"}]})).status,400);
  const streamed=await download(admin);
  assert.equal(streamed.status,200);
  assert.match(streamed.headers.get("content-disposition"),/attachment/);
  assert.match(await streamed.text(),/Kabul tedarikçisi/);
  assert.doesNotMatch(await (await download(other)).text(),/Kabul tedarikçisi/);
  const reportColumns=Object.keys(masterGridFields.ProductInvoiceSummaryReport).map(key=>({key,label:key}));
  assert(reportColumns.length>32);
  const wideReport={...streamCriteria,entity:"ProductInvoiceSummaryReport",search:"HTTP-A",report_from:"2026-01-01",report_to:"2026-12-31",sortKey:"code",columns:reportColumns};
  const wide=await download(admin,host,wideReport);
  assert.equal(wide.status,200);
  const wideCsv=await wide.text();
  assert.equal(wideCsv.split(/\r?\n/)[0].replace(/^\uFEFF/,""),reportColumns.map(c=>`"${c.label}"`).join(";"));
  assert.match(wideCsv,/HTTP-A/);
  const foreignWide=await download(other,host,wideReport);
  assert.equal(foreignWide.status,200);
  assert.doesNotMatch(await foreignWide.text(),/HTTP-A/);
  assert.equal((await download(sales,host,wideReport)).status,403);
  assert.equal((await download(admin,host,{...wideReport,columns:[...reportColumns,{key:"private_data",label:"Gizli"}]})).status,400);
  assert.equal((await download(admin,host,{...wideReport,columns:[...reportColumns,reportColumns[0]]})).status,400);
  assert.equal((await download(admin,host,{...streamCriteria,columns:reportColumns})).status,400);
  const periodColumns=Object.keys(masterGridFields.ProductSalesPeriodReport).map(key=>({key,label:key}));
  assert(periodColumns.length>32);
  const periodReport={...streamCriteria,entity:"ProductSalesPeriodReport",report_from:"2026-01-01",report_to:"2026-12-31",report_granularity:"day",report_group:"detail",columns:periodColumns};
  const periodCsv=await download(admin,host,periodReport);
  assert.equal(periodCsv.status,200);
  const periodCsvText=await periodCsv.text();
  assert.equal(periodCsvText.split(String.fromCharCode(13,10))[0].replace(String.fromCharCode(65279),""),periodColumns.map(c=>`"${c.label}"`).join(";"));
  assert.equal((await download(sales,host,periodReport)).status,403);
  assert.equal((await download(admin,host,{...periodReport,report_granularity:"week"})).status,400);
  assert.equal((await download(admin,host,{...periodReport,report_filters:{party_code:"M-PER",product_type:"Hammadde",event_type:"sale",delivery_city:"Konya",delivery_district:"Selçuklu",warehouse:"WH-PER",vehicle:"34 ABC 123",driver:"Deneme Şoförü",route:"RUT-KNY",payment_method:"bank_transfer"}})).status,200);
  const excelResponse=await download(admin,host,{...periodReport,format:"xlsx"});
  assert.equal(excelResponse.status,200);
  assert.match(excelResponse.headers.get("content-type")??"",/spreadsheetml/);
  const excelBytes=Buffer.from(await excelResponse.arrayBuffer());
  assert.equal(excelBytes.subarray(0,2).toString("ascii"),"PK");
  const groupedExcelResponse=await download(admin,host,{...periodReport,format:"xlsx_grouped"});
  assert.equal(groupedExcelResponse.status,200);
  assert.match(groupedExcelResponse.headers.get("content-disposition")??"",/-gruplu\.xlsx/);
  const groupedExcelBytes=Buffer.from(await groupedExcelResponse.arrayBuffer());
  assert.equal(groupedExcelBytes.subarray(0,2).toString("ascii"),"PK");
  assert.equal((await download(admin,host,{...streamCriteria,entity:"ProductMovementReport",format:"xlsx",columns:[{key:"product_code",label:"Ürün kodu"}]})).status,400);

  assert.equal((await download(admin,host,{...periodReport,report_filters:{product_type:"INVALID"}})).status,400);
  assert.equal((await download(admin,host,{...periodReport,report_filters:{warehouse:12}})).status,400);
  assert.equal((await download(admin,host,{...periodReport,report_filters:{payment_method:"invalid"}})).status,400);
  assert.equal((await download(admin,host,{...periodReport,report_filters:{vehicle:12}})).status,400);
  assert.equal((await download(admin,host,{...streamCriteria,entity:"PurchaseOrder",report_filters:{party_code:"M-PER"}})).status,400);

  assert.equal((await download(admin,host,{...periodReport,report_group:"product"})).status,200);
  assert.equal((await download(admin,host,{...periodReport,report_group:"invalid"})).status,400);
  assert.equal((await download(admin,host,{...streamCriteria,entity:"PurchaseOrder",report_group:"product"})).status,400);
  assert.equal((await download(admin,host,{...streamCriteria,entity:"PurchaseOrder",columns:periodColumns})).status,400);
  assert.equal((await rpc("localAiHealth",{method:"GET",cookie:sales})).status,403);
  const csvPayload = await wholeGrid.text();
  assert.match(csvPayload, /Kabul tedarikçisi/);
  assert.doesNotMatch(csvPayload, /budget_assignment|Sentetik atama/);
  assert.equal((await rpc("postStock",{cookie:admin,data:{product_id:ids.product,warehouse_id:ids.warehouse,lot_no:"HTTP",qty:4,unit_cost:10,movement_type:"goods_receipt"}})).status,200);
  assert.equal((await rpc("createOrder",{cookie:admin,data:{party_id:ids.party,lines:[{product_id:ids.product,qty:4,unit_price:20,discount_rate:0}]}})).status,200);
  const visitDate = istanbulToday();
  assert.equal((await rpc("customerVisits", { method:"GET", cookie:dealer })).status,403);
  assert.equal((await rpc("addCustomerVisit",{cookie:sales,data:{party_id:ids.party,subject:"Kabul ziyareti",planned_date:visitDate}})).status,200);
  const visits = await rpc("customerVisits",{method:"GET",cookie:sales});
  assert.equal(visits.status,200);
  assert.match(await visits.text(),/Kabul ziyareti/);
  const isolatedVisits = await rpc("customerVisits",{method:"GET",cookie:other});
  assert.doesNotMatch(await isolatedVisits.text(),/Kabul ziyareti/);
  assert.equal((await rpc("createReplenishmentRFQ",{cookie:sales,data:{product_id:ids.product,expected_qty:1,required_date:visitDate}})).status,403);
  assert.equal((await rpc("postProductionCarry",{cookie:sales,data:{id:ids.product,date:visitDate,reason:"Yetki kabulü"}})).status,403);
  const [order]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.SalesOrder.list(),path);
  assert.equal((await rpc("deliverOrder",{cookie:sales,data:{id:order.id,lines:[{line_index:0,qty:1}]}})).status,403);
  assert.equal((await rpc("deliverOrder",{cookie:admin,data:{id:order.id,lines:[{line_index:0,qty:1}]}})).status,200);
  const stored=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.SalesOrder.get(order.id),path);
  assert.equal(stored.status,"partially_delivered");
  const [note]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.DeliveryNote.list(),path);
  assert.equal((await rpc("invoiceDispatch",{cookie:sales,data:{id:note.id}})).status,403);
  assert.equal((await rpc("invoiceDispatch",{cookie:admin,data:{id:note.id}})).status,200);
  const receipt={product_id:ids.product,warehouse_id:ids.warehouse,lot_no:"HTTP-SOURCE",serial_no:"r36-http",qty:1,
    unit_cost:10,movement_type:"goods_receipt"};
  assert.equal((await rpc("postStock",{cookie:sales,data:receipt})).status,403);
  assert.equal((await rpc("postStock",{cookie:admin,data:receipt})).status,200);
  const serialQuery={method:"GET",data:{product_id:ids.product,serial_no:"r36-http"}};
  assert.equal((await rpc("getStockSerialHistory",serialQuery)).status,401);
  assert.equal((await rpc("getStockSerialHistory",{...serialQuery,cookie:sales})).status,403);
  const serialHistory=await rpc("getStockSerialHistory",{...serialQuery,cookie:admin});
  assert.equal(serialHistory.status,200);
  assert.match(await serialHistory.text(),/HTTP-SOURCE/);
  const isolatedSerial=await rpc("getStockSerialHistory",{...serialQuery,cookie:other});
  assert.equal(isolatedSerial.status,200);
  assert.doesNotMatch(await isolatedSerial.text(),/HTTP-SOURCE/);
  assert.equal((await fetch(host+"/stok",{headers:{cookie:admin},redirect:"manual"})).status,200);
  const finance=await login("finance@a.test");
  const executive=await login("exec@a.test");
  const [cash]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.CashAccount.filter({kind:"cash"}),path);
  const expensePayload={cash_account_id:cash.id,amount:12.5,category:"office",description:"HTTP harcama talebi",approval_mode:"request"};
  assert.equal((await rpc("createExpense",{cookie:finance,data:expensePayload})).status,200);
  const [requested]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.Expense.filter({description:expensePayload.description}),path);
  assert.equal(requested.status,"pending_approval");
  const decision={id:requested.id,action:"approve",reason:"Kabul belgesi kontrol edildi"};
  assert.equal((await rpc("decideExpense",{cookie:finance,data:decision})).status,403);
  assert.equal((await rpc("decideExpense",{cookie:executive,data:decision})).status,200);
  assert.equal((await rpc("postApprovedExpense",{cookie:executive,data:{id:requested.id}})).status,403);
  assert.equal((await rpc("postApprovedExpense",{cookie:finance,data:{id:requested.id}})).status,200);
  const policy={enabled:true,base_version:0,reason:"HTTP gider blokajı"};
  assert.equal((await rpc("changeExpenseBudgetPolicy",{cookie:finance,data:policy})).status,403);
  assert.equal((await rpc("changeExpenseBudgetPolicy",{cookie:executive,data:policy})).status,200);
  const scoped=await inTransaction(async db=>{
    const store=companyStore(db,{id:alpha,company_id:"alpha"},{writable:true});
    const [department]=await store.entities.Department.filter({code:"HTTP-DEP"});
    const center=await store.entities.CostCenter.create({code:"HTTP-R37",name:"HTTP masraf merkezi",department_id:department.id});
    await store.entities.BudgetRevision.create({month:budgetMonth,center_id:center.id,account_code:"770",revision:1,amount:20,status:"approved"});
    return center.id;
  },path);
  const scopedExpense={...expensePayload,description:"HTTP R37 rezervasyonu",center_id:scoped,expense_date:budgetMonth+"-05"};
  assert.equal((await rpc("createExpense",{cookie:finance,data:scopedExpense})).status,200);
  await rpc("createExpense",{cookie:finance,data:{...scopedExpense,approval_mode:"direct",description:"HTTP blokaj testi"}});
  const matches=()=>inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.Expense.filter({center_id:scoped}),path);
  const reservations=await matches();
  assert.equal(reservations.length,1);
  assert.equal(reservations[0].status,"pending_approval");
  const cancellation={id:reservations[0].id,reason:"HTTP rezervasyonu iptal edildi"};
  assert.equal((await rpc("cancelExpense",{cookie:executive,data:cancellation})).status,403);
  assert.equal((await rpc("cancelExpense",{cookie:finance,data:cancellation})).status,200);
  assert.equal((await matches())[0].status,"cancelled");
  assert.equal((await rpc("createExpense",{cookie:finance,data:{...scopedExpense,approval_mode:"direct"}})).status,200);
  assert.equal((await rpc("prepareProductionExpenseAccounts",{cookie:finance})).status,403);
  assert.equal((await rpc("prepareProductionExpenseAccounts",{cookie:admin})).status,200);
  assert.equal((await rpc("refundAccounts",{method:"GET",cookie:sales})).status,403);
  assert.equal((await rpc("refundAccounts",{method:"GET",cookie:admin})).status,200);
  assert.equal((await rpc("returnPurchaseInvoice",{cookie:sales,data:{id:note.id,line_index:0,qty:1,reference:"HTTP-RETURN"}})).status,403);
  assert.equal((await rpc("settlePurchaseReturn",{cookie:sales,data:{id:note.id,refund_account_id:note.id,refund_reference:"HTTP-REFUND"}})).status,403);
  assert.equal((await rpc("correctSalesReturn",{cookie:sales,data:{id:note.id,reference:"HTTP-CR",reason:"Yetki kontrolü"}})).status,403);
  assert.equal((await rpc("settleInvoiceCurrency",{cookie:sales,data:{id:note.id,kind:"sale",account_id:note.id,foreign_amount:10,exchange_rate:30,reference:"HTTP-FX"}})).status,403);
  assert.equal((await rpc("valueForeignInvoice",{cookie:sales,data:{id:note.id,kind:"sale",exchange_rate:32,reference:"HTTP-VALUE"}})).status,403);
  assert.equal((await rpc("matchBankAccount",{cookie:sales,data:{account_id:note.id}})).status,403);
  assert.equal((await rpc("valueForeignBatch",{cookie:sales,data:{currency:"USD",exchange_rate:32,reference:"HTTP-KUR"}})).status,403);
  const previousDay=addDays(istanbulToday(),-1);
  await inTransaction(async db=>{
    const store=companyStore(db,{id:alpha,company_id:"alpha"},{writable:true});
    const [bank]=await store.entities.CashAccount.filter({kind:"bank"});
    await postForeignCashImpl(store,{account_id:bank.id,currency:"USD",direction:"in",foreign_amount:10,exchange_rate:30,
      reference:"HTTP-BANK-BATCH",movement_date:previousDay,counter_code:"120",description:"Kabul banka hareketi"});
  },path);
  const valueBatch={currency:"USD",exchange_rate:32,reference:"HTTP-KUR",valuation_date:previousDay};
  const postedBatch=await rpc("valueForeignBatch",{cookie:admin,data:valueBatch});
  assert.equal(postedBatch.status,200);
  const [confirmedBatch]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.ForeignValuationBatch.list(),path);
  assert.equal(confirmedBatch.positions[0].difference,20);
  assert.equal(confirmedBatch.valuation_date,previousDay);
  assert(confirmedBatch.journal_no && confirmedBatch.reversal_journal_no);
  const isolatedBatch=await rpc("listRecords",{method:"GET",cookie:other,data:{entity:"ForeignValuationBatch"}});
  assert.equal(isolatedBatch.status,200);
  assert.doesNotMatch(await isolatedBatch.text(),/HTTP-KUR/);
  assert.equal((await rpc("billProgress",{cookie:sales,data:{id:note.id,acceptance_date:istanbulToday(),
    acceptance_reference:"HTTP-KABUL",vat_rate:20,ordinary_vat:"confirmed"}})).status,403);
  const claimId=await inTransaction(async db=>{
    const store=companyStore(db,{id:alpha,company_id:"alpha"},{writable:true});
    const project=await store.entities.Project.create({name:"HTTP Proje",party_id:ids.party,contract_amount:1000,status:"active"});
    return (await store.entities.ProjectProgress.create({project_id:project.id,reference:"HTTP-HAK",description:"HTTP hizmeti",
      date:istanbulToday(),status:"certified",amount:100})).id;
  },path);
  const billPayload={id:claimId,acceptance_date:istanbulToday(),acceptance_reference:"HTTP-KABUL",vat_rate:20,ordinary_vat:"confirmed"};
  assert.equal((await rpc("billProgress",{cookie:admin,data:billPayload})).status,200);
  const [projectInvoice]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.SalesInvoice.filter({project_progress_id:claimId}),path);
  assert.equal(projectInvoice.total_gross,120);
  const operator=await login("operator@a.test");
  const qualityId=await inTransaction(async db=>{
    const store=companyStore(db,{id:alpha,company_id:"alpha"},{writable:true});
    const product=await store.entities.Product.create({name:"Kontrollü mamul",code:"KALITE-HTTP",is_active:true});
    const bom=await store.entities.BillOfMaterials.create({product_id:product.id,output_qty:1,
      lines:[{product_id:ids.product,product_name:"Kabul ürünü",qty:1}]});
    return (await store.entities.WorkOrder.create({doc_no:"WO-HTTP",product_id:product.id,warehouse_id:ids.warehouse,
      bom_id:bom.id,status:"in_progress",qty:1,operator_id:operatorId,quality_required:true})).id;
  },path);
  assert.equal((await rpc("changeWork",{cookie:operator,data:{id:qualityId,action:"complete",accepted_qty:1,rejected_qty:0}})).status,200);
  const review={id:qualityId,decision:"approve"};
  assert.equal((await rpc("reviewQuality",{cookie:operator,data:review})).status,403);
  assert.equal((await rpc("reviewQuality",{cookie:admin,data:review})).status,200);
  const work=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.WorkOrder.get(qualityId),path);
  assert.equal(work.status,"completed");
  assert.equal(work.accepted_qty,1);

  const mfaSession=await login("mfa@a.test");
  assert.equal((await rpc("editMfa",{cookie:mfaSession,data:{action:"begin",password}})).status,200);
  const pending=await inSnapshot(db=>db.prepare("SELECT pending_mfa_secret FROM users WHERE id=?").get(mfaId),path);
  const enabledMfa=await rpc("editMfa",{cookie:mfaSession,data:{action:"enable",password,code:totp(pending.pending_mfa_secret)}});
  assert.equal(enabledMfa.status,200);
  assert.equal(enabledMfa.headers.get("cache-control"),"no-store");
  const recovery=(await enabledMfa.text()).match(/(?:[0-9A-F]{6}-){3}[0-9A-F]{6}/)?.[0];
  assert(recovery,"MFA kurtarma kodu yanıtı bulunamadı.");
  const firstRecovery=await rpc("signIn",{data:{email:"mfa@a.test",password,code:recovery}});
  assert(firstRecovery.headers.get("set-cookie")?.includes("efe_session"));
  const repeatedRecovery=await rpc("signIn",{data:{email:"mfa@a.test",password,code:recovery}});
  assert(!repeatedRecovery.headers.has("set-cookie"));
  assert.equal((await rpc("postVatClose",{cookie:sales,data:{month:"2025-12",reference:"HTTP-KDV"}})).status,403);
  assert.equal((await rpc("postVatClose",{cookie:admin,data:{month:"2025-12",reference:"HTTP-KDV"}})).status,200);
  const [vatClose]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.VatClose.list(),path);
  assert.equal(vatClose.month,"2025-12");
  assert.equal((await fetch(host+"/muhasebe/kdv-kapanisi",{headers:{cookie:admin},redirect:"manual"})).status,200);
  const acquired=await rpc("createFixedAsset",{cookie:admin,data:{name:"Kabul makinesi",category:"machinery",acquisition_date:"2024-06-01",
    acquisition_cost:1200,vat_rate:0,useful_life_years:3,depreciation_method:"annual_declining",statutory_reference:"Test cetvel maddesi"}});
  assert.equal(acquired.status,200);
  const [machine]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.FixedAsset.list(),path);
  assert.equal((await rpc("depreciateAsset",{cookie:admin,data:{id:machine.id,upto:"2024-12-31"}})).status,200);
  assert.equal((await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.FixedAsset.get(machine.id),path)).accumulated_depreciation,600);
  const correction={month:"2025-12",reference:"HTTP-KDV-DUZ",reason:"Test dönem düzeltmesi"};
  assert.equal((await rpc("reopenVatClose",{cookie:sales,data:correction})).status,403);
  assert.equal((await rpc("reopenVatClose",{cookie:admin,data:correction})).status,200);
  const [reopened]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.VatClose.list(),path);
  assert.equal(reopened.status,"reopened");
  const schedule={schedule_code:"HTTP-CETVEL",description:"Kabul satırı",category:"machinery",valid_from:"2020-01-01",
    useful_life_years:4,normal_rate:25,source_reference:"Sentetik kabul kaynağı"};
  assert.equal((await rpc("createAssetSchedule",{cookie:sales,data:schedule})).status,403);
  assert.equal((await rpc("createAssetSchedule",{cookie:admin,data:schedule})).status,200);
  assert.equal((await rpc("listRecords",{method:"GET",cookie:admin,data:{entity:"AssetSchedule"}})).status,200);
  const carInput={name:"Kabul otomobili",category:"vehicle",acquisition_date:"2022-10-20",acquisition_cost:120000,
    useful_life_years:5,depreciation_method:"passenger_prorata",statutory_reference:"Sentetik kabul kaynağı"};
  assert.equal((await rpc("createFixedAsset",{cookie:admin,data:carInput})).status,200);
  const [vehicle]=await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.FixedAsset.filter({name:carInput.name}),path);
  assert.equal((await rpc("depreciateAsset",{cookie:admin,data:{id:vehicle.id,upto:"2022-12-31"}})).status,200);
  assert.equal((await inSnapshot(db=>companyStore(db,{id:alpha,company_id:"alpha"}).entities.FixedAsset.get(vehicle.id),path)).accumulated_depreciation,6000);
  const routeTree=readFileSync("src/routeTree.gen.ts","utf8");
  for (const [entity,route] of [["PurchaseReturn","/satin-alma/iadeler"],["ForeignMovement","/doviz"],["ForeignValuationBatch","/muhasebe/doviz-degerleme"]]) {
    assert.equal((await rpc("listRecords",{method:"GET",cookie:admin,data:{entity}})).status,200);
    assert(routeTree.includes(route), "Üretilen rota kaydı eksik: "+route);
    assert.equal((await fetch(host+route,{headers:{cookie:admin},redirect:"manual"})).status,200);
  }
  assert.equal((await rpc("getAdminAccounts",{method:"GET",cookie:sales})).status,403);
  assert.equal((await rpc("getCapacity",{method:"GET",cookie:dealer,data:"2026-12-02"})).status,403);
  assert.equal((await rpc("updateAdminAccount",{cookie:admin,data:{id:salesId,locked:true,roles:["sales"]}})).status,200);
  assert.equal((await rpc("listRecords",{method:"GET",cookie:sales,data:{entity:"Product"}})).status,401);
  const boss=await addUser({email:"r67-admin@fixture.test",password,companyId:"r67",companyName:"Bayi kabul",fullName:"Yetkili",role:"admin"},path);
  const member=await addUser({email:"r67-dealer@fixture.test",password,companyId:"r67",companyName:"Bayi kabul",fullName:"Bayi",role:"dealer"},path);
  const peer=await addUser({email:"r67-other@fixture.test",password,companyId:"r67",companyName:"Bayi kabul",fullName:"Diğer bayi",role:"dealer"},path);
  const managerCookie=await login("r67-admin@fixture.test"),memberCookie=await login("r67-dealer@fixture.test"),peerCookie=await login("r67-other@fixture.test");
  const result=async(name,cookie,data,method="POST")=>{
    const response=await rpc(name,{method,cookie,data});
    const payload=await response.json();
    assert.equal(response.status,200,name);
    return fromCrossJSON(payload,{refs:new Map()}).result;
  };
  const fixture=await inTransaction(async db=>{
    const actor={id:boss,company_id:"r67",role:"admin"},s=companyStore(db,actor,{writable:true});
    const customer=await s.entities.Party.create({code:"R67-D",legal_name:"Bayi",party_type:"customer",is_active:true,credit_limit:50});
    const product=await s.entities.Product.create({code:"R67-P",name:"Bayi ürünü",vat_rate:20,selling_price:60,is_active:true});
    const [wh]=await s.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(s,actor,{warehouse_id:wh.id,product_id:product.id,qty:2,unit_cost:10,lot_no:"R67-LOT",movement_type:"goods_receipt"});
    return {customer,product};
  },path);
  for(const user_id of [member,peer])await result("configureDealer",managerCookie,{user_id,party_id:fixture.customer.id});
  await result("saveDealerPrice",managerCookie,{party_id:fixture.customer.id,product_id:fixture.product.id,unit_price:40});
  const cart=[{product_id:fixture.product.id,qty:2,expected_price:40}];
  const dealerSale=await result("submitDealerOrder",memberCookie,cart);
  assert.equal(dealerSale.status,"pending_approval");
  const risk=async()=>(await result("dealerHome",memberCookie,{summary:true},"GET")).credit;
  assert.deepEqual(await risk(),{limit:50,available:-46,orders:96,invoices:0});
  const historyArgs={search:dealerSale.doc_no,offset:0};
  assert.equal((await result("dealerOrderHistory",peerCookie,{...historyArgs,party_id:fixture.customer.id,user_id:member},"GET")).total,0);
  assert.equal((await result("dealerOrderHistory",memberCookie,historyArgs,"GET")).total,1);
  assert.equal((await rpc("orderAction",{cookie:memberCookie,data:{id:dealerSale.id,action:"approve"}})).status,403);
  await result("orderAction",managerCookie,{id:dealerSale.id,action:"approve"});
  const overbook=await rpc("submitDealerOrder",{cookie:memberCookie,data:cart});
  assert.match(await overbook.text(),/Yetersiz stok/);
  await result("deliverOrder",managerCookie,{id:dealerSale.id});
  await result("orderAction",managerCookie,{id:dealerSale.id,action:"invoice"});
  assert.deepEqual(await risk(),{limit:50,available:-46,orders:0,invoices:96});
  assert.equal((await result("dealerOrderHistory",memberCookie,historyArgs,"GET")).rows[0].status,"invoiced");
  const docs=await result("dealerDocuments",memberCookie,{id:dealerSale.id},"GET");
  assert.deepEqual([docs.deliveries.length,docs.deliveries[0].qty,docs.invoices.length,docs.invoices[0].gross],[1,2,1,96]);
  const denied=await rpc("dealerDocuments",{cookie:peerCookie,method:"GET",data:{id:dealerSale.id}});
  assert.match(await denied.text(),/Sipariş bulunamadı/);
  t.diagnostic("Bayiye özel fiyat, kredi aşımı, bağımsız onay, rezervasyonun ikinci siparişi engellemesi, sevk ve 96 TL cari fatura HTTP üzerinden doğrulandı.");

  // Separate company so finance fixtures do not alter any earlier acceptance totals.
  const r92Id=await addUser({email:"r92-finance@fixture.test",password,companyId:"r92",companyName:"Finans kabul",fullName:"Yetkili",role:"finance"},path);
  const r92Cookie=await login("r92-finance@fixture.test");
  const r92Accounts=await inSnapshot(db=>companyStore(db,{id:r92Id,company_id:"r92"}).entities.CashAccount.filter(),path);
  const r92Bank=r92Accounts.find(a=>a.kind==="bank"),r92Cash=r92Accounts.find(a=>a.kind==="cash"),r92Day=istanbulToday();
  await result("postCash",r92Cookie,{account_id:r92Bank.id,direction:"in",amount:100.25,
    movement_date:r92Day,counter_code:"120",description:"R92 sentetik tahsilat"});
  const r92Transfer=await result("transferCashAccounts",r92Cookie,{from_id:r92Bank.id,to_id:r92Cash.id,
    movement_date:r92Day,amount:40.15,reference:"R92-VIRMAN",description:"R92 sentetik virman"});
  assert.ok(r92Transfer.source_id);
  const r92Reverse=await result("reverseCashAccountsTransfer",r92Cookie,{original_reference:"R92-VIRMAN",
    movement_date:r92Day,reference:"R92-GERI",description:"R92 gerçekleşen geri dönüş"});
  assert.notEqual(r92Reverse.source_id,r92Transfer.source_id);
  const r92Moves=await inSnapshot(db=>companyStore(db,{id:r92Id,company_id:"r92"}).entities.CashMovement.filter({account_id:r92Bank.id}),path);
  assert.equal(r92Moves.length,3);
  for(const m of r92Moves){
    const l=await result("addBankLine",r92Cookie,{account_id:r92Bank.id,date:r92Day,direction:m.direction,
      amount:m.amount,external_key:"EXT-"+m.doc_no,currency:"TRY"});
    await result("matchBankLine",r92Cookie,{id:l.id,movement_id:m.id});
  }
  const r92Report=await result("getBankPeriodReconciliation",r92Cookie,{account_id:r92Bank.id,from:r92Day,to:r92Day,
    reference:"R92-EKSTRE",opening:0,closing:100.25,expected_count:3});
  assert.equal(r92Report.numericallyEqual,true);
  assert.equal(r92Report.matched,3);
  const r92Budget=await result("getCashBudget",r92Cookie,r92Day.slice(0,7),"GET");
  assert.deepEqual([r92Budget.net.cash_actual_in,r92Budget.net.cash_actual_out,r92Budget.net.cash_transfer_volume],[100.25,0,80.30]);
  t.diagnostic("R92 ayrı şirket: tahsilat, virman, geri dönüş, üç banka eşleşmesi ve nakit bütçesi zinciri.");

});
