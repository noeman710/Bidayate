import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { paths, ui } from "@/components/admin/content";
import { Editor } from "@/components/admin/Editor";
import { Workspace } from "@/components/admin/Workspace";
import { serviceIds } from "@/content/services";
import { requireStaff } from "../../auth";

export const metadata = { title: ui.newPost };

export default async function CreateArticle() {
  const { role } = await requireStaff();
  return (
    <Workspace
      role={role}
      area="blog"
      title={ui.newPost}
      action={
        <AnimatedTextLink variant="emphasis" href={paths.blog}>
          {ui.backBlog}
        </AnimatedTextLink>
      }
    >
      <Editor services={serviceIds} />
    </Workspace>
  );
}
