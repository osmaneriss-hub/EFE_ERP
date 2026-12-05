import { createFileRoute } from "@tanstack/react-router";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";

import { correctStockDisposal, listPostedStockDisposals } from "@/lib/governance-fns";

const disposalColumns = [
  ["doc_no","Tasfiye"],["product_name","Ürün"],["qty","Miktar"],["total_cost","Tutar"],
  ["expense_code","İlk gider hesabı"],["corrected_expense_code","Yeni gider hesabı"],
  ["correction_doc_no","Düzeltme fişi"],["correction_reason","Düzeltme gerekçesi"],
].map(([key,label])=>({key,label,money:key==="total_cost"}));

const correctExpense = {
  label:"Tasfiye giderini düzelt",
  permission:"ledger:write",
  when:row=>row.may_correct,
  fields:[{name:"expense_code",label:"Yeni gider hesabı",required:true},
    {name:"reason",label:"Düzeltme gerekçesi",required:true}],
  run:(row,data)=>correctStockDisposal({data:{id:row.id,...data}}),
};

export const Route = createFileRoute("/_authed/muhasebe/yevmiye")({ component: Screen });

function Screen() {
  return <div className="grid gap-4">
    <RecordScreen {...recordScreens.yevmiye} />
    <details className="rounded border p-2">
      <summary className="cursor-pointer text-sm font-medium">Tasfiye gider düzeltmeleri</summary>
      <RecordScreen title="Fişli karantina tasfiyeleri" read={listPostedStockDisposals}
        columns={disposalColumns} actions={[correctExpense]} writePermission="ledger:write" />
    </details>
  </div>;
}
