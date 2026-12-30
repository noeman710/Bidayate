import { IconButton } from "../../ui/Button";

type Props = { previous: string; next: string; onStep: (by: number) => void; first?: boolean; last?: boolean };

/** Ends stay focusable so keyboard focus is never dropped. */
export function ServiceDialControls({ previous, next, onStep, first = false, last = false }: Props) {
  return (
    <div className="dial-controls">
      <IconButton
        icon="upward"
        label={previous}
        data-dial-step={-1}
        aria-disabled={first || undefined}
        onClick={() => {
          if (!first) onStep(-1);
        }}
      />
      <IconButton
        icon="downward"
        label={next}
        data-dial-step={1}
        aria-disabled={last || undefined}
        onClick={() => {
          if (!last) onStep(1);
        }}
      />
    </div>
  );
}
