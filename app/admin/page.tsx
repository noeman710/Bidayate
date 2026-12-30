import { redirect } from "next/navigation";
import { paths } from "@/components/admin/content";
import { currentStaff } from "./auth";

export default async function AdminPage() {
  redirect((await currentStaff()) ? paths.inbox : paths.login);
}
