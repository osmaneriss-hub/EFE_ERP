// Read-only source inventory. No database connection, external request or write.
import {readdirSync,readFileSync} from "node:fs";
import {join,relative} from "node:path";
const root=process.cwd();
const read=p=>readFileSync(join(root,p),"utf8");
function walk(dir){
  return readdirSync(join(root,dir),{withFileTypes:true}).flatMap(e=>{
    const p=join(dir,e.name);
    return e.isDirectory()?walk(p):e.isFile()?[p]:[];
  }).sort();
}
const sources=walk("src");
const modules=sources.filter(p=>p.endsWith("-fns.js"));
const functions=modules.flatMap(file=>[...read(file).matchAll(/export\s+const\s+(\w+)\s*=\s*createServerFn\s*\(\s*\{\s*method\s*:\s*['"](GET|POST)['"]/g)].map(m=>({file,name:m[1],method:m[2]})));
const menu=[...read("src/components/AppShell.jsx").matchAll(/\{\s*to:\s*"([^"]+)",\s*label:\s*"([^"]+)"/g)].map(m=>({path:m[1],label:m[2]}));
const entityBlock=read("src/lib/database.server.js").match(/const entities = new Set\(\[([\s\S]*?)\]\);/);
if(!entityBlock)throw new Error("Mantıksal veri modeli envanteri ayrıştırılamadı.");
const entities=[...entityBlock[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]);
const migrations=walk("migrations").filter(p=>/^\d+_.+\.sql$/.test(relative("migrations",p)));
const schemas=walk("schemas").filter(p=>p.endsWith(".jsonc"));
const routes=sources.filter(p=>p.startsWith("src/routes/")).map(file=>({file,declaredPath:read(file).match(/createFileRoute\(\s*["']([^"']+)["']/)?.[1]??null}));
const sqlCandidates=migrations.flatMap(file=>[...read(file).matchAll(/\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)/gi)].map(m=>({file,name:m[1]})));
console.log(JSON.stringify({kind:"STATIC_SOURCE_INVENTORY",limitation:"Statik sayım; çalışır ekran, fiziksel SQLite şeması veya kabul kanıtı değildir.",counts:{menu:menu.length,entities:entities.length,schemas:schemas.length,migrations:migrations.length,serverModules:modules.length,serverFunctions:functions.length,routeFiles:routes.length},menu,entities,schemas,migrations,functions,routes,sqlCreateTableCandidates:sqlCandidates},null,2));
