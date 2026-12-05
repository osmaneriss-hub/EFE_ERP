import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const npm=process.platform==="win32"?"npm.cmd":"npm";
const [major,minor]=process.versions.node.split(".").map(Number);
const validNode=major>22||(major===22&&minor>=22);
const results=[];
function run(label,args){
  console.log("\n===",label,"===");
  const result=spawnSync(npm,args,{stdio:"inherit",shell:process.platform==="win32"});
  const status=result.status===0?"PASS":"FAIL";results.push({label,status});return status==="PASS";
}
function skip(label,why){results.push({label,status:"SKIP",why});}
run("Yerel testler",["run","test:local"]);
let installed=existsSync("node_modules/.bin/vite")&&existsSync("node_modules/.bin/eslint");
if(!validNode) {skip("Bağımlılık / Node.js","Node.js 22.22+ gerekli: "+process.version);installed=false;}
else if(process.argv.includes("--install")) installed=run("Kilitli bağımlılıklar",["ci"]);
else if(!installed) skip("Bağımlılık","npm run acceptance -- --install çalıştırın.");
if(installed){
  run("Lint",["run","lint"]);
  const built=run("Üretim derlemesi",["run","build"]);
  if(built) run("HTTP kabulü",["run","test:http"]);else skip("HTTP kabulü","Derleme başarısız.");
}else for(const label of ["Lint","Üretim derlemesi","HTTP kabulü"]) skip(label,"Uygun Node.js ve bağımlılıklar gerekli.");
console.table(results);
if(results.some(r=>r.status!=="PASS")) process.exitCode=1;
