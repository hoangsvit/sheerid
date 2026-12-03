import type { ComponentProps } from "react";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { cn } from "@/lib/utils";

/**
 * The look of a Card: a raised surface in the page flow.
 * - Surface: `card` with a 1px `border` and radius 14 (`rounded-xl`), the edge of Dialog and
 *   Popover. In light mode `card` is the page white, so the border alone separates it; in dark mode
 *   the card is one step up (0.205 on the 0.145 page). No shadow: only a floating panel casts one
 *   (popover `shadow-md`, dialog `shadow-lg`), and a shadow on a big box in the page flow makes it
 *   look like a large outline Button.
 * - Spacing: one CSS variable, `--card-spacing`, sets the block padding, the gap between the parts,
 *   and the side padding of each part (shadcn uses the same variable). `default` 16px, `sm` 12px
 *   (the compact scale). A `[--card-spacing:…]` in `className` replaces the size value
 *   (tailwind-merge groups an arbitrary property by its name).
 */
const cardVariants = tv({
  base: [
    "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl border border-border bg-card py-(--card-spacing) text-sm text-card-foreground",
    "has-[>[data-slot=aspect-ratio]:first-child]:pt-0 has-[>img:first-child]:pt-0",
    "has-[>[data-slot=aspect-ratio]:last-child]:pb-0 has-[>img:last-child]:pb-0",
  ],
  variants: {
    size: {
      default: "[--card-spacing:calc(var(--spacing)*4)]",
      sm: "[--card-spacing:calc(var(--spacing)*3)]",
    },
    /**
     * The edge of the card, at rest only; the text keeps its colors. No status colors: a state goes
     * in the content (a Badge, a status line), so the Card stays the plain shadcn surface.
     * - `selected`: `foreground` 40%, for the card whose content is open next to it.
     * - `dashed`: a dashed edge, for a guess, not a fact (a Smart Suggestion). The edge color fades
     *   on the `fade` clock.
     */
    variant: {
      default: "",
      selected: "border-foreground/40 transition-colors duration-fade ease-fade",
      dashed: "border-dashed",
    },
    /**
     * No padding and no gap (`--card-spacing` 0): the parts own their padding and sit between rules
     * (the Commit Card, the Pull Request Panel, the AI Code Review, the Browser Session). It
     * replaces the spacing of the size; the radius, the edge, and the variant stay.
     */
    flush: {
      true: "[--card-spacing:0px]",
    },
  },
  defaultVariants: { size: "default", variant: "default", flush: false },
});

type CardProps = ComponentProps<"div"> & VariantProps<typeof cardVariants>;

/*
 * - `size="sm"`: 12px padding and gaps, and a 14px title, for dense grids and a card inside a
 *   Dialog. For a list of rows, use `Item`, not a card per row.
 * - On a 375px phone the card fills the width; the text stays 14px.
 */
/*
 * It is a plain `<div>`
 * with no role, so a screen reader finds it by its title: put a heading in `CardTitle`
 * (`<CardTitle><h2>Team</h2></CardTitle>`) when the card starts a section of the page.
 */
/**
 * A box that groups one topic: a header, content, and a footer with actions.
 * ```tsx
 * <Card>
 *   <CardHeader>
 *     <CardTitle>Team plan</CardTitle>
 *     <CardDescription>12 seats, billed each year.</CardDescription>
 *   </CardHeader>
 *   <CardContent>Your next invoice is on 1 December 2026.</CardContent>
 * </Card>
 * ```
 */
function Card({
  className,
  size = "default",
  variant = "default",
  flush = false,
  ...props
}: CardProps) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      data-flush={flush || undefined}
      className={cardVariants({ size, variant, flush, className })}
      {...props}
    />
  );
}

type CardHeaderProps = ComponentProps<"div">;

/**
 * The title, the description, and the `CardAction`. It is a grid with one `1fr` column for the
 * text; the action goes to column 2, which the grid adds at its content width (an implicit `auto`
 * column), 16px from the text. So the header needs no column template, with or without an action.
 * The action is at the inline end (the left in right-to-left). Title and description are 4px
 * apart. With `className="border-b"`
 * the header gets the bottom padding, so the line has the same space on each side.
 */
function CardHeader({ className, ...props }: CardHeaderProps) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min grid-cols-1 items-start gap-x-4 gap-y-1 px-(--card-spacing) [.border-b]:pb-(--card-spacing)",
        className,
      )}
      {...props}
    />
  );
}

type CardTitleProps = ComponentProps<"div">;

/**
 * The title: 16/24 weight 600 in the heading font (`font-heading`; a project with no
 * `--font-heading` token keeps its body font), the overlay title size, one clear step under a 24px
 * page heading.
 * In a `sm` card it is 14/20 weight 600. Put a heading element inside when the card starts a
 * section, so screen reader users can jump to it.
 * - The `sm` size comes from a `group-data-[size=sm]/card:` class, which is more specific than a
 *   plain class. So in a `sm` card, `className="text-2xl"` has no effect (as in shadcn). For a big
 *   number in a dense card, use a `default` card with
 *   `className="[--card-spacing:calc(var(--spacing)*3)]"` (the `sm` spacing) and set the title size there (story "Stats").
 */
function CardTitle({ className, ...props }: CardTitleProps) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-6 font-semibold group-data-[size=sm]/card:text-sm group-data-[size=sm]/card:leading-5",
        className,
      )}
      {...props}
    />
  );
}

type CardDescriptionProps = ComponentProps<"p">;

/**
 * One or two lines under the title: a `<p>`, 14/20 muted. Every description part is a `<p>` (the
 * Base UI descriptions, Item, Frame, Empty); only `AlertDescription` is a `<div>`, because it holds
 * paragraphs and lists. Put text and inline elements in it, not a block (a list, a `<div>`).
 */
function CardDescription({ className, ...props }: CardDescriptionProps) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

type CardActionProps = ComponentProps<"div">;

/**
 * An action at the top inline-end corner of the header: a `sm` Button (28px), a Badge, or a ghost
 * `icon-sm` Menu trigger. It spans the title and description rows and sits at their top.
 */
function CardAction({ className, ...props }: CardActionProps) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

type CardContentProps = ComponentProps<"div">;

/**
 * The body of the card, with the card side padding. To go edge to edge (a table, a list, a
 * chart), give it `className="px-0"`, or give a child `-mx-(--card-spacing)`.
 */
function CardContent({ className, ...props }: CardContentProps) {
  return (
    <div data-slot="card-content" className={cn("px-(--card-spacing)", className)} {...props} />
  );
}

type CardFooterProps = ComponentProps<"div">;

/**
 * The actions of the card, in a row. It has no line and no fill by default: fewer lines in a
 * compact UI, the same as the overlay footer. Add `className="border-t"` for a line; the footer then
 * gets the top padding, so the line has the same space on each side. Put the actions at the end
 * with `justify-end gap-2`, or stack full-width buttons with `flex-col gap-2`.
 */
function CardFooter({ className, ...props }: CardFooterProps) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center px-(--card-spacing) [.border-t]:pt-(--card-spacing)",
        className,
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
};
export type {
  CardActionProps,
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardProps,
  CardTitleProps,
};
