import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";
import { listCategoryDefinitions } from "@/lib/catalog-fns";
import CustomerBankPanel from "@/components/erp/CustomerBankPanel";
import BankMasterPanel from "@/components/erp/BankMasterPanel";
import MasterGroupPanel from "@/components/erp/MasterGroupPanel";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/tanimlar")({ component: MasterDefinitions });

function MasterDefinitions() {
  const {user}=useAuth();
  const query=useQuery({queryKey:["category-tree",user?.company_id,user?.id,user?.role],
    queryFn:()=>listCategoryDefinitions(),enabled:Boolean(user)});
  const roots=[];
  const children=new Map();
  for (const row of query.data??[]) {
    if (row.kind==="category") roots.push(row);
    else {
      if (!children.has(row.parent_id)) children.set(row.parent_id,[]);
      children.get(row.parent_id).push(row);
    }
  }
  const label=row=>`${row.code} · ${row.name}${row.is_active?"":" (pasif)"}`;
  return <div className="grid gap-3">
    <details className="rounded border px-3 py-2 text-sm">
      <summary className="cursor-pointer font-medium">Ürün kategori ağacı</summary>
      {query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
      {!query.isPending&&!query.error&&!roots.length&&<p className="text-xs">Kategori bulunamadı.</p>}
      {roots.map(root=><details className="mt-1" key={root.id}>
        <summary className="cursor-pointer">{label(root)}</summary>
        {(children.get(root.id)??[]).map(branch=><details className="ml-4 mt-1" key={branch.id}>
          <summary className="cursor-pointer">{label(branch)}</summary>
          <ul className="ml-4 list-disc">
            {(children.get(branch.id)??[]).map(group=><li key={group.id}>{label(group)}</li>)}
          </ul>
        </details>)}
      </details>)}
    </details>
    <RecordScreen {...recordScreens.tanimlar}/>
    <CustomerBankPanel key={JSON.stringify([user?.company_id,user?.id,user?.role])} user={user}/>
    <BankMasterPanel key={JSON.stringify([user?.company_id,user?.id,user?.role])} user={user}/>
    <MasterGroupPanel key={JSON.stringify([user?.company_id,user?.id,user?.role])}/>
  </div>;
}
