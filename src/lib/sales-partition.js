import {divRound} from "./money.server.js";

// All quantities are milli-units; amounts are integer cents.
// Preserve the original document total, including rounding across partial documents.
export function cumulativePortion(total,before,qty,original,used){
  if([total,before,qty,original].some(v=>typeof v!=="bigint")||
     total<0n||before<0n||qty<=0n||original<=0n||before+qty>original){
    throw new Error("Belge miktarı veya tutarı kaynak satırla tutarsız.");
  }
  const prior=used??divRound(total*before,original);
  if(typeof prior!=="bigint"||prior<0n||prior>total)throw new Error("Önceki tutar mutabakat gerektiriyor.");
  const result=divRound(total*(before+qty),original)-prior;
  if(result<0n)throw new Error("Önceki tutar satırla uyumsuz. Mutabakat gerekir.");
  return result;
}
