import { createFileRoute } from "@tanstack/react-router";
import { CartScreen } from "@/components/erp/Commercial";

export const Route = createFileRoute("/_authed/bayi")({ component: CartScreen });
