"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { glassVariants } from "@/lib/glass";
import { statusToneSlots } from "@/lib/status-tone-look";

/**
 * The base of a Badge with no colors: the box, the icon slots, the focus ring, the link target, the
 * sizes, and `rounded`. `badgeVariants` adds the colors on top of it; an item with its own look (AI
 * Status Badge, Item Status Badge) extends this base.
 * - Size: 20px high (`h-5`), 12/16 weight 500, 8px side padding (6px on an icon side), 4px gap,
 *   12px icons: smaller than the 24px `xs` Button, so it never reads as a control or grows on
 *   phones.
 * - `rounded`: `full` (default), a pill, or `default`, the 6px chip corner (`rounded-sm`,
 *   `#/lib/chip`), for a row of square-cornered tags.
 * - `size="lg"`: 24px high, 14/20 text, 10px side padding (8px on the icon side), 14px icons and
 *   Spinner.
 */
const badgeBaseVariants = tv({
  base: [
    "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border border-transparent px-2 text-xs leading-4 font-medium whitespace-nowrap outline-none [button&]:cursor-pointer",
    "has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
    "*:data-[slot=spinner]:size-3 [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-3",
    "focus-visible:ring-3 focus-visible:ring-ring/50",
    "[:is(a,button)&]:hit-area [:is(a,button)&]:overflow-visible",
  ],
  variants: {
    size: {
      default: "",
      lg: "h-6 px-2.5 text-sm leading-5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 *:data-[slot=spinner]:size-3.5 [&>svg:not([class*='size-'])]:size-3.5",
    },
    rounded: {
      default: "rounded-sm",
      full: "rounded-full",
    },
  },
  defaultVariants: { size: "default", rounded: "full" },
});

/**
 * The look of a Badge: the shadcn colors on `badgeBaseVariants`, plus our looks of the same parts.
 * - `destructive`, `success`, `warning`, `info`: a soft status tint under the status text, with
 *   hover, press, and a ring of the same color on a link. A neutral status is `secondary`.
 * - `dashed`: a mode, not a status (the Private Chat Mode pill): a dashed edge.
 * - `media`: the one pill on a picture or a video, a duration or a count, in dark glass in both
 *   themes with tabular numbers; when it is not a link the pointer goes through.
 * - On a dark fill (a credit cost in a `default` Button), put the `inverse` class on the badge.
 */
const badgeVariants = tv({
  extend: badgeBaseVariants,
  variants: {
    variant: {
      default:
        "bg-primary text-primary-foreground [:is(a,button)&]:hover:bg-primary/90 [:is(a,button)&]:active:bg-primary/85",
      secondary:
        "bg-secondary text-secondary-foreground [:is(a,button)&]:hover:bg-secondary/80 [:is(a,button)&]:active:bg-secondary/70",
      destructive:
        "bg-destructive-soft text-destructive-soft-foreground focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 [:is(a,button)&]:hover:bg-destructive/20 [:is(a,button)&]:active:bg-destructive/24",
      outline:
        "border-border text-foreground focus-visible:border-ring [:is(a,button)&]:hover:bg-foreground/6 [:is(a,button)&]:active:bg-foreground/10",
      ghost:
        "text-foreground [:is(a,button)&]:hover:bg-foreground/6 [:is(a,button)&]:active:bg-foreground/10",
      link: "text-foreground underline-offset-4 [:is(a,button)&]:hover:underline [:is(a,button)&]:active:text-muted-foreground [:is(a,button)&]:active:underline",
      // A "Paid" or "Live" status, and the good change of a Stat (`Delta`).
      success: [
        statusToneSlots.success.soft,
        statusToneSlots.success.softText,
        "focus-visible:ring-success/20 dark:focus-visible:ring-success/40 [:is(a,button)&]:hover:bg-success/20 [:is(a,button)&]:active:bg-success/24",
      ],
      // A "Pending" or "Trial ends soon" status.
      warning: [
        statusToneSlots.warning.soft,
        statusToneSlots.warning.softText,
        "focus-visible:ring-warning/30 [:is(a,button)&]:hover:bg-warning/20 [:is(a,button)&]:active:bg-warning/24",
      ],
      // A "Beta" or "New" note.
      info: [
        statusToneSlots.info.soft,
        statusToneSlots.info.softText,
        "focus-visible:ring-info/30 [:is(a,button)&]:hover:bg-info/20 [:is(a,button)&]:active:bg-info/24",
      ],
      dashed:
        "border-dashed border-muted-foreground text-foreground [:is(a,button)&]:hover:bg-foreground/6 [:is(a,button)&]:active:bg-foreground/10",
      media: [
        glassVariants({ tone: "dark" }),
        "tabular-nums [:not(a,button)&]:pointer-events-none",
      ],
    },
  },
  defaultVariants: { variant: "default", size: "default", rounded: "full" },
});

type BadgeProps = useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

/*
 * A badge that only
 * shows more about itself (a Tooltip with the reason of a status) may be a button with the same
 * look: pass the Base UI Button, `render={<ButtonPrimitive />}` (`@base-ui/react/button`), not a
 * raw `<button />`, so it gets the Base UI button behavior (focus while disabled, the `type`). For
 * an action, use a `Button` with `size="xs"`.
 * - Icons: put a 12px icon first with `data-icon="inline-start"` or last with
 *   `data-icon="inline-end"`, so the padding on that side drops to 6px.
 * - Loading: `<Spinner data-icon="inline-start" />` with the status word in the badge.
 */
/**
 * A short tag next to content: a status, a count, a plan name, or a label on a row. It renders a
 * `<span>`. To make it a link, pass `render={<a href="/changelog" />}` (or a router link): it then
 * gets the hover, the focus ring, and the touch target. Put the status word in a status badge, so
 * color is never the only sign.
 * ```tsx
 * <Badge variant="success">
 *   <SealCheckIcon data-icon="inline-start" />
 *   Paid
 * </Badge>
 * ```
 */
function Badge({
  className,
  variant = "default",
  size = "default",
  rounded = "full",
  render,
  ...props
}: BadgeProps) {
  const ownProps: useRender.ElementProps<"span"> & {
    "data-slot": string;
    "data-variant": string;
    "data-size": string;
    "data-rounded": string;
  } = {
    "data-slot": "badge",
    "data-variant": variant,
    "data-size": size,
    "data-rounded": rounded,
    className: badgeVariants({ variant, size, rounded, className }),
  };
  return useRender({ render, defaultTagName: "span", props: mergeProps<"span">(ownProps, props) });
}

export { Badge, badgeBaseVariants, badgeVariants };
export type { BadgeProps };
