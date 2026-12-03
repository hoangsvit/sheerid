import { tv } from "tailwind-variants";

/**
 * The one media box of a content row or an empty state: `ItemMedia` and `EmptyMedia`.
 * - `icon`: a see-through box, `foreground` at 6%, not `muted`. A link Item turns `foreground/6` on
 *   hover, and in light mode that is almost the `muted` color, so a `muted` box vanished on hover.
 *   The see-through box steps up on the page, a card, a popover, and a hover fill alike. The icon
 *   is `foreground`.
 * - `image`: the picture fills the box (`object-cover`) and the box clips it to the radius.
 * - `size` follows the row: `default` 40px with radius 10 (icon 20), `sm` 32px with radius 8 (icon
 *   16), `xs` 24px with radius 6. These are the square Avatar radii at the same sizes. At `xs` an
 *   icon has no box: a 16px muted icon, so a 28px row keeps its height.
 */
export const mediaVariants = tv({
  base: "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  variants: {
    variant: {
      icon: "bg-foreground/6 text-foreground",
      image: "overflow-hidden [&_img]:size-full [&_img]:object-cover",
    },
    size: {
      default: "size-10 rounded-lg",
      sm: "size-8 rounded-md",
      xs: "size-6 rounded-sm",
    },
  },
  compoundVariants: [
    { variant: "icon", size: "default", class: "[&_svg:not([class*='size-'])]:size-5" },
    { variant: "icon", size: "sm", class: "[&_svg:not([class*='size-'])]:size-4" },
    {
      variant: "icon",
      size: "xs",
      class:
        "size-auto rounded-none bg-transparent text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
    },
  ],
  defaultVariants: { variant: "icon", size: "default" },
});
