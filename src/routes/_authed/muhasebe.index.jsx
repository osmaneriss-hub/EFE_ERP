import { createFileRoute } from "@tanstack/react-router";
import { TrialBalance } from "@/components/erp/FinanceReports";

export const Route = createFileRoute("/_authed/muhasebe/")({ component: TrialBalance });
