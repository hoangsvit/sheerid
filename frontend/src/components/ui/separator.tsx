"use client";

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { statusToneSlots } from "@/lib/status-tone-look";
import { cn } from "@/lib/utils";

/**
 * The look of a Separator.
 * - The orientation is a variant with plain classes, not `data-[orientation=…]:` classes, so a
 *   `className` replaces a size or an alignment through `tailwind-merge` (`self-center` over
 *   `self-stretch`); an attribute selector would beat it.
 * - `vertical`: `self-stretch` fills the row; a shorter line needs both `h-4 self-center`.
 * - `tone` sets the text color, and every `variant` paints in `currentColor`, so the tone colors
 *   every variant. `dashed`, `dotted`, and `fade` are gradients. The Decorative Separator extends
 *   this recipe with its own patterns (`squiggle`, `zigzag`, `stitch`).
 */
const separatorVariants = tv({
  base: "relative shrink-0 overflow-hidden",
  variants: {
    orientation: { horizontal: "w-full", vertical: "self-stretch" },
    variant: {
      solid: "bg-current",
      dashed: {},
      dotted: {},
      double: {},
      fade: {},
    },
    tone: {
      default: "text-border",
      muted: "text-muted-foreground",
      primary: "text-primary",
      success: statusToneSlots.success.softText,
      warning: statusToneSlots.warning.softText,
      destructive: statusToneSlots.destructive.softText,
      info: statusToneSlots.info.softText,
    },
  },
  compoundVariants: [
    { orientation: "horizontal", variant: ["solid", "fade"], class: "h-px" },
    { orientation: "vertical", variant: ["solid", "fade"], class: "w-px" },
    { orientation: "horizontal", variant: ["dashed", "dotted"], class: "h-0.5" },
    { orientation: "vertical", variant: ["dashed", "dotted"], class: "w-0.5" },
    {
      orientation: "horizontal",
      variant: "double",
      class: "h-0.75 border-y border-current",
    },
    {
      orientation: "vertical",
      variant: "double",
      class: "w-0.75 border-x border-current",
    },
    {
      orientation: "horizontal",
      variant: "dashed",
      class:
        "[background-image:repeating-linear-gradient(to_right,currentColor_0_6px,transparent_6px_10px)]",
    },
    {
      orientation: "vertical",
      variant: "dashed",
      class:
        "[background-image:repeating-linear-gradient(to_bottom,currentColor_0_6px,transparent_6px_10px)]",
    },
    {
      orientation: "horizontal",
      variant: "dotted",
      class:
        "[background-image:radial-gradient(circle_closest-side,currentColor_98%,transparent)] [background-size:6px_2px] [background-repeat:repeat-x]",
    },
    {
      orientation: "vertical",
      variant: "dotted",
      class:
        "[background-image:radial-gradient(circle_closest-side,currentColor_98%,transparent)] [background-size:2px_6px] [background-repeat:repeat-y]",
    },
    {
      orientation: "horizontal",
      variant: "fade",
      class:
        "[background-image:linear-gradient(to_right,transparent,currentColor_30%_70%,transparent)]",
    },
    {
      orientation: "vertical",
      variant: "fade",
      class:
        "[background-image:linear-gradient(to_bottom,transparent,currentColor_30%_70%,transparent)]",
    },
  ],
  defaultVariants: { orientation: "horizontal", variant: "solid", tone: "default" },
});

type SeparatorProps = Omit<SeparatorPrimitive.Props, "className" | "children"> & {
  className?: string;
  /** The line pattern. Default: `solid`. */
  variant?: VariantProps<typeof separatorVariants>["variant"];
  /** The color, from the shared tokens. Default: `default` (the border color). */
  tone?: VariantProps<typeof separatorVariants>["tone"];
  /**
   * Content in the middle of a horizontal line: "or", a date, an icon. The line then splits in two
   * halves around it, and a text label is the name that screen readers hear.
   */
  children?: ReactNode;
};

/*
 * Screen readers hear a
 * separator with its orientation (Base UI sets `role="separator"` and `aria-orientation`).
 * - Horizontal (default): fills the width. The parent gap sets the space on each side.
 * - `orientation="vertical"`: fills the height of the row. Next to text or icons, make it shorter
 *   and keep it in the middle of the row with `h-4 self-center`.
 * - `variant`: `solid`, `dashed`, `dotted`, `double`, `fade`. A wavy, zigzag, or stitched line is
 *   the Decorative Separator.
 * - `children`: a label in the middle. The root is then a row (the two halves and the label); the
 *   halves are `aria-hidden`, and a string label becomes the `aria-label` of the separator.
 * - Use space, not a line, when space alone groups the content.
 */
/**
 * A line between groups of content.
 * ```tsx
 * <div className="flex w-96 max-w-full flex-col gap-4 text-sm">
 *   <div className="flex flex-col gap-1">
 *     <p className="font-medium text-foreground">Gelatin UI</p>
 *   </div>
 *   <Separator />
 *   <p className="text-muted-foreground">MIT license · v0.1.0</p>
 * </div>
 * ```
 */
function Separator({
  className,
  orientation = "horizontal",
  variant = "solid",
  tone = "default",
  children,
  ...props
}: SeparatorProps) {
  const root = separatorVariants({ orientation, variant, tone });
  const label = separatorLabelVariants();

  if (children !== undefined && orientation === "horizontal") {
    return (
      <SeparatorPrimitive
        data-slot="separator"
        data-variant={variant}
        orientation={orientation}
        aria-label={typeof children === "string" ? children : undefined}
        className={label.root({ className })}
        {...props}
      >
        <span aria-hidden className={cn(root, label.half())} />
        <span data-slot="separator-label" className={label.label()}>
          {children}
        </span>
        <span aria-hidden className={cn(root, label.half())} />
      </SeparatorPrimitive>
    );
  }

  return (
    <SeparatorPrimitive
      data-slot="separator"
      data-variant={variant}
      orientation={orientation}
      className={cn(root, className)}
      {...props}
    />
  );
}

/**
 * The row of a labeled separator: two halves and the label, 12px apart. The Decorative Separator
 * draws its label row with it too. The label may shrink and wrap (`min-w-0`, balanced lines): a
 * translated label ("Ou continuez avec votre adresse e-mail") ran 36px past a 320px phone and
 * scrolled the page sideways. Each half keeps 16px (`min-w-4`), so the line still shows.
 */
const separatorLabelVariants = tv({
  slots: {
    root: "flex w-full shrink-0 items-center gap-3",
    half: "min-w-4 flex-1",
    label:
      "flex min-w-0 items-center gap-1.5 text-center text-xs text-balance text-muted-foreground",
  },
});

export { Separator, separatorLabelVariants, separatorVariants };
export type { SeparatorProps };
