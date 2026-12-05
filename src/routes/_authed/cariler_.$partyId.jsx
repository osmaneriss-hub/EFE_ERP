import { createFileRoute } from "@tanstack/react-router";
import { PartyStatement } from "@/components/erp/FinanceReports";

export const Route = createFileRoute("/_authed/cariler_/$partyId")({ component: PartyStatement });
