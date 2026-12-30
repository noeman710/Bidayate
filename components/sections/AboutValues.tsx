import { aboutValues } from "@/content/about";
import type { Locale } from "@/content/routes";
import { text } from "@/messages/site";
import { ResponsiveGrid } from "../layout/Grid";

export function AboutValues({ l }: { l: Locale }) {
  return (
    <ResponsiveGrid as="ul" className="about-values">
      {aboutValues.map(({ title, detail }) => (
        <li key={title}>
          <h3>{text(l, title)}</h3>
          <p>{text(l, detail)}</p>
        </li>
      ))}
    </ResponsiveGrid>
  );
}
