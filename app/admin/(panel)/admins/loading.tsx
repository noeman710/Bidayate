import { TableSkeleton } from "@/components/admin/Skeletons";

export default function Loading() {
  return <TableSkeleton area="admins" action rows={3} />;
}
