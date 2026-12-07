import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync,rmSync,existsSync,readFileSync,writeFileSync,readdirSync,statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { openDatabase } from "../src/lib/database.server.js";
import { createBackup,restoreBackup,verifySqlite } from "../src/lib/backup.server.js";
const CURRENT_SCHEMA=60;
function fixture(t, version){
  const dir=mkdtempSync(join(tmpdir(),"efe-safe-backup-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const source=join(dir,"source.sqlite");
  const db=version ? new DatabaseSync(source) : openDatabase(source);
  if (version) {
    for (const file of readdirSync("migrations").filter(name => /^\d+_.+\.sql$/.test(name)).sort()) {
      const target = Number(file.split("_")[0]);
      if (target > version) break;
      db.exec(readFileSync(join("migrations", file), "utf8"));
      db.exec("PRAGMA user_version=" + target);
    }
  }
  db.prepare("INSERT INTO companies VALUES(?,?)").run("demo","Sentetik şirket");
  t.after(()=>db.close());
  return {dir,source,db};
}
test("054 yedeği güncel şemaya yükselir, eski kayıtları ve lojistik indeksleri korur",async t=>{
  const {dir,source,db}=fixture(t,54);
  const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
  insert.run("demo","Vehicle","legacy-vehicle","2026-01-01","2026-01-01",JSON.stringify({code:"OLD",plate:"34 OLD 034",is_active:true}));
  const before=db.prepare("SELECT * FROM records ORDER BY id").all();
  const saved=join(dir,"v54.sqlite"),restored=join(dir,"v55.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,54);
  await restoreBackup(saved,restored);
  const upgraded=openDatabase(restored);
  try{
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records ORDER BY id").all(),before);
    for(const name of ["vehicle_code_company_unique","vehicle_plate_company_unique","driver_code_company_unique","distribution_route_code_company_unique","distribution_route_stop_sequence_unique"])
      assert.equal(upgraded.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name=?").get(name)?.name,name);
    const add=upgraded.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    add.run("demo","Vehicle","v1","2026-01-01","2026-01-01",JSON.stringify({code:"V1",plate:"06 AB 006"}));
    assert.throws(()=>add.run("demo","Vehicle","v2","2026-01-01","2026-01-01",JSON.stringify({code:"V2",plate:"06-AB-006"})),/UNIQUE/);
    upgraded.prepare("INSERT INTO companies VALUES(?,?)").run("other","Diğer şirket");
    add.run("other","Vehicle","v3","2026-01-01","2026-01-01",JSON.stringify({code:"V3",plate:"06 AB 006"}));
    const addStop=upgraded.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    addStop.run("demo","DistributionRouteStop","stop-1","2026-01-01","2026-01-01",JSON.stringify({route_id:"route-1",sequence:1}));
    assert.throws(()=>addStop.run("demo","DistributionRouteStop","stop-2","2026-01-01","2026-01-01",JSON.stringify({route_id:"route-1",sequence:1})),/UNIQUE/);
    addStop.run("other","DistributionRouteStop","stop-3","2026-01-01","2026-01-01",JSON.stringify({route_id:"route-1",sequence:1}));
  }finally{upgraded.close();}
});
test("Yedek açık WAL verisini içerir; ayrı geri yükleme ve üzerine yazmama",async t=>{
  const {dir,source,db}=fixture(t);
  const saved=join(dir,"snapshot.sqlite"),restored=join(dir,"restore.sqlite");
  const meta=await createBackup(source,saved);
  assert.equal(meta.schemaVersion, CURRENT_SCHEMA);
  assert.equal(statSync(saved).mode&0o777,0o600);
  db.prepare("INSERT INTO companies VALUES(?,?)").run("new","Sonraki veri");
  await restoreBackup(saved,restored);
  const copy=new DatabaseSync(restored,{readOnly:true});
  try{assert.equal(copy.prepare("SELECT count(*) AS n FROM companies").get().n,1);}finally{copy.close();}
  assert.equal(db.prepare("SELECT count(*) AS n FROM companies").get().n,2);
  await assert.rejects(restoreBackup(saved,source),/kullanılmamış/);
  assert.equal(verifySqlite(restored).schemaVersion, CURRENT_SCHEMA);
});
test("AES-GCM yedek, yanlış parola ve değiştirilmiş içeriği reddeder; hedef ve geçici dosya bırakmaz",async t=>{
  const {dir,source}=fixture(t);
  const encrypted=join(dir,"backup.efebak"),restored=join(dir,"restore.sqlite"),tampered=join(dir,"tampered.efebak"),wrong=join(dir,"wrong.sqlite");
  const password="synthetic-example-long-password";
  await createBackup(source,encrypted,{password});
  assert.equal(readFileSync(encrypted).subarray(0,8).toString(),"EFEBAK01");
  assert(!readFileSync(encrypted).includes(Buffer.from("Sentetik şirket")));
  await assert.rejects(restoreBackup(encrypted,wrong,{password:"incorrect-long-password"}));
  assert(!existsSync(wrong));
  const data=readFileSync(encrypted);data[40]^=1;writeFileSync(tampered,data);
  await assert.rejects(restoreBackup(tampered,wrong,{password}));
  assert(!existsSync(wrong));
  await restoreBackup(encrypted,restored,{password});
  assert.equal(verifySqlite(restored).schemaVersion, CURRENT_SCHEMA);
  assert.equal(statSync(restored).mode&0o777,0o600);
  assert(!readdirSync(dir).some(name=>name.startsWith(".efe-backup-")));
});

test("021 şema yedeği kaynakta yükseltme yapmaz; 022 vardiya geçişi eski kaydı korur",async t=>{
  const {dir,source,db}=fixture(t, 21);
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo","CapacityDay","legacy","2026-01-01","2026-01-01",JSON.stringify({center_id:"center",date:"2026-01-01",start_minute:480,end_minute:720,center_name:"Eski"}));
  const saved=join(dir,"v21.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,21);
  assert.equal(db.prepare("PRAGMA user_version").get().user_version,21);
  const copy=openDatabase(saved);
  try{
    assert.equal(copy.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(copy.prepare("SELECT id FROM records WHERE entity='CapacityDay'").get().id,"legacy");
    const add=copy.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    const values={center_id:"center",date:"2026-01-01",start_minute:780,end_minute:960,center_name:"Eski"};
    assert.throws(()=>add.run("demo","CapacityDay","duplicate","2026-01-01","2026-01-01",JSON.stringify({...values,shift_no:1})),/UNIQUE/);
    add.run("demo","CapacityDay","next","2026-01-01","2026-01-01",JSON.stringify({...values,shift_no:2}));
    assert.equal(copy.prepare("SELECT count(*) AS n FROM records WHERE entity='CapacityDay'").get().n,2);
  }finally{copy.close();}
});

test('025 yedeği 026 sayım tekilliğine yükselir; kaynak ve eski ürün değişmez',async t=>{
  const {dir,source,db}=fixture(t, 25);
  db.prepare('INSERT INTO records VALUES(?,?,?,?,?,?)').run('demo','Product','legacy-product','2026-01-01','2026-01-01',JSON.stringify({code:'LEG',name:'Eski ürün'}));
  const saved=join(dir,'v25.sqlite');assert.equal((await createBackup(source,saved)).schemaVersion,25);
  const copy=openDatabase(saved);
  try{
    assert.equal(copy.prepare('PRAGMA user_version').get().user_version, CURRENT_SCHEMA);
    assert.equal(copy.prepare("SELECT json_extract(data,'$.name') name FROM records WHERE id='legacy-product'").get().name,'Eski ürün');
    const insert=copy.prepare('INSERT INTO records VALUES(?,?,?,?,?,?)');
    const add=(id,status)=>insert.run('demo','StockCount',id,'2026-01-01','2026-01-01',JSON.stringify({warehouse_id:'W',status}));
    add('a','draft');assert.throws(()=>add('b','submitted'),/UNIQUE/);add('c','approved');
    assert.equal(db.prepare('PRAGMA user_version').get().user_version,25);
    assert.equal(db.prepare("SELECT count(*) n FROM records WHERE entity='StockCount'").get().n,0);
  }finally{copy.close();}
});

test("026 yedeği 027 bütçe indekslerine yükselir; eski personel ve yevmiye aynen kalır", async t => {
  const { dir, source, db } = fixture(t, 26);
  const insert = db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
  insert.run("demo", "Personnel", "legacy-worker", "2026-01-01", "2026-01-01", '{"department":"Depo"}');
  insert.run("demo", "PayrollDraft", "legacy-payroll", "2026-01-01", "2026-01-01", '{"personnel_id":"legacy-worker","month":"2026-01","net":100}');
  insert.run("demo", "JournalEntry", "legacy-journal", "2026-01-01", "2026-01-01", '{"lines":[{"account_code":"770","debit":100}]}');
  const before = db.prepare("SELECT * FROM records ORDER BY id").all();
  const saved = join(dir, "v26.sqlite");
  assert.equal((await createBackup(source, saved)).schemaVersion, 26);
  const restored = join(dir, "restored.sqlite");
  await restoreBackup(saved, restored);
  const copy = openDatabase(restored);
  try {
    assert.equal(copy.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.deepEqual(copy.prepare("SELECT * FROM records ORDER BY id").all(), before);
    const add = copy.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    add.run("demo", "Department", "a", "2026-01-01", "2026-01-01", '{"code":"DEP"}');
    assert.throws(() => add.run("demo", "Department", "b", "2026-01-01", "2026-01-01", '{"code":"DEP"}'), /UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version, 26);
    assert.deepEqual(db.prepare("SELECT * FROM records ORDER BY id").all(), before);
  } finally { copy.close(); }
});

test("027 yedeği 028 dönem olaylarına yükselir; mevcut onaylı bütçe ve kaynak değişmez", async t => {
  const { dir, source, db } = fixture(t, 27);
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo", "BudgetRevision", "legacy-budget", "2026-01-01", "2026-01-01", '{"month":"2026-01","center_id":"C","account_code":"770","revision":1,"status":"approved","amount":100}');
  const before = db.prepare("SELECT * FROM records").all();
  const saved = join(dir, "v27.sqlite");
  assert.equal((await createBackup(source, saved)).schemaVersion, 27);
  const copy = openDatabase(saved);
  try {
    assert.equal(copy.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.deepEqual(copy.prepare("SELECT * FROM records").all(), before);
    const insert = copy.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    const add = id => insert.run("demo", "BudgetPeriodEvent", id, "2026-01-01", "2026-01-01", '{"month":"2026-01","version":1,"locked":true}');
    add("one"); assert.throws(() => add("duplicate"), /UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version, 27);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(), before);
  } finally { copy.close(); }
});

test("028 yedeği 029 seri indeksine yükselir ve eski SER lotu atama almaz",async t=>{
  const {dir,source,db}=fixture(t,28);
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo","StockMovement","old-lot","2026-01-01","2026-01-01",
    '{"product_id":"p","lot_no":"SER-OLD","qty":3}');
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"v28.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,28);
  const upgraded=openDatabase(saved);
  try{
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    assert.equal(upgraded.prepare("SELECT name FROM sqlite_master WHERE name='stock_movement_serial_lot'").get().name,"stock_movement_serial_lot");
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,28);
  }finally{upgraded.close();}
});

test("029 → 030 geçişi eski gider ve seri kaydını değiştirmez, yeni tekillikleri uygular", async t => {
  const { dir, source, db } = fixture(t, 29);
  const insert = (conn, company, entity, id, data) => conn.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run(company, entity, id, "2026-12-01", "2026-12-01", JSON.stringify(data));
  insert(db, "demo", "Expense", "legacy-expense", { status: "approved", amount: 12.34 });
  insert(db, "demo", "StockMovement", "legacy-serial", { serial_no: "S1", lot_no: "SER-S1", qty: 1 });
  const before = db.prepare("SELECT * FROM records").all();
  const saved = join(dir, "r36-backup.sqlite");
  assert.equal((await createBackup(source, saved)).schemaVersion, 29);
  const upgraded = openDatabase(saved);
  try {
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(upgraded.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(), before);
    insert(upgraded, "demo", "ExpenseBudgetPolicy", "policy-1", { version: 1, enabled: true });
    assert.throws(() => insert(upgraded, "demo", "ExpenseBudgetPolicy", "duplicate", { version: 1 }), /UNIQUE/);
    const allocation = { expense_id: "legacy-expense", status: "posted" };
    insert(upgraded, "demo", "ProductionCostAllocation", "cost-1", allocation);
    assert.throws(() => insert(upgraded, "demo", "ProductionCostAllocation", "cost-2", allocation), /UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version, 29);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(), before);
  } finally { upgraded.close(); }
});

test("030 → 031 eski tam maliyet bağlantısını korur, farklı iş emrine kısmi bağlantı indeksini açar", async t=>{
  const {dir,source,db}=fixture(t,30);
  const insert=(conn,id,data)=>conn.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo","ProductionCostAllocation",id,"2026-12-01","2026-12-01",JSON.stringify(data));
  const row={expense_id:"expense",order_id:"order1",amount:100,status:"posted"};
  insert(db,"old",row);
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"r37-backup.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,30);
  const upgraded=openDatabase(saved);
  try{
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(upgraded.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    assert.throws(()=>insert(upgraded,"duplicate",row),/UNIQUE/);
    insert(upgraded,"cancelled",{...row,status:"cancelled"});
    insert(upgraded,"other-order",{...row,order_id:"order2",status:"pending"});
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,30);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(),before);
  }finally{upgraded.close();}
});

test("031 → 032 alış fatura kayıtlarını korur ve mal kabul grubu tekrarını engeller", async t => {
  const { dir, source, db } = fixture(t, 31);
  const insert = (connection, id, data) => connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo", "PurchaseInvoice", id, "2026-12-01", "2026-12-01", JSON.stringify(data));
  const order = { order_id: "original-order", total_net: 15 };
  insert(db, "original", order);
  const before = db.prepare("SELECT * FROM records").all();
  const backup = join(dir, "r38-backup.sqlite");
  assert.equal((await createBackup(source, backup)).schemaVersion, 31);
  const updated = openDatabase(backup);
  try {
    assert.equal(updated.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(updated.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    assert.deepEqual(updated.prepare("SELECT * FROM records").all(), before);
    assert.throws(() => insert(updated, "duplicate-original", order), /UNIQUE/);
    insert(updated, "partial-1", { order_id: "new-order", receipt_batch: 1 });
    insert(updated, "partial-2", { order_id: "new-order", receipt_batch: 2 });
    assert.throws(() => insert(updated, "duplicate-batch", { order_id: "new-order", receipt_batch: 1 }), /UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version, 31);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(), before);
  } finally {
    updated.close();
  }
});

test("032 → 033 kaynak siparişini korur ve politika sürümünü şirket içinde tekilleştirir", async t => {
  const { dir, source, db } = fixture(t, 32);
  const insert = (connection, company, entity, id, data) => connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run(company, entity, id, "2026-12-01", "2026-12-01", JSON.stringify(data));
  insert(db, "demo", "PurchaseOrder", "legacy", { status: "approved", total_net: 100 });
  const before = db.prepare("SELECT * FROM records").all();
  const saved = join(dir, "r40-backup.sqlite");
  assert.equal((await createBackup(source, saved)).schemaVersion, 32);
  const updated = openDatabase(saved);
  try {
    assert.equal(updated.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(updated.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    assert.deepEqual(updated.prepare("SELECT * FROM records").all(), before);
    updated.prepare("INSERT INTO companies VALUES(?,?)").run("other", "Sentetik ikinci şirket");
    insert(updated, "demo", "PurchaseBudgetPolicy", "v1", { version: 1, enabled: true });
    insert(updated, "other", "PurchaseBudgetPolicy", "v1", { version: 1, enabled: false });
    assert.throws(() => insert(updated, "demo", "PurchaseBudgetPolicy", "duplicate", { version: 1 }), /UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version, 32);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(), before);
  } finally {
    updated.close();
  }
});

test("033 → 034 eski puantajı korur ve fazla mesaiyi şirket, personel ve gün bazında tekilleştirir", async t => {
  const {dir,source,db}=fixture(t,33);
  const insert=(conn,company,entity,id,record)=>conn.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run(company,entity,id,"2026-12-01","2026-12-01",JSON.stringify(record));
  insert(db,"demo","Attendance","legacy",{personnel_id:"worker",date:"2026-12-01",minutes:480});
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"r44.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,33);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(upgraded.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    const base={personnel_id:"worker",date:"2026-12-01"};
    insert(upgraded,"demo","OvertimeRequest","old",{...base,status:"rejected"});
    insert(upgraded,"demo","OvertimeRequest","pending",{...base,status:"pending"});
    assert.throws(()=>insert(upgraded,"demo","OvertimeRequest","double",{...base,status:"approved"}),/UNIQUE/);
    upgraded.prepare("INSERT INTO companies VALUES(?,?)").run("other","Sentetik şirket");
    insert(upgraded,"other","OvertimeRequest","pending",{...base,status:"pending"});
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,33);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(),before);
  } finally {
    upgraded.close();
  }
});

test("034 → 035 alış tablosu indeksini ekler ve eski siparişi korur", async t => {
  const {dir,source,db}=fixture(t,34);
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo","PurchaseOrder","old","2026-12-01","2026-12-01",'{"doc_no":"PO-OLD"}');
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"r45-stage.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,34);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version, CURRENT_SCHEMA);
    assert.equal(upgraded.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    const plan=upgraded.prepare(`EXPLAIN QUERY PLAN SELECT id,data FROM records WHERE company_id=? AND entity=?
      AND entity IN ('PurchaseOrder','PurchaseInvoice','PurchaseReturn') ORDER BY created_date DESC,id ASC LIMIT 50`)
      .all("demo","PurchaseOrder").map(row=>row.detail).join(" ");
    assert.match(plan,/purchase_grid_recent/);
    assert.doesNotMatch(plan,/TEMP B-TREE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,34);
  } finally {
    upgraded.close();
  }
});

test("Güncelleme provası adayı doğrular ve hatalı hedefte ayrı geri dönüş üretir", async t => {
  const {dir,source,db}=fixture(t,34);
  const {rehearseUpdate}=await import("../src/lib/update-rehearsal.server.js");
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo","PurchaseOrder","old","2026-12-01","2026-12-01",'{"doc_no":"PO-PROBE"}');
  const good=await rehearseUpdate({source,directory:join(dir,"good"),expectedVersion:CURRENT_SCHEMA});
  assert.deepEqual([good.current,good.version,verifySqlite(good.backup).schemaVersion],[34,CURRENT_SCHEMA,34]);
  const failed=join(dir,"failed");
  await assert.rejects(rehearseUpdate({source,directory:failed,expectedVersion:CURRENT_SCHEMA+1}),/geri dönüş kopyası hazır/);
  assert.equal(verifySqlite(join(failed,"rollback.sqlite")).schemaVersion,34);
  assert.match(readFileSync(join(failed,"rehearsal.jsonl"),"utf8"),/rollback_verified/);
  assert.equal(db.prepare("PRAGMA user_version").get().user_version,34);
  assert.equal(db.prepare("SELECT id FROM records").get().id,"old");
  await assert.rejects(rehearseUpdate({source,directory:join(dir,"good"),expectedVersion:CURRENT_SCHEMA}),/EEXIST/);
});

test("035 → 036 lot karantina tetikleyicisi eski stok kaydını korur",async t=>{
  const {dir,source,db}=fixture(t,35);
  const put=(connection,entity,id,data)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo",entity,id,"2026-12-01","2026-12-01",JSON.stringify(data));
  const lot={product_id:"product",lot_no:"LOT"};
  put(db,"StockMovement","receipt",{...lot,qty:10});
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"r46.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,35);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(verifySqlite(saved).schemaVersion, CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    put(upgraded,"StockHold","hold",{...lot,status:"active"});
    assert.throws(()=>put(upgraded,"StockMovement","issue",{...lot,qty:-1}),/bloke/);
    put(upgraded,"StockMovement","other",{...lot,lot_no:"CLEAR",qty:-1});
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,35);
  } finally {upgraded.close();}
});

