import { createFileRoute } from "@tanstack/react-router";
import VehicleLoadScreen from "@/components/erp/VehicleLoadScreen";
export const Route = createFileRoute("/_authed/arac-yukleme")({ component: VehicleLoadScreen });
