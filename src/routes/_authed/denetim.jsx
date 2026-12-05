import { createFileRoute } from "@tanstack/react-router";
import { Audit } from "@/components/erp/Governance";

export const Route = createFileRoute("/_authed/denetim")({ component: Audit });
