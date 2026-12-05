import { createFileRoute } from "@tanstack/react-router";
import { BankReconciliation } from "@/components/erp/FinanceReports";

export const Route = createFileRoute("/_authed/mutabakat")({ component: BankReconciliation });