test("036 → 037 karantina geçmişini korur ve normal çıkışa kapalı tutar",async t=>{
  const {dir,source,db}=fixture(t,36);
  const data={product_id:"product",lot_no:"L",status:"active"};
  const insert=(connection,entity,id,value)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo",entity,id,"2026-12-01","2026-12-01",JSON.stringify(value));
  insert(db,"StockHold","hold",data);
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"r47.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,36);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(verifySqlite(saved).schemaVersion, CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    assert.throws(()=>insert(upgraded,"StockMovement","issue",{...data,qty:-1}),/bloke/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,36);
  } finally {upgraded.close();}
});

test("037 → 038 bordro kayıtlarını korur, reddedilen taslağın yerine tek etkin taslağa izin verir",async t=>{
  const {dir,source,db}=fixture(t,37);
  const insert=(connection,id,status)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo","PayrollDraft",id,"2026-12-01","2026-12-01",JSON.stringify({personnel_id:"worker",month:"2026-11",status}));
  insert(db,"legacy","draft");
  const saved=join(dir,"r48.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,37);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(verifySqlite(saved).schemaVersion, CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),db.prepare("SELECT * FROM records").all());
    assert.throws(()=>insert(upgraded,"new","draft"),/UNIQUE/);
    upgraded.exec("UPDATE records SET data=json_set(data,'$.status','rejected') WHERE id='legacy'");
    insert(upgraded,"new","draft");
    assert.throws(()=>insert(upgraded,"duplicate","reviewed"),/UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,37);
  } finally {upgraded.close();}
});

