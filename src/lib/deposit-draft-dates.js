const validDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(Date.parse(value)).toISOString().slice(0,10)===value;
export function draftDueDate(date,days){
 if(!validDate(date)||!Number.isSafeInteger(days)||days<0||days>3650)throw Error("Tarih veya vade geçersiz.");
 const result=new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10);
 if(!validDate(result))throw Error("Vade tarihi geçersiz.");
 return result;
}
export function draftTermDays(date,due){
 if(!validDate(date)||!validDate(due))throw Error("Tarih veya vade geçersiz.");
 const days=(Date.parse(due)-Date.parse(date))/86400000;
 if(draftDueDate(date,days)!==due)throw Error("Vade tarihi geçersiz.");
 return days;
}
