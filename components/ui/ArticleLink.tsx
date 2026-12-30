import Link from "next/link";
import type { ReactNode } from "react";

/** Makes a whole article preview one link. */
export function ArticleLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <Link href={href} className={`article-link ${className}`}>
      {children}
    </Link>
  );
}
