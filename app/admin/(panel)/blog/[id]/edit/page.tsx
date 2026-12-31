import { notFound } from "next/navigation";
import { Page } from "@/components/admin/Page";
import { ArticleEditor } from "@/components/admin/screens/ArticleEditor";
import { ArticleStatus } from "@/components/admin/screens/ArticleStatus";
import { serviceIds } from "@/content/services";
import { paths } from "@/content/staff";
import { articles, articleStamp, articleVersions } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import type { Query } from "@/lib/query";
import { ui } from "@/messages/staff";
import { destroyArticle, unpublish } from "../../../../actions";
import { requireStaff } from "../../../../auth";

export const metadata = { title: ui.editPost };

export default async function EditArticle({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Query;
}) {
  await requireStaff();
  const { id } = await params;
  const post = await backend.posts.get(id);
  if (!post) notFound();
  const versions = articles(await backend.posts.all()).find(([first]) => first.slug === post.slug) ?? [post];
  return (
    <Page
      area="blog"
      title={ui.editPost}
      back={{ href: paths.blog, label: ui.backBlog }}
      notice={(await searchParams).notice}
      action={
        <ArticleStatus
          title={post.title}
          address={paths.article(post)}
          published={post.published}
          unpublish={unpublish.bind(null, id)}
          destroy={destroyArticle.bind(null, id)}
        />
      }
    >
      <ArticleEditor
        key={id}
        post={post}
        services={serviceIds}
        versions={articleVersions(versions)}
        main={versions[0].id === id}
        canTranslate={Boolean(backend.posts.translate)}
        stamp={articleStamp()}
      />
    </Page>
  );
}
