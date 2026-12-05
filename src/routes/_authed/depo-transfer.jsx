import { createFileRoute } from "@tanstack/react-router";
import { TransferScreen } from "@/components/erp/Operations";

export const Route = createFileRoute("/_authed/depo-transfer")({ component: TransferScreen });
