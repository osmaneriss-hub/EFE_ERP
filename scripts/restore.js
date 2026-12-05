import { readFileSync } from "node:fs";
import { restoreBackup } from "../src/lib/backup.server.js";
const args=process.argv.slice(2),encrypted=args[0]==="--encrypted";
const [source,target]=encrypted?args.slice(1):args;
try{
  if(args.length!==(encrypted?3:2)) throw new Error("Kullanım: npm run restore -- [--encrypted] <yedek> <yeni-hedef>");
  const password=encrypted?readFileSync(0,"utf8").replace(/\r?\n$/,""):undefined;
  const result=await restoreBackup(source,target,{password});
  console.log("Doğrulanmış ayrı geri yükleme oluşturuldu. Şema:",result.schemaVersion,". Canlı veritabanı değiştirilmedi.");
}catch(error){console.error(error.message);process.exitCode=1;}
