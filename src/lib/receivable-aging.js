export const agingBuckets=["not_due","d30","d60","d90","d90p","unknown"];
export function classifyDueDate(due,today){
  const parsed=Date.parse(due);
  const valid=typeof due==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(due)&&Number.isFinite(parsed)&&new Date(parsed).toISOString().slice(0,10)===due;
  const days=valid?Math.floor((Date.parse(today)-parsed)/86400000):null;
  return {due_date:valid?due:null,days,bucket:days==null?"unknown":days<=0?"not_due":days<=30?"d30":days<=60?"d60":days<=90?"d90":"d90p"};
}
