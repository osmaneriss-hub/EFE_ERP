import { rehearseUpdate } from "../src/lib/update-rehearsal.server.js";

const [source,directory,target,...rest]=process.argv.slice(2);
try {
  if(rest.length) throw new Error("Kullanım: node scripts/rehearse-update.js <kaynak> <yeni-prova-klasörü> <hedef-şema>");
  const result=await rehearseUpdate({source,directory,expectedVersion:Number(target)});
  console.log(JSON.stringify(result));
} catch (error) {
  console.error(error.message);
  process.exitCode=1;
}
