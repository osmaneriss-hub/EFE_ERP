import { addUser } from "../src/lib/session.server.js";
import { readFileSync } from "node:fs";

const [companyId, companyName, email, fullName, role = "admin"] = process.argv.slice(2);
const password = process.env.EFE_NEW_PASSWORD ?? (process.stdin.isTTY ? "" : readFileSync(0, "utf8").replace(/\r?\n$/, ""));
if (!companyId || !companyName || !email || !fullName || !password) {
  console.error("npm run user:add -- <sirket-kodu> <sirket-adi> <e-posta> <ad-soyad> [admin|employee]. Parolayı standart girdiden veya EFE_NEW_PASSWORD ile verin.");
  process.exitCode = 1;
} else {
  try {
    await addUser({ companyId, companyName, email, fullName, role, password });
    console.log("Kullanıcı oluşturuldu.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
