import assert from "node:assert/strict";
import { spawn,execFileSync } from "node:child_process";
import { mkdtempSync,readFileSync,readdirSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { toJSONAsync } from "seroval";
import { addUser } from "../src/lib/session.server.js";
import { openDatabase } from "../src/lib/database.server.js";

const counts=(process.argv.slice(2).length?process.argv.slice(2):["100000"]).map(Number);
if (counts.some(count=>!Number.isSafeInteger(count)||count<1)) throw new Error("Pozitif kayıt sayısı gerekli.");
const work=mkdtempSync(join(tmpdir(),"efe-stream-benchmark-"));
const dbPath=join(work,"synthetic.sqlite");
const origin="http://127.0.0.1:18779";
const email="stream@fixture.test",password="synthetic-only-password";
const memory=pid=>Number(execFileSync("ps",["-o","rss=","-p",String(pid)],{encoding:"utf8"}).trim())/1024;
let child;
let serverLog="";
try {
  await addUser({email,password,companyId:"synthetic",companyName:"Benchmark",fullName:"Benchmark",role:"admin"},dbPath);
  const serverDirectory=".output/server/_ssr";
  const session=readdirSync(serverDirectory).find(name=>/^session-fns-.+\.mjs$/.test(name));
  const rpc=/id: "([a-f0-9]+)",\s+name: "signIn"/.exec(readFileSync(join(serverDirectory,session),"utf8"))[1];
  child=spawn(process.execPath,[".output/server/index.mjs"],{
    env:{...process.env,HOST:"127.0.0.1",PORT:"18779",EFE_DB_PATH:dbPath,EFE_ORIGIN:origin},
    stdio:["ignore","pipe","pipe"],
  });
  child.stderr.on("data",chunk=>{serverLog=(serverLog+chunk).slice(-12000);});
  for(let attempt=0;;attempt++) {
    try { if ((await fetch(origin+"/login",{headers:{connection:"close"}})).ok) break; } catch { /* Startup. */ }
    if(attempt===50) throw new Error("Yerel test sunucusu başlamadı.");
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  const signin=await fetch(origin+"/_serverFn/"+rpc,{method:"POST",
    headers:{origin,connection:"close","content-type":"application/json","x-tsr-serverFn":"true","accept":"application/json"},
    body:JSON.stringify(await toJSONAsync({data:{email,password}}))});
  assert.equal(signin.status,200,await signin.text());
  const cookie=signin.headers.get("set-cookie").split(";")[0];
  for (const count of counts) {
    const db=openDatabase(dbPath);
    try {
      db.exec("BEGIN IMMEDIATE");
      db.prepare("DELETE FROM records WHERE company_id=? AND entity=?").run("synthetic","PurchaseOrder");
      const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
      for (let index=1;index<=count;index++) {
        const doc_no="PO-"+String(index).padStart(7,"0");
        insert.run("synthetic","PurchaseOrder",doc_no,"2026-12-01","2026-12-01",JSON.stringify({doc_no,party_name:"Sentetik",total_gross:12}));
      }
      db.exec("COMMIT");
    } finally {db.close();}
    const baseline=memory(child.pid);
    let peak=baseline,clientPeak=process.memoryUsage().rss;
    const started=performance.now();
    const criteria={entity:"PurchaseOrder",search:"",filterKey:"",filterValue:"",sortKey:"",descending:false,
      columns:[{key:"doc_no",label:"Belge"},{key:"party_name",label:"Tedarikçi"},{key:"total_gross",label:"Brüt"}]};
    const download=()=>fetch(origin+"/api/purchase-export",{method:"POST",headers:{origin,cookie,connection:"close"},
      body:new URLSearchParams({criteria:JSON.stringify(criteria)})});
    let connection_retries=0,response;
    try {response=await download();}
    catch (error) {
      if(error.cause?.code!=="ECONNRESET") throw error;
      connection_retries++;
      response=await download();
    }
    assert.equal(response.status,200);
    const headerMs=Math.round(performance.now()-started);
    const decoder=new TextDecoder();
    let bytes=0, carry="",record=0, nextSample=0;
    for await (const chunk of response.body) {
      bytes+=chunk.byteLength;
      const complete=(carry+decoder.decode(chunk,{stream:true})).split("\r\n");
      carry=complete.pop();
      for (const line of complete) {
        if (record>0) assert(line.startsWith(`"PO-${String(record).padStart(7,"0")}";`));
        record++;
      }
      if(performance.now()>=nextSample){
        peak=Math.max(peak,memory(child.pid));clientPeak=Math.max(clientPeak,process.memoryUsage().rss);
        nextSample=performance.now()+100;
      }
    }
    assert.equal(record,count);
    assert((carry+decoder.decode()).startsWith(`"PO-${String(count).padStart(7,"0")}";`));
    console.log(JSON.stringify({count,connection_retries,rows:record,bytes,header_ms:headerMs,http_ms:Math.round(performance.now()-started),
      server_before_mib:Math.round(baseline),server_sampled_peak_mib:Math.round(peak),
      client_sampled_peak_mib:Math.round(clientPeak/1048576)}));
  }
} catch (error) {
  console.error(serverLog, {exitCode:child?.exitCode,signal:child?.signalCode});
  throw error;
} finally {
  if (child && child.exitCode===null && child.signalCode===null) {
    await new Promise(resolve=>{child.once("exit",resolve);child.kill();});
  }
  rmSync(work,{recursive:true,force:true});
}
