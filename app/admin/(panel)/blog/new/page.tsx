import { Page } from "@/components/admin/Page";
import { ArticleEditor } from "@/components/admin/screens/ArticleEditor";
import { serviceIds } from "@/content/services";
import { paths } from "@/content/staff";
import { articleStamp } from "@/lib/admin/data";
import { backend } from "@/lib/backend";
import { ui } from "@/messages/staff";
import { requireStaff } from "../../../auth";

export const metadata = { title: ui.newPost };

export default async function CreateArticle() {
  await requireStaff();
  return (
    <Page area="blog" title={ui.newPost} back={{ href: paths.blog, label: ui.backBlog }}>
      <ArticleEditor services={serviceIds} canTranslate={Boolean(backend.posts.translate)} stamp={articleStamp()} />
    </Page>
  );
}