test("038 → 039 mevcut karantinayı korur ve belgesiz tasfiyeyi engeller",async t=>{
  const {dir,source,db}=fixture(t,38);
  const lot={product_id:"product",lot_no:"LOT"};
  const insert=(connection,entity,id,data)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo",entity,id,"2026-12-01","2026-12-01",JSON.stringify(data));
  insert(db,"StockHold","hold",{...lot,status:"active"});
  const path=join(dir,"r49.sqlite");
  await createBackup(source,path);
  const upgraded=openDatabase(path);
  try {
    assert.equal(verifySqlite(path).schemaVersion,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),db.prepare("SELECT * FROM records").all());
    assert.throws(()=>insert(upgraded,"StockMovement","out",{...lot,qty:-1,doc_type:"stock_disposal",movement_type:"scrap"}),/bloke/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,38);
  } finally {upgraded.close();}
});

test("039 → 040 denetim kayıtlarını korur ve şirket imleci için indeks kullanır", async t => {
  const {dir,source,db}=fixture(t,39);
  db.exec("INSERT INTO audit_log(company_id,entity,record_id,action,created_date) VALUES('demo','Product','legacy','create','2026-12-01')");
  const path=join(dir,"r50.sqlite");
  await createBackup(source,path);
  const upgraded=openDatabase(path);
  try {
    assert.equal(verifySqlite(path).schemaVersion,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM audit_log").all(),db.prepare("SELECT * FROM audit_log").all());
    const plan=upgraded.prepare("EXPLAIN QUERY PLAN SELECT id FROM audit_log WHERE company_id=? AND id<? ORDER BY id DESC LIMIT 101")
      .all("demo","100").map(row=>row.detail).join(" ");
    assert.match(plan,/audit_log_company_id_desc/);
    assert.doesNotMatch(plan,/TEMP B-TREE/);
  } finally {upgraded.close();}
});

test("040 → 041 önceki blokajı korur ve belgesiz kalite çıkışını engeller",async t=>{
  const {dir,source,db}=fixture(t,40);
  const insert=(connection,entity,id,data)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo",entity,id,"2026-12-01","2026-12-01",JSON.stringify(data));
  const hold={product_id:"product",lot_no:"Q",kind:"quality_pending",status:"active"};
  insert(db,"StockHold","hold",hold);
  const saved=join(dir,"r55.sqlite");
  await createBackup(source,saved);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(verifySqlite(saved).schemaVersion,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),db.prepare("SELECT * FROM records").all());
    assert.throws(()=>insert(upgraded,"StockMovement","fake",{...hold,qty:-1,doc_type:"quality_lot_split",
      movement_type:"quality_split_out",quality_split_id:"fake"}),/bloke/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,40);
  } finally {upgraded.close();}
});

