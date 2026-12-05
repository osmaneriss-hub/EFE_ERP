import { createHash } from "node:crypto";
import { appendFileSync, mkdirSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createBackup, restoreBackup, verifySqlite } from "./backup.server.js";
import { openDatabase } from "./database.server.js";

function fingerprint(path) {
  const db = new DatabaseSync(path,{readOnly:true});
  try {
    const hash=createHash("sha256");
    for (const row of db.prepare("SELECT * FROM records ORDER BY company_id,entity,id").iterate()) {
      hash.update(JSON.stringify(row)+"\n");
    }
    return hash.digest("hex");
  } finally {db.close();}
}

export async function rehearseUpdate({source, directory, expectedVersion}) {
  if (!source || !directory || !Number.isInteger(expectedVersion) || expectedVersion<1) throw new Error("Kaynak, yeni prova klasörü ve hedef şema gerekli.");
  const original=realpathSync(source);
  const output=resolve(directory);
  const current=verifySqlite(original).schemaVersion;
  if (expectedVersion<current) throw new Error("Hedef şema kaynak şemadan eski.");
  mkdirSync(output,{mode:0o700});
  const log=join(output,"rehearsal.jsonl");
  const record=(stage,details={})=>appendFileSync(log,JSON.stringify({at:new Date().toISOString(),stage,...details})+"\n",{mode:0o600});
  const backup=join(output,"before.sqlite"), candidate=join(output,"candidate.sqlite"), fallback=join(output,"rollback.sqlite");
  record("validated",{current,expectedVersion});
  await createBackup(original,backup);
  record("backup_verified");
  const before=fingerprint(backup);
  try {
    await restoreBackup(backup,candidate);
    openDatabase(candidate).close();
    const version=verifySqlite(candidate).schemaVersion;
    if (version!==expectedVersion || fingerprint(candidate)!==before) throw new Error("Aday şema veya kayıt bütünlüğü beklenen sonuçla uyuşmuyor.");
    record("candidate_verified",{version});
    return {current,version,candidate,backup,log};
  } catch (error) {
    record("candidate_failed");
    await restoreBackup(backup,fallback);
    if (verifySqlite(fallback).schemaVersion!==current || fingerprint(fallback)!==before) throw new Error("Ayrı geri dönüş kopyası doğrulanamadı.",{cause:error});
    record("rollback_verified",{version:current});
    throw new Error("Aday doğrulanamadı. Ayrı geri dönüş kopyası hazır.",{cause:error});
  }
}
