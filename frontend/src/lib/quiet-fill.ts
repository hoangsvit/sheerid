import { tv } from "tailwind-variants";

/**
 * The one fill of a control with no rest fill (a ghost Button, a close button, an icon button in a
 * row): see-through `foreground` steps, so it shows on the page, a card, and a popover in both
 * modes. Hover `/6`, press `/10`, open (`data-popup-open`) `/6`.
 * - `state="selected"`: the control rests on the hover fill (`/6`), and each state takes one step
 *   more (hover `/10`, press `/14`), so hover still steps away from the rest fill.
 * - A tint or a recipe with its own fill (Toggle `data-pressed`, a chip remove, a glass button) is
 *   not a quiet fill: it keeps its own steps. Users: the ghost Button and the close button
 *   (`closeButtonVariants`) extend it.
 */
export const quietFillVariants = tv({
  base: "hover:bg-foreground/6 active:bg-foreground/10 data-popup-open:bg-foreground/6",
  variants: {
    state: {
      rest: "",
      selected:
        "bg-foreground/6 hover:bg-foreground/10 active:bg-foreground/14 data-popup-open:bg-foreground/10",
    },
  },
  defaultVariants: { state: "rest" },
});
