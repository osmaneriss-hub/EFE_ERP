import { createFileRoute } from "@tanstack/react-router";
import { Administration } from "@/components/erp/Governance";

export const Route = createFileRoute("/_authed/yonetim")({ component: Administration });
