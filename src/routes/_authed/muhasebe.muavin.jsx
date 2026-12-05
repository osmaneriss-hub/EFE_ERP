import { createFileRoute } from "@tanstack/react-router";
import { Ledger } from "@/components/erp/FinanceReports";

export const Route = createFileRoute("/_authed/muhasebe/muavin")({ component: Ledger });
