import PassengerTaxReport from "@/components/erp/PassengerTaxReport";
import { createFileRoute } from "@tanstack/react-router";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { recordScreens } from "@/components/erp/record-screens";

export const Route = createFileRoute("/_authed/sabit-kiymet")({ component: Screen });

function Screen() {
  return <div className="grid gap-6"><RecordScreen {...recordScreens.varlik} /><PassengerTaxReport /></div>;
}
