import type { ReactNode } from "react";

/**
 * Cards side by side: a grid where there is room, a row to swipe on phones with the next card in view.
 * `relative` keeps hidden text in the cards from widening the page.
 */
export const CardRow = ({ children }: { children: ReactNode }) => (
  <ul
    data-card-row
    className="relative grid gap-4 @max-md/main:-mx-4 @max-md/main:flex @max-md/main:snap-x @max-md/main:snap-mandatory @max-md/main:scroll-px-4 @max-md/main:gap-3 @max-md/main:overflow-x-auto @max-md/main:overscroll-x-contain @max-md/main:px-4 @max-md/main:[scrollbar-width:none] @md/main:grid-cols-2 @5xl/main:grid-cols-4"
  >
    {children}
  </ul>
);

export const CardSlot = ({ children }: { children: ReactNode }) => (
  <li className="@max-md/main:w-4/5 @max-md/main:shrink-0 @max-md/main:snap-start">{children}</li>
);
