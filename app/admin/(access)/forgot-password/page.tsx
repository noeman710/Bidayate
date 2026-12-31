import { Access } from "@/components/admin/Access";
import { access } from "@/messages/staff";
import type { Query } from "@/lib/query";

export const metadata = { title: access.forgot.title };

export default function Page({ searchParams }: { searchParams: Query }) {
  return <Access mode="forgot" searchParams={searchParams} />;
}
