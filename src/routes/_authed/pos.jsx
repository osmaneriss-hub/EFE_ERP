import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CartScreen } from "@/components/erp/Commercial";
import PosRegister from "@/components/erp/PosRegister";
import { useAuth } from "@/lib/AuthContext";
import { getPosSessionDesk } from "@/lib/commercial-fns";
import { permits } from "@/lib/permissions";

function PosScreen() {
  const {user}=useAuth();
  const [invoice,setInvoice]=useState("");
  const desk=useQuery({queryKey:["pos-desk",user?.id,user?.company_id,invoice],enabled:permits(user,"pos:checkout","pos:refund"),
    queryFn:()=>getPosSessionDesk({data:invoice?{invoice_no:invoice}:undefined})});
  return <div className="grid gap-4">
    <PosRegister desk={desk.data} refresh={desk.refetch} findInvoice={setInvoice}/>
    {desk.error&&<p role="alert">{desk.error.message}</p>}
    {permits(user,"pos:order")&&<CartScreen pos session={desk.data?.own} refreshSession={desk.refetch}/>}
  </div>;
}

export const Route = createFileRoute("/_authed/pos")({ component: PosScreen });
