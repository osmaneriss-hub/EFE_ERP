import { createFileRoute } from "@tanstack/react-router";
import Profile from "@/components/erp/Profile";

export const Route = createFileRoute("/_authed/profil")({ component: Profile });
