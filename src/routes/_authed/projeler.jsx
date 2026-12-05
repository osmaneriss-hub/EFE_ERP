import { createFileRoute } from "@tanstack/react-router";
import { ProjectScreen } from "@/components/erp/Commercial";

export const Route = createFileRoute("/_authed/projeler")({ component: ProjectScreen });
