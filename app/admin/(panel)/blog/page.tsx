import { Articles } from "@/components/admin/screens/Articles";
import { articleRow, articles } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import type { Query } from "@/lib/query";
import { areas } from "@/messages/staff";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.blog };

export default async function Blog({ searchParams }: { searchParams: Query }) {
  await requireStaff();
  return <Articles rows={articles(await backend.posts.all()).map(articleRow)} notice={(await searchParams).notice} />;
}
