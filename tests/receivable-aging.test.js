import test from "node:test";
import assert from "node:assert/strict";
import {agingBuckets,classifyDueDate} from "../src/lib/receivable-aging.js";
const today="2026-12-06";
test("vade dilimleri ve sınır günleri",()=>{
  for(const [due,days,bucket] of [["2026-12-07",-1,"not_due"],["2026-12-06",0,"not_due"],["2026-12-05",1,"d30"],["2026-11-06",30,"d30"],["2026-11-05",31,"d60"],["2026-10-07",60,"d60"],["2026-10-06",61,"d90"],["2026-09-07",90,"d90"],["2026-09-06",91,"d90p"]]){
    assert.deepEqual(classifyDueDate(due,today),{due_date:due,days,bucket});
  }
});
test("eksik ve hatalı vade bilinmiyor; eski veya uydurma vade yok",()=>{
  for(const due of [undefined,null,"","invalid","2026-02-30","2026-12-06T10:00:00Z",123])assert.deepEqual(classifyDueDate(due,today),{due_date:null,days:null,bucket:"unknown"});
  assert.equal(agingBuckets.length,6);
});
