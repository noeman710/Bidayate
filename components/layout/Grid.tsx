import type { HTMLAttributes, Ref } from "react";

type Tag = "div" | "main" | "section" | "footer" | "article" | "ul" | "nav" | "aside";
type Props = HTMLAttributes<HTMLElement> & { as?: Tag; ref?: Ref<HTMLDivElement> };
const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

/** The one horizontal container shared by header, pages and footer. */
export function PageContainer({ as: Element = "div", className, ...props }: Props) {
  const Node = Element as "div";
  return <Node {...props} className={join("shell", className)} />;
}

/** 12 columns on desktop, 8 on tablet, 4 on mobile. */
export function ResponsiveGrid({ as: Element = "div", className, ...props }: Props) {
  const Node = Element as "div";
  return <Node {...props} className={join("grid-12", className)} />;
}

/** A page section. `aside` places its introduction beside its content. */
export function SectionWrapper({
  as: Element = "section",
  className,
  layout,
  ...props
}: Props & { layout?: "grid" | "aside" }) {
  const Node = Element as "section";
  return (
    <Node
      {...props}
      className={join("section", layout && "grid-12", layout === "aside" && "aside-layout", className)}
    />
  );
}
