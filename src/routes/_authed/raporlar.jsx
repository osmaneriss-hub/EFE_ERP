import { createFileRoute } from "@tanstack/react-router";
import { FinancialReports } from "@/components/erp/FinanceReports";

export const Route = createFileRoute("/_authed/raporlar")({ component: FinancialReports });
