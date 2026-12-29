import { Button } from "@/components/ui/Button";
import { paths, ui } from "@/components/admin/content";

export default function NotFound() {
  return (
    <main className="staff-empty">
      <h1>{ui.notFound}</h1>
      <Button href={paths.inbox}>{ui.back}</Button>
    </main>
  );
}
