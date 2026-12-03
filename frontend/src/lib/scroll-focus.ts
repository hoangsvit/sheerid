import { tv } from "tailwind-variants";

/**
 * The focus ring of a box that scrolls and takes keyboard focus: the one recipe for the Scroll Area
 * root (its Viewport takes focus), the Table frame (its scroll container takes focus), and the Code
 * Block (through the Scroll Area). Put it on the wrapper whose direct child takes focus
 * (`has-[>:focus-visible]`): a focus look on the scroll box itself is painted under its own
 * `sticky` children, and an `::after` inside the scroll box would scroll away.
 * - `outside` (default): the soft 3px ring (`ring/50`) past the edge as a box-shadow, and a
 *   `border` that turns `ring`.
 * - `inset`: the same 3px `ring/50` as an outline at `-outline-offset-3`, inside the edge, on an
 *   `::after` layer of the wrapper (`z-20`, above a `z-10` sticky head).
 * @see https://www.w3.org/TR/css-position-3/#sticky-pos
 */
export const scrollFocusVariants = tv({
  variants: {
    ring: {
      outside:
        "has-[>:is(:focus-visible,[data-stage-focused])]:border-ring has-[>:is(:focus-visible,[data-stage-focused])]:ring-3 has-[>:is(:focus-visible,[data-stage-focused])]:ring-ring/50 has-[>:is(:focus-visible,[data-stage-focused])]:outline-none",
      inset:
        "relative isolate after:pointer-events-none after:absolute after:inset-0 after:z-20 has-[>:is(:focus-visible,[data-stage-focused])]:border-ring has-[>:is(:focus-visible,[data-stage-focused])]:after:outline-3 has-[>:is(:focus-visible,[data-stage-focused])]:after:-outline-offset-3 has-[>:is(:focus-visible,[data-stage-focused])]:after:outline-ring/50 has-[>:is(:focus-visible,[data-stage-focused])]:after:outline-solid",
    },
  },
  defaultVariants: { ring: "outside" },
});
