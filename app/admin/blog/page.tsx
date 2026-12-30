import { Button } from "@/components/ui/Button";
import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { areas, paths, postLabels, ui, type Query } from "@/components/admin/content";
import { Records } from "@/components/admin/Records";
import { Workspace } from "@/components/admin/Workspace";
import { Icon } from "@/components/ui/Icon";
import { languages, title, topicIds } from "@/content/routes";
import { backend } from "@/lib/backend";
import { requireStaff } from "../auth";

export const metadata = { title: areas.blog };

export default async function Blog({ searchParams }: { searchParams: Query }) {
  const { role } = await requireStaff();
  const rows = (await backend.posts.all()).map((post) => ({
    id: post.id,
    cells: [
      <AnimatedTextLink key="edit" variant="emphasis" href={paths.edit(post.id)}>
        <bdi lang={post.locale}>{post.title}</bdi>
      </AnimatedTextLink>,
      languages[post.locale],
      title("en", topicIds[post.topic]),
      post.published ? ui.published : ui.draft,
    ],
  }));
  return (
    <Workspace
      area="blog"
      role={role}
      notice={(await searchParams).notice}
      action={
        <Button href={paths.create}>
          <Icon name="plus" />
          {ui.newPost}
        </Button>
      }
    >
      {rows.length ? (
        <Records labels={[postLabels.title, ui.language, postLabels.topic, ui.status]} rows={rows} />
      ) : (
        <div className="empty">
          <h2>{ui.emptyBlog}</h2>
          <p>{ui.emptyBlogLead}</p>
        </div>
      )}
    </Workspace>
  );
}
