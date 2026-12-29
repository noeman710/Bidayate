import { Access } from "@/components/admin/Access";
import { access, type Query } from "@/components/admin/content";

export const metadata = { title: access.reset.title };

export default function Page({ searchParams }: { searchParams: Query }) {
  return <Access mode="reset" searchParams={searchParams} />;
}
