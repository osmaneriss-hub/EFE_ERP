import { createFileRoute } from "@tanstack/react-router";
import { ElectronicDocuments } from "@/components/erp/FinanceReports";

export const Route = createFileRoute("/_authed/e-donusum/")({ component: ElectronicDocuments });
