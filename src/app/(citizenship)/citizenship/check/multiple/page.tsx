import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";

export default function LegacyCitizenshipMultipleRedirect() {
  redirect(ROUTES.citizenship.check);
}
