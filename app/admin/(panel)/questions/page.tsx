import { Questions } from "@/components/admin/screens/Questions";
import { pageOptions, questionItems } from "@/lib/admin/data";
import type { Query } from "@/lib/query";
import { areas } from "@/messages/staff";
import { requireStaff } from "../../auth";

export const metadata = { title: areas.questions };

export default async function QuestionsPage({ searchParams }: { searchParams: Query }) {
  await requireStaff();
  return <Questions initial={questionItems()} pages={pageOptions()} adding={Boolean((await searchParams).new)} />;
}
