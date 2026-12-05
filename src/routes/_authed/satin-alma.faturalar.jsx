import { createFileRoute } from "@tanstack/react-router";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";

export const Route = createFileRoute("/_authed/satin-alma/faturalar")({ component: Screen });

function Screen() {
  return <RecordScreen {...recordScreens.alisFaturalari} />;
}
