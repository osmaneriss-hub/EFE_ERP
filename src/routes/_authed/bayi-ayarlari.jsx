import { createFileRoute } from "@tanstack/react-router";
import { DealerAdmin } from "@/components/erp/Commercial";

export const Route = createFileRoute("/_authed/bayi-ayarlari")({ component: DealerAdmin });
