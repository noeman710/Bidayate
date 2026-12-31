import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { paths } from "@/content/staff";
import { backend } from "@/lib/backend";

export const sessionName = "bidayate-staff";
export const recoveryName = "bidayate-reset";
/** How long a sign-in and a reset link last. */
export const sessionSeconds = 8 * 3600;
export const recoverySeconds = 600;
export const cookieOptions = { httpOnly: true, sameSite: "strict", path: "/admin" } as const;

/** With simulated sign-in the staff area opens on this computer only. */
export async function staffAreaOpen() {
  if (!backend.simulatedAccess) return true;
  const host = (await headers()).get("host") ?? "";
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
}

export async function currentStaff() {
  if (!(await staffAreaOpen())) return null;
  const token = (await cookies()).get(sessionName)?.value;
  const staff = token && (await backend.access.session(token));
  return staff ? { ...staff, token } : null;
}

export async function requireStaff(superOnly = false) {
  const staff = await currentStaff();
  if (!staff) redirect(paths.login);
  if (superOnly && staff.role !== "super") redirect(`${paths.overview}?notice=denied`);
  return staff;
}