test("041 → 042 mevcut veriyi korur ve kasa başına tek açık oturum uygular",async t=>{
  const {dir,source,db}=fixture(t,41);
  const insert=(connection,id,data)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run("demo","PosSession",id,"2026-12-01","2026-12-01",JSON.stringify(data));
  insert(db,"closed",{cash_account_id:"cash",opened_by:"user",status:"closed"});
  const saved=join(dir,"r56.sqlite");
  await createBackup(source,saved);
  const upgraded=openDatabase(saved);
  try {
    assert.equal(verifySqlite(saved).schemaVersion,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),db.prepare("SELECT * FROM records").all());
    insert(upgraded,"first",{cash_account_id:"cash",opened_by:"user",status:"open"});
    assert.throws(()=>insert(upgraded,"other",{cash_account_id:"cash",opened_by:"second",status:"open"}),/UNIQUE/);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,41);
  } finally {upgraded.close();}
});

test("042 e-belge yedeği 043 arama indekslerine geçer ve asıl XML geri yüklenir",async t=>{
  const {dir,source,db}=fixture(t,42);
  const data=JSON.stringify({invoice_no:"F-501",uuid:"ETTN-501",xml:"<Invoice/>"});
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run("demo","EDocument","draft","2026-12-01","2026-12-01",data);
  const original=join(dir,"r60.sqlite"),candidate=join(dir,"r61.sqlite");
  await createBackup(source,original);
  await restoreBackup(original,candidate);
  const upgraded=openDatabase(candidate);
  try {
    assert.equal(verifySqlite(candidate).schemaVersion,CURRENT_SCHEMA);
    const plan=upgraded.prepare("EXPLAIN QUERY PLAN SELECT id FROM records WHERE company_id=? AND entity='EDocument' AND json_extract(data,'$.uuid')=? COLLATE NOCASE").all("demo","ettn-501");
    assert.match(plan.map(row=>row.detail).join(" "),/edoc_uuid/);
    assert.equal(upgraded.prepare("SELECT data FROM records WHERE id='draft'").get().data,data);
    assert.equal(verifySqlite(original).schemaVersion,42);
  } finally {upgraded.close();}
});

