import { createFileRoute } from "@tanstack/react-router";
import Workspace from "@/components/erp/Workspace";

export const Route = createFileRoute("/_authed/")({ component: Workspace });
