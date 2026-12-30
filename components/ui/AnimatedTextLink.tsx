import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<typeof Link>, "children"> & {
  children: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** `emphasis` is a standalone secondary action. `row` fills a menu or list row. `directory` is a plain entry in a long list. */
  variant?: "default" | "emphasis" | "row" | "directory";
};

export function AnimatedTextLink({
  variant = "default",
  className = "",
  children,
  leading,
  trailing,
  ...props
}: Props) {
  return (
    <Link {...props} className={`text-link ${className}`.trim()} data-variant={variant}>
      {leading}
      <span className="link-label">{children}</span>
      {trailing}
    </Link>
  );
}

/** In-page jump. A plain anchor keeps native fragment navigation and focus. */
export function AnchorLink({
  variant = "default",
  className = "",
  children,
  ...props
}: ComponentProps<"a"> & { variant?: Props["variant"] }) {
  return (
    <a {...props} className={`text-link ${className}`.trim()} data-variant={variant}>
      <span className="link-label">{children}</span>
    </a>
  );
}

export function SkipLink(props: ComponentProps<"a">) {
  return <a {...props} className="skip" />;
}