test("053 backup upgrades to current schema while preserving records and audit and enforcing attribute uniqueness",async t=>{
  const {dir,source,db}=fixture(t,53);
  const insert=(connection,company,entity,id,data)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run(company,entity,id,"2026-12-01","2026-12-01",JSON.stringify(data));
  insert(db,"demo","Product","legacy",{code:"P-053",name:"Eski ürün",unit:"adet",is_active:true});
  db.exec("INSERT INTO audit_log(company_id,entity,record_id,action,created_date) VALUES('demo','Product','legacy','create','2026-12-01')");
  const before=db.prepare("SELECT * FROM records").all(),audit=db.prepare("SELECT * FROM audit_log").all();
  const saved=join(dir,"r053.sqlite"),candidate=join(dir,"r054.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,53);
  await restoreBackup(saved,candidate);
  const upgraded=openDatabase(candidate);
  try{
    assert.equal(verifySqlite(candidate).schemaVersion,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    assert.deepEqual(upgraded.prepare("SELECT * FROM audit_log").all(),audit);
    const def={code:"COLOR",name:"Renk",value_type:"choice",options_text:"Mavi",is_active:true,reason:"Sentetik tanım"};
    insert(upgraded,"demo","ProductAttributeDefinition","d1",def);
    assert.throws(()=>insert(upgraded,"demo","ProductAttributeDefinition","d2",def),/UNIQUE/);
    const value={product_id:"legacy",definition_id:"d1",value_type:"choice",value_text:"Mavi",is_active:true,reason:"Sentetik değer"};
    insert(upgraded,"demo","ProductAttributeValue","v1",value);
    assert.throws(()=>insert(upgraded,"demo","ProductAttributeValue","v2",value),/UNIQUE/);
    upgraded.prepare("INSERT INTO companies VALUES(?,?)").run("other","Diğer şirket");
    insert(upgraded,"other","ProductAttributeDefinition","d3",def);
    insert(upgraded,"other","ProductAttributeValue","v3",value);
    assert.equal(verifySqlite(saved).schemaVersion,53);
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,53);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(),before);
  }finally{upgraded.close();}
});

