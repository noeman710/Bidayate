import type { ReactNode } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";

/** Inline feedback. The icon repeats what the colour says. */
export function Notice({
  tone = "success",
  className = "",
  children,
}: {
  tone?: "success" | "error";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`notice ${className}`.trim()}
      data-slot="alert"
      data-tone={tone}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon name={tone === "error" ? "info" : "check"} />
      <div>{children}</div>
    </div>
  );
}

export function Pagination({
  label,
  page,
  pages,
  href,
  format,
}: {
  label: string;
  page: number;
  pages: number;
  href: (page: number) => string;
  format: (page: number) => string;
}) {
  return (
    <nav className="pagination" data-slot="pagination" aria-label={label}>
      <ul>
        {Array.from({ length: pages }, (_, i) => (
          <li key={i}>
            <Button
              variant={page === i + 1 ? "primary" : "secondary"}
              data-shape="round"
              aria-current={page === i + 1 ? "page" : undefined}
              href={href(i + 1)}
            >
              {format(i + 1)}
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
