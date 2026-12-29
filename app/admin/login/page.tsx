import { Access } from "@/components/admin/Access";
import { access, type Query } from "@/components/admin/content";

export const metadata = { title: access.login.title };

export default function Page({ searchParams }: { searchParams: Query }) {
  return <Access mode="login" searchParams={searchParams} />;
}
