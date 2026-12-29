import { AnimatedTextLink } from "../../ui/AnimatedTextLink";
import { Icon } from "../../ui/Icon";

/** The arrow keeps its place in the layout and only shows on hover or focus. */
export function SitemapLink({ href, label }: { href: string; label: string }) {
  return (
    <AnimatedTextLink href={href} variant="directory" prefetch={false} trailing={<Icon name="arrow" size={16} />}>
      {label}
    </AnimatedTextLink>
  );
}
