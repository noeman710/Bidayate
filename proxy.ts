import { routeId } from "@/content/routes";
import { NextResponse, type NextRequest } from "next/server";
import { backend } from "@/lib/backend";
import { resolve } from "@/lib/public";
import { isPreview } from "@/lib/preview";

// Set the status before any RSC streaming, retaining the localized HTML shell.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.split("/").filter(Boolean);
  if (isPreview(path)) return NextResponse.next();
  const { l, id } = resolve(path, path.includes("blog") ? await backend.posts.published() : []);
  if (id && id !== routeId.notFound) return NextResponse.next();
  const target = request.nextUrl.clone();
  // Production Next handles /404 itself. Use a locale segment internally
  // even for English so the catch-all renders the same recovery view.
  target.pathname = `/${l}/404/`;
  return NextResponse.rewrite(target, { status: 404 });
}
export const config = {
  matcher: [
    "/((?!api/|admin/|_next/|images/|flags/|map/|bidayate.svg|bidayate-light.svg|sitemap.xml|favicon.ico|icon.png|apple-icon.png).*)",
  ],
};
