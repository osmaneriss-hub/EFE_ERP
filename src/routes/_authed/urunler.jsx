import { createFileRoute } from "@tanstack/react-router";
import { RecordScreen } from "@/components/erp/RecordScreen";
import ProductTrade from "@/components/erp/ProductTrade";
import { recordScreens } from "@/components/erp/record-screens";

export const Route = createFileRoute("/_authed/urunler")({ component: Screen });

function Screen() {
  return <RecordScreen {...recordScreens.urunler} detailComponent={ProductTrade} />;
}
