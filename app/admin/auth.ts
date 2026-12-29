import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { paths } from "@/components/admin/content";
import { session } from "@/lib/demo";

export const sessionName = "bidayate-staff";
export const recoveryName = "bidayate-reset";
export const cookieOptions = { httpOnly: true, sameSite: "strict", path: "/admin" } as const;

export async function localDemo() {
  const host = (await headers()).get("host") ?? "";
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
}

export async function currentStaff() {
  if (!(await localDemo())) return null;
  const token = (await cookies()).get(sessionName)?.value;
  const staff = token && session(token);
  return staff ? { ...staff, token } : null;
}

export async function requireStaff(superOnly = false) {
  const staff = await currentStaff();
  if (!staff) redirect(paths.login);
  if (superOnly && staff.role !== "super") redirect(`${paths.inbox}?notice=denied`);
  return staff;
}
