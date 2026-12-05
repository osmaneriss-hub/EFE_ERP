import { readFileSync } from "node:fs";
import { databasePath } from "../src/lib/database.server.js";
import { createBackup } from "../src/lib/backup.server.js";
const args=process.argv.slice(2), encrypted=args[0]==="--encrypted";
const target=encrypted?args[1]:args[0];
try{
  const password=encrypted?readFileSync(0,"utf8").replace(/\r?\n$/,""):undefined;
  if(args.length!==(encrypted?2:1)) throw new Error("Kullanım: npm run backup -- [--encrypted] <yeni-hedef>");
  const result=await createBackup(databasePath(),target,{password});
  console.log("Doğrulanmış yedek oluşturuldu. Şema:",result.schemaVersion);
}catch(error){console.error(error.message);process.exitCode=1;}
