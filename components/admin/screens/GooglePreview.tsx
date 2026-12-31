import Image from "next/image";
import { Button } from "@/components/shadcn/button";
import { googleLimits, paths } from "@/content/staff";
import { brand } from "@/content/site";
import type { Post } from "@/lib/backend/types";
import { config } from "@/lib/config";
import { panel } from "@/messages/staff";
import { writing } from "../fields";
import { Status } from "../Page";

const copy = panel.articles;
const cut = (value: string, most: number) => (value.length > most ? `${value.slice(0, most).trimEnd()}…` : value);

/** The article as a search result, updated while typing. */
export function GooglePreview({
  post,
  onSummary,
}: {
  post: Pick<Post, "locale" | "slug" | "seoTitle" | "description">;
  /** Opens the step with the short summary. */
  onSummary: () => void;
}) {
  // The same title the public page has.
  const title = `${post.seoTitle.trim()} | ${brand}`;
  const texts = { title, description: post.description.trim() };
  const address = [new URL(config.siteUrl).host, ...paths.article(post).split("/").filter(Boolean)].join(" › ");
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-sm font-medium">{copy.google}</figcaption>
      <div className="flex flex-col gap-2 rounded-xl bg-background p-5" data-google>
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted">
            <Image src="/icon.png" width={20} height={20} alt="" />
          </span>
          <span className="grid min-w-0 text-sm">
            <span className="font-medium">{brand}</span>
            <span className="truncate text-xs text-muted-foreground" dir="ltr">
              {address}
            </span>
          </span>
        </div>
        <p {...writing(post.locale)} className="text-xl text-blue-ink">
          {cut(title, googleLimits.title)}
        </p>
        <p {...writing(post.locale)} className="text-sm text-muted-foreground">
          {texts.description ? cut(texts.description, googleLimits.description) : copy.noSummary}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {(["title", "description"] as const)
          .filter((name) => texts[name])
          .map((name) => {
            const fits = texts[name].length <= googleLimits[name];
            return (
              <Status key={name} tone={fits ? "green" : "yellow"}>
                {(fits ? copy.fits : copy.long)[name]}
              </Status>
            );
          })}
        <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={onSummary}>
          {copy.googleEdit}
        </Button>
      </div>
    </figure>
  );
}
