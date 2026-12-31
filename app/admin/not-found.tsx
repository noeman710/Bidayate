import Link from "next/link";
import { Blank } from "@/components/admin/Blank";
import { Button } from "@/components/shadcn/button";
import { paths } from "@/content/staff";
import { ui } from "@/messages/staff";

export default function NotFound() {
  return (
    <Blank title={ui.notFound}>
      <Button asChild>
        <Link href={paths.overview}>{ui.back}</Link>
      </Button>
    </Blank>
  );
}
