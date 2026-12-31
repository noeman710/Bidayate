import { Access } from "@/components/admin/Access";
import { access } from "@/messages/staff";
import type { Query } from "@/lib/query";

export const metadata = { title: access.reset.title };

export default function Page({ searchParams }: { searchParams: Query }) {
  return <Access mode="reset" searchParams={searchParams} />;
}
