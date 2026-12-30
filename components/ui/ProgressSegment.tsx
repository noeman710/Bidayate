import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"button">, "children" | "aria-label"> & { label: string; current?: boolean };

/** One clickable segment of a progress bar. Its fill follows the `--fill` custom property (0 to 1). */
export function ProgressSegment({ label, current = false, ...props }: Props) {
  return (
    <button
      type="button"
      {...props}
      className="progress-segment"
      aria-label={label}
      aria-current={current ? "step" : undefined}
    >
      <span className="progress-track">
        <span className="progress-fill" />
      </span>
    </button>
  );
}
