import { z } from "zod";
import { articleCovers, coverUpload } from "@/content/photos";
import { locales, topicIds } from "@/content/routes";
import { serviceIds } from "@/content/services";

/** The rules of an article, shared by the staff editor, the server and the public page. */

export const articleTopics = Object.keys(topicIds);

/** The most characters each field accepts. */
export const articleLimits = {
  title: 200,
  slug: 140,
  alt: 500,
  body: 40000,
  sources: 2000,
  seoTitle: 200,
  description: 500,
} as const;

/** `category` is part of the topic addresses: /blog/category/… */
export const isSlug = (value: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) && value !== "category";

/** Splits a body into its sections. A blank line starts a section; its first line is the heading. */
export const articleSections = (body: string) =>
  body
    .trim()
    .split(/\n[ \t]*\n+/)
    .map((section) => {
      const [heading, ...text] = section.trim().split("\n");
      return { heading, paragraph: text.join("\n").trim() };
    });

/** Every section needs a heading and a paragraph before publishing. */
export const isBodyComplete = (body: string) =>
  articleSections(body).every(({ heading, paragraph }) => heading && paragraph);

const text = (field: keyof typeof articleLimits) => z.string().trim().max(articleLimits[field]);

export const articleSchema = z.object({
  locale: z.enum(locales),
  title: text("title").min(1),
  slug: text("slug").refine(isSlug),
  topic: z.enum(articleTopics),
  cover: z.enum(articleCovers).or(
    z
      .string()
      .max(coverUpload.maxStored)
      .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/),
  ),
  service: z.coerce
    .number()
    .int()
    .refine((id) => serviceIds.includes(id)),
  alt: text("alt"),
  body: text("body"),
  sources: text("sources"),
  seoTitle: text("seoTitle"),
  description: text("description"),
});

/** A draft can be saved before its choices are made. */
export const draftSchema = articleSchema.extend({
  topic: articleSchema.shape.topic.or(z.literal("")),
  cover: articleSchema.shape.cover.or(z.literal("")),
  service: z.coerce
    .number()
    .int()
    .refine((id) => !id || serviceIds.includes(id)),
});

/** A web address made from a title. Titles without Latin letters use `fallback`. */
export const slugFrom = (title: string, fallback: string) => {
  const slug = title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "");
  return slug.length > 2 && isSlug(slug) ? slug : fallback;
};
