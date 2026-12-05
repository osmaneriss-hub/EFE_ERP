import { createFileRoute } from "@tanstack/react-router";
import {listCashMovements} from "@/lib/server-fns";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";

export const Route = createFileRoute("/_authed/kasa")({ component: Screen });

function Screen() {
  return <RecordScreen {...recordScreens.kasa} pageReader={listCashMovements} />;
}
