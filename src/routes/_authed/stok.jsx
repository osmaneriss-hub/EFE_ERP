import { createFileRoute } from "@tanstack/react-router";
import StockSerialHistory from "@/components/erp/StockSerialHistory";
import { InventoryHealth } from "@/components/erp/InventoryHealth";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";

export const Route = createFileRoute("/_authed/stok")({ component: Screen });

function Screen() {
  return <div className="grid gap-6"><StockSerialHistory/><InventoryHealth/><RecordScreen {...recordScreens.stok} /></div>;
}
