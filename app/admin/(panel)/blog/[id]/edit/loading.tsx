import { EditorSkeleton } from "@/components/admin/Skeletons";
import { ui } from "@/messages/staff";

export default function Loading() {
  return <EditorSkeleton title={ui.editPost} />;
}
