import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

/**
 * The one glass look: every glass control, pill, toolbar, menu, and tooltip takes its fill, edge,
 * ink, and blur from here; add only size and padding.
 * - `tone`: on media, a photo or video does not follow the theme, so `dark` (default; black fill,
 *   white ink, reads on any photo), `light` (frosted white, black ink), and `clear` (a white tint
 *   that darkens and blurs the photo under it, so white ink reads on a bright photo too). On the
 *   page, `theme` follows light and dark (popover fill and ink).
 * - `fill`: `mark` for pills, icon buttons, bars, and toolbars; `panel` for menus, dialogs, and
 *   tooltips, which hold lines of text and need more fill.
 * - `interactive`: hover and press fills (the Button `media` look). The edge is an inset ring and
 *   the shine an inset shadow, so a part keeps its own `shadow-*`.
 */
const glassVariants = tv({
  base: "",
  variants: {
    tone: {
      dark: "text-white backdrop-blur-md",
      light: "text-[oklch(0.145_0_0)] backdrop-blur-md",
      clear:
        "text-white inset-shadow-[0_1px_0_oklch(1_0_0/35%)] text-shadow-[0_1px_2px_oklch(0_0_0/30%)]",
      theme: "text-popover-foreground backdrop-blur-md backdrop-saturate-150",
    },
    fill: {
      mark: "",
      panel: "",
    },
    interactive: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      tone: "dark",
      fill: "mark",
      class: "bg-[oklch(0.145_0_0/60%)] inset-ring inset-ring-[oklch(1_0_0/14%)]",
    },
    {
      tone: "dark",
      fill: "panel",
      // Glass shadows pair with the fill of each tone: they equal no elevation level.
      class:
        "bg-[oklch(0.145_0_0/90%)] shadow-[0_8px_24px_oklch(0_0_0/24%)] inset-ring inset-ring-[oklch(1_0_0/12%)]",
    },
    {
      tone: "light",
      fill: "mark",
      class: "bg-[oklch(1_0_0/72%)] inset-ring inset-ring-[oklch(0_0_0/6%)]",
    },
    {
      tone: "light",
      fill: "panel",
      class:
        "bg-[oklch(1_0_0/90%)] shadow-[0_8px_24px_oklch(0_0_0/16%)] inset-ring inset-ring-[oklch(0_0_0/6%)]",
    },
    // `brightness` darkens the photo under the tint: the white ink then reads on a bright photo
    // (the vase row) while the part shows almost no fill of its own.
    {
      tone: "clear",
      fill: "mark",
      class:
        "bg-[oklch(1_0_0/12%)] inset-ring inset-ring-[oklch(1_0_0/22%)] backdrop-blur-lg backdrop-brightness-[0.68] backdrop-saturate-150",
    },
    {
      tone: "clear",
      fill: "panel",
      class:
        "bg-[oklch(1_0_0/10%)] shadow-[0_8px_24px_oklch(0_0_0/20%)] inset-shadow-[0_1px_0_oklch(1_0_0/30%)] inset-ring inset-ring-[oklch(1_0_0/20%)] backdrop-blur-[20px] backdrop-brightness-[0.62] backdrop-saturate-[1.6]",
    },
    {
      tone: "theme",
      fill: "mark",
      class:
        "bg-popover/72 shadow-[0_8px_24px_oklch(0_0_0/8%)] inset-ring inset-ring-foreground/8 dark:shadow-[0_8px_24px_oklch(0_0_0/32%)] dark:inset-ring-foreground/10",
    },
    {
      tone: "theme",
      fill: "panel",
      class:
        "bg-popover/90 shadow-[0_8px_24px_oklch(0_0_0/12%)] inset-ring inset-ring-foreground/8 dark:shadow-[0_8px_24px_oklch(0_0_0/40%)] dark:inset-ring-foreground/10",
    },
    // Hover and press add fill: the part grows more solid under the pointer and never changes
    // its ink, so the label keeps its look.
    {
      tone: "dark",
      interactive: true,
      class: "hover:bg-[oklch(0.145_0_0/72%)] active:bg-[oklch(0.145_0_0/80%)]",
    },
    {
      tone: "light",
      interactive: true,
      class: "hover:bg-[oklch(1_0_0/84%)] active:bg-[oklch(1_0_0/92%)]",
    },
    {
      tone: "clear",
      interactive: true,
      class: "hover:bg-[oklch(1_0_0/20%)] active:bg-[oklch(1_0_0/26%)]",
    },
    {
      tone: "theme",
      interactive: true,
      class: "hover:bg-popover/84 active:bg-popover/92",
    },
  ],
  defaultVariants: { tone: "dark", fill: "mark", interactive: false },
});

type GlassTone = NonNullable<VariantProps<typeof glassVariants>["tone"]>;

export { glassVariants };
export type { GlassTone };
