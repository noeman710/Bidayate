import type { Key } from "@/messages/site";

/** Photographs that gather around the Home introduction, in order of appearance. */
export const storyPhotos = ["consultation", "study", "reunion", "worldwide", "newhome", "about"] as const;

export const aboutValues: { title: Key; detail: Key }[] = [
  { title: "valueListen", detail: "valueListenText" },
  { title: "valueClear", detail: "valueClearText" },
  { title: "valueOrganize", detail: "valueOrganizeText" },
  { title: "valueHonest", detail: "valueHonestText" },
];
