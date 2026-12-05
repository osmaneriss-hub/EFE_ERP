import { createFileRoute } from "@tanstack/react-router";
import { ProductionScreen } from "@/components/erp/Operations";

export const Route = createFileRoute("/_authed/uretim")({ component: ProductionScreen });
