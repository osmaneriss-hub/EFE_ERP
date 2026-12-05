import { backup, DatabaseSync } from "node:sqlite";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { createReadStream, createWriteStream, existsSync, mkdtempSync, linkSync, rmSync, chmodSync, openSync, closeSync, readSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";

const magic=Buffer.from("EFEBAK01");
const headerSize=magic.length+16+12;
const tagSize=16;
const keyFor=(password,salt)=>{
  if(typeof password!=="string"||password.length<16) throw new Error("Yedek parolası en az 16 karakter olmalıdır.");
  return scryptSync(password,salt,32,{N:32768,r:8,p:1,maxmem:64*1024*1024});
};
function paths(source,target){
  if(!source||!target) throw new Error("Kaynak ve yeni hedef dosya yolu gerekli.");
  source=resolve(source);target=resolve(target);
  if(source===target||existsSync(target)||!existsSync(source)||!statSync(source).isFile()) throw new Error("Var olan kaynak ve kullanılmamış hedef gerekli.");
  if(["-wal","-shm","-journal"].some(suffix=>existsSync(target+suffix))) throw new Error("Hedefte eski SQLite yan dosyaları var.");
  return {source,target};
}
export function verifySqlite(path){
  const db=new DatabaseSync(path,{readOnly:true});
  try{
    const rows=db.prepare("PRAGMA integrity_check").all();
    if(rows.length!==1||rows[0].integrity_check!=="ok") throw new Error("SQLite bütünlüğü bozuk.");
    if(db.prepare("PRAGMA foreign_key_check").all().length) throw new Error("SQLite yabancı anahtar bütünlüğü bozuk.");
    for(const table of ["companies","users","records","audit_log"]){
      if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table)) throw new Error("EFE ERP veritabanı şeması bulunamadı.");
    }
    return {schemaVersion:db.prepare("PRAGMA user_version").get().user_version};
  } finally{db.close();}
}
async function snapshot(source,file){
  // Açık kaynak dosyaya yazmaz, şema yükseltmez; SQLite çevrimiçi yedek API'si WAL içeriğini de alır.
  const db=new DatabaseSync(source,{readOnly:true});
  try {await backup(db,file);} finally{db.close();}
  chmodSync(file,0o600);
  return verifySqlite(file);
}
async function encrypt(source,target,password){
  const salt=randomBytes(16),nonce=randomBytes(12),header=Buffer.concat([magic,salt,nonce]);
  const key=keyFor(password,salt);
  try{
    const cipher=createCipheriv("aes-256-gcm",key,nonce);
    cipher.setAAD(header);
    writeFileSync(target,header,{flag:"wx",mode:0o600});
    const appendTag=new Transform({transform(chunk,_,done){done(null,chunk);},flush(done){try{this.push(cipher.getAuthTag());done();}catch(error){done(error);}}});
    await pipeline(createReadStream(source),cipher,appendTag,createWriteStream(target,{flags:"a",mode:0o600}));
  }finally{key.fill(0);}
}
async function decrypt(source,target,password){
  const fd=openSync(source,"r");
  let header,tag,size;
  try{
    size=statSync(source).size;
    if(size<=headerSize+tagSize) throw new Error("Geçersiz şifreli yedek.");
    header=Buffer.alloc(headerSize);tag=Buffer.alloc(tagSize);
    if(readSync(fd,header,0,headerSize,0)!==headerSize||readSync(fd,tag,0,tagSize,size-tagSize)!==tagSize||!header.subarray(0,magic.length).equals(magic)) throw new Error("Geçersiz şifreli yedek.");
  }finally{closeSync(fd);}
  const key=keyFor(password,header.subarray(magic.length,magic.length+16));
  try{
    const decipher=createDecipheriv("aes-256-gcm",key,header.subarray(magic.length+16));
    decipher.setAAD(header);decipher.setAuthTag(tag);
    await pipeline(createReadStream(source,{start:headerSize,end:size-tagSize-1}),decipher,createWriteStream(target,{flags:"wx",mode:0o600}));
  }finally{key.fill(0);}
}
// Geçici özel klasörde doğrular; hedefe atomik ve üzerine yazmadan yayınlar.
async function deliver(source,target,action){
  const p=paths(source,target);
  const temp=mkdtempSync(join(dirname(p.target),".efe-backup-"));
  try{
    const result=await action(p.source,temp);
    linkSync(result.file,p.target);
    return {schemaVersion:result.schemaVersion};
  }finally{rmSync(temp,{recursive:true,force:true});}
}
export async function createBackup(source,target,{password}={}){
  return deliver(source,target,async(original,temp)=>{
    const file=join(temp,"snapshot.sqlite");
    const {schemaVersion}=await snapshot(original,file);
    if(password===undefined) return {file,schemaVersion};
    const encrypted=join(temp,"backup.efebak");
    await encrypt(file,encrypted,password);
    return {file:encrypted,schemaVersion};
  });
}
export async function restoreBackup(source,target,{password}={}){
  return deliver(source,target,async(original,temp)=>{
    const file=join(temp,"restore.sqlite");
    if(password===undefined) return {file,...await snapshot(original,file)};
    await decrypt(original,file,password);
    return {file,...verifySqlite(file)};
  });
}
