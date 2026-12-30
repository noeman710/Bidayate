import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { notFound } from "next/navigation";
import { paths, ui, type Query } from "@/components/admin/content";
import { Confirm, Submit } from "@/components/admin/Dialogs";
import { Editor } from "@/components/admin/Editor";
import { Workspace } from "@/components/admin/Workspace";
import { serviceIds } from "@/content/services";
import { backend } from "@/lib/backend";
import { destroyArticle, unpublish } from "../../../actions";
import { requireStaff } from "../../../auth";

export const metadata = { title: ui.editPost };

export default async function EditArticle({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Query;
}) {
  const { role } = await requireStaff();
  const { id } = await params;
  const post = (await backend.posts.all()).find((article) => article.id === id);
  if (!post) notFound();
  return (
    <Workspace
      role={role}
      area="blog"
      title={ui.editPost}
      notice={(await searchParams).notice}
      action={
        <AnimatedTextLink variant="emphasis" href={paths.blog}>
          {ui.backBlog}
        </AnimatedTextLink>
      }
    >
      <div className="actions">
        <strong>{post.published ? ui.published : ui.draft}</strong>
        {post.published && (
          <>
            <AnimatedTextLink variant="emphasis" href={paths.article(post)}>
              {ui.view}
            </AnimatedTextLink>
            <form action={unpublish.bind(null, id)}>
              <Submit secondary>{ui.unpublish}</Submit>
            </form>
          </>
        )}
        <Confirm
          key={id}
          label={ui.delete}
          description={ui.deleteCopy}
          subject={post.title}
          action={destroyArticle.bind(null, id)}
        />
      </div>
      <Editor key={id} post={post} services={serviceIds} />
    </Workspace>
  );
}
