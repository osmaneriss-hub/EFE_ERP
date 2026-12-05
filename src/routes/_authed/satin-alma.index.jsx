import PurchaseContracts from "@/components/erp/PurchaseContracts";
import { createFileRoute } from "@tanstack/react-router";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";

export const Route = createFileRoute("/_authed/satin-alma/")({ component: Screen });

function Screen() {
  return <div className="grid gap-4"><RecordScreen {...recordScreens.satinAlma}/><PurchaseContracts/></div>;
}
