import { tv } from "tailwind-variants";

/**
 * The one look of a text link: the Anchor, the Announcement Bar action, the Cookie Banner link, the
 * Map credits, and the Phone Display link use it.
 * - Rest: a 1px underline at 30% of the text color, at the font's underline place (`from-font`).
 *   Hover: the full text color on the `hover` clock. No weight change, so the width never moves.
 * - Focus: the ring (`ring-3 ring-ring/50`) on a 2px corner, with no browser outline.
 * - `underline`: `always` (a link in a sentence must show without color, WCAG 1.4.1), `hover`,
 *   `none`, or `dotted` (a muted dotted line under a text that opens a tooltip or a popup).
 *   `touch`: a 44px target on a coarse pointer, for a link that stands alone (not in a sentence).
 * @see https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
 */
export const linkUnderlineVariants = tv({
  base: [
    "rounded-xs decoration-1 outline-none [text-underline-position:from-font]",
    "transition-[color,text-decoration-color] duration-hover ease-hover",
    "focus-visible:ring-3 focus-visible:ring-ring/50",
  ],
  variants: {
    underline: {
      always: "underline decoration-current/30 hover:decoration-current",
      hover: "no-underline hover:underline",
      none: "no-underline",
      dotted: "underline decoration-muted-foreground decoration-dotted",
    },
    touch: {
      true: "hit-area",
      false: "",
    },
  },
  defaultVariants: { underline: "always", touch: false },
});

/**
 * The links inside a text block (a description, help text, an Alert): the `always` look of
 * `linkUnderlineVariants` on every `<a>` in the block, and the full text color on hover, so a link
 * in muted text and an Anchor beside it look the same. The classes are written out under `[&_a]:`
 * (Tailwind finds only whole class strings in the source), so a change to the link look is an edit
 * here and above.
 */
export const proseLinkVariants = tv({
  base: [
    "[&_a]:rounded-xs [&_a]:underline [&_a]:decoration-current/30 [&_a]:decoration-1 [&_a]:outline-none [&_a]:[text-underline-position:from-font]",
    "[&_a]:transition-[color,text-decoration-color] [&_a]:duration-hover [&_a]:ease-hover",
    "[&_a]:hover:text-foreground [&_a]:hover:decoration-current",
    "[&_a]:focus-visible:ring-3 [&_a]:focus-visible:ring-ring/50",
  ],
});

/**
 * The `dotted` look of `linkUnderlineVariants` under the `StatValue` of a token that opens a card
 * (Stat Inline): under the number only, not the change beside it. A `text-decoration` cannot do
 * it: the rolling digits are inline blocks, and a line never reaches into one. So a 1px dotted
 * edge in `muted-foreground` sits at the font's underline place: half the leading plus 0.06em up
 * from the line box bottom (`lh` units, every engine since 2023).
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/text-decoration#formal_definition
 */
export const valueDottedUnderlineVariants = tv({
  base: [
    "**:data-[slot=stat-value]:relative **:data-[slot=stat-value]:after:pointer-events-none **:data-[slot=stat-value]:after:absolute **:data-[slot=stat-value]:after:inset-x-0",
    "**:data-[slot=stat-value]:after:bottom-[calc((1lh-1em)/2+0.06em)] **:data-[slot=stat-value]:after:border-b **:data-[slot=stat-value]:after:border-dotted **:data-[slot=stat-value]:after:border-muted-foreground",
  ],
});