test("057 → 060 araç dönüş, teslimat kanıtı ve rota ziyareti şemasını yükseltir, şirket izolasyonu ve değişmezliği korur",async t=>{
  const {dir,source,db}=fixture(t,57);
  const insert=(connection,company,id,data)=>connection.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
    .run(company,"VehicleReturnCheck",id,"2026-12-07","2026-12-07",JSON.stringify(data));
  insert(db,"demo","old",{manifest_id:"manifest-1",status:"matched"});
  const before=db.prepare("SELECT * FROM records").all();
  const saved=join(dir,"v57.sqlite"),restored=join(dir,"v60.sqlite");
  assert.equal((await createBackup(source,saved)).schemaVersion,57);
  await restoreBackup(saved,restored);
  const upgraded=openDatabase(restored);
  try{
    assert.equal(upgraded.prepare("PRAGMA user_version").get().user_version,CURRENT_SCHEMA);
    assert.deepEqual(upgraded.prepare("SELECT * FROM records").all(),before);
    assert.ok(upgraded.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='delivery_evidence_files'").get());
    assert.ok(upgraded.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='distribution_route_stop_visit_due'").get());
    assert.ok(upgraded.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='distribution_route_day_active'").get());
    assert.throws(()=>insert(upgraded,"demo","duplicate",{manifest_id:"manifest-1",status:"review_required"}),/UNIQUE/);
    upgraded.prepare("INSERT INTO delivery_evidence_files VALUES(?,?,?,?,?,?,?,?,?)")
      .run("photo-a","demo","evidence-a","proof.png","image/png",8,"a".repeat(64),Buffer.from("12345678"),"2026-12-08T00:00:00.000Z");
    assert.throws(()=>upgraded.prepare("UPDATE delivery_evidence_files SET file_name='changed' WHERE id='photo-a'").run(),/değiştirilemez/);
    assert.throws(()=>upgraded.prepare("DELETE FROM delivery_evidence_files WHERE id='photo-a'").run(),/silinemez/);
    upgraded.prepare("INSERT INTO companies VALUES(?,?)").run("other","Diğer şirket");
    insert(upgraded,"other","other-company",{manifest_id:"manifest-1",status:"matched"});
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,57);
    assert.deepEqual(db.prepare("SELECT * FROM records").all(),before);
  }finally{upgraded.close();}
});
