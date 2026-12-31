import { SettingsForm } from "@/components/admin/screens/SettingsForm";
import { settings } from "@/lib/admin/data";
import { areas } from "@/messages/staff";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.settings };

export default async function SettingsPage() {
  await requireStaff();
  return <SettingsForm initial={settings()} />;
}
