import {createFileRoute} from "@tanstack/react-router";
import {OrganizationWorkspace} from "@/components/erp/OrganizationWorkspace";
export const Route=createFileRoute("/_authed/organizasyon")({component:OrganizationWorkspace});
