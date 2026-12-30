import Link from "next/link";
import { Children, Fragment, isValidElement, type ComponentProps, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Appearance = {
  variant?: "primary" | "inverse" | "secondary" | "tertiary" | "ghost" | "destructive" | "danger" | "icon" | "text";
  size?: "small" | "medium" | "large";
  loading?: string;
  spinner?: ReactNode;
  /** Other labels this button can show. Their space is reserved so the width stays stable. */
  reserve?: ReactNode[];
  disabled?: boolean;
  children: ReactNode;
};
type Props = Appearance &
  (
    | (ComponentProps<"button"> & { href?: never; showArrow?: never })
    | (ComponentProps<typeof Link> & { showArrow?: boolean })
  );

/** Whether a label opens with an icon, so the hover fill reaches that icon first. */
function opensWithIcon(node: ReactNode): boolean {
  const first = Children.toArray(node)[0];
  if (!isValidElement<{ children?: ReactNode }>(first)) return false;
  return first.type === Fragment ? opensWithIcon(first.props.children) : first.type === Icon;
}

export function Button({
  variant = "primary",
  size = "medium",
  loading,
  spinner,
  reserve,
  disabled,
  showArrow = false,
  children,
  className = "",
  ...props
}: Props) {
  const arrow = showArrow && (variant === "primary" || variant === "inverse") && props.href !== undefined;
  const attrs = {
    className: `btn action ${variant} ${size} ${arrow ? "with-arrow" : ""} ${className}`.trim(),
    "aria-busy": loading ? true : undefined,
  };
  const label = (
    <span
      className="action-label"
      aria-hidden={loading ? true : undefined}
      data-lead={opensWithIcon(children) || undefined}
    >
      {children}
    </span>
  );
  const content = (
    <span className="action-surface">
      {reserve ? (
        <span className="action-swap">
          {label}
          {reserve.map((item, i) => (
            <span key={i} className="action-label action-reserve" aria-hidden="true">
              {item}
            </span>
          ))}
          {loading && (
            <span className="action-label action-pending">
              {spinner}
              {loading}
            </span>
          )}
        </span>
      ) : (
        <>
          {label}
          {loading && <span className="action-pending">{loading}</span>}
        </>
      )}
      {arrow && (
        <span className="action-circle" aria-hidden="true">
          <Icon name="arrow" size={size === "large" ? 20 : 18} />
        </span>
      )}
    </span>
  );
  if (props.href !== undefined) {
    if (disabled || loading)
      return (
        <span role="link" aria-disabled="true" {...attrs}>
          {content}
        </span>
      );
    return (
      <Link {...props} {...attrs}>
        {content}
      </Link>
    );
  }
  // A pending button keeps focus; its handler ignores repeated activation.
  return (
    <button
      type="button"
      {...props}
      {...attrs}
      disabled={disabled}
      aria-disabled={loading ? true : props["aria-disabled"]}
    >
      {content}
    </button>
  );
}

type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  icon: IconName;
  label: string;
  variant?: "icon" | "ghost";
  glyph?: number;
  size?: Appearance["size"];
};

/** Round control named by its label. */
export function IconButton({ icon, label, variant = "icon", glyph = 20, ...props }: IconButtonProps) {
  return (
    <Button variant={variant} {...props} data-shape="round" aria-label={label}>
      <Icon name={icon} size={glyph} />
    </Button>
  );
}

/** Disclosure trigger shared by navigation and the language switcher. `header` is the text-only top-row variant. */
export function Trigger({ className = "", variant, ...props }: ComponentProps<"button"> & { variant?: "header" }) {
  return <button type="button" {...props} data-variant={variant} className={`${className} nav-trigger`.trim()} />;
}
