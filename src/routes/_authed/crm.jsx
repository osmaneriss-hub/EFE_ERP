import { createFileRoute } from "@tanstack/react-router";
import { CrmScreen } from "@/components/erp/Commercial";

export const Route = createFileRoute("/_authed/crm")({ component: CrmScreen });
