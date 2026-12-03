"use client";

import type { ComponentProps } from "react";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

/**
 * The one loading ring of Gelatin UI: a 2px border in the current color with the right side clear,
 * turned with `transform` (`animate-spin`). Button, Toast, the Combobox status line, and the
 * `Spinner` below use it, so every loading state looks the same.
 * - The clear side is physical, not logical: a turning ring looks the same in both directions.
 * - It is not an svg, so `has-[svg]` padding in a Button only sees real icons.
 * - `size`: `sm` 12px (an `xs` Button, a Badge), `default` 16px, `lg` 24px (a page or panel that
 *   loads). The ring stays 2px at every size.
 * - `inline-block`: a `<span>` or `<output>` ring keeps its size outside a flex row.
 */
const spinnerVariants = tv({
  base: "inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent",
  variants: {
    size: {
      sm: "size-3",
      default: "size-4",
      lg: "size-6",
    },
  },
  defaultVariants: { size: "default" },
});

type SpinnerProps = ComponentProps<"output"> & VariantProps<typeof spinnerVariants>;

/*
 * - Sizes: `sm` 12px (in a Badge or an `xs` Button), `default` 16px (next to 14px text, in an Input
 *   Group, in an Empty state), `lg` 24px (a page or a panel that loads). The ring is 2px at every
 *   size.
 * - Color: the current text color (`border-current`). Set it with a text class
 *   (`text-muted-foreground`).
 * - It is a native `<output>` (role `status`). Set `aria-label` to name it for the language of the
 *   page or the task.
 */
/**
 * A ring that turns while something loads. It draws `spinnerVariants`, so a Spinner looks like the
 * ring in a loading Button, a Toast, and the Combobox status line.
 * ```tsx
 * <div className="flex items-center gap-6">
 *   <Spinner size="sm" />
 *   <Spinner />
 *   <Spinner size="lg" />
 * </div>
 * ```
 */
function Spinner({ className, size, ...props }: SpinnerProps) {
  return <output data-slot="spinner" className={spinnerVariants({ size, className })} {...props} />;
}

export { Spinner, spinnerVariants };
export type { SpinnerProps };
