"use client";

import { tv } from "tailwind-variants";

import { AnimatedIconBody } from "@/components/icons/animated-icon-body";
import { animatedIconFrame, animatedIconVariants, iconLook } from "@/lib/animated-icon";
import type { AnimatedIconSvgProps } from "@/lib/animated-icon";
import { cn } from "@/lib/utils";

/** The directions of the Animated Chevron Icon. */
export const ANIMATED_CHEVRON_ICON_DIRECTIONS = ["down", "end"] as const;

/** Our chevrons: arms of 4.5 units at 45°, the tip 2.25 units past the center. */
const POINTS = {
  down: "M7.5 10l4.5 4.5L16.5 10",
  end: "M10 7.5l4.5 4.5L10 16.5",
};
/** A mark: in the fill styles it shrinks to 0.7 inside the keyline circle (reach 4.92). */
const MARK = 0.7;
/**
 * The turn on the spring, about its own center. Open: a down chevron points up (180°), an end
 * chevron points down (90°).
 */
const chevronPathVariants = tv({
  base: "origin-center [transition-property:rotate] duration-spring-panel-bounce ease-spring-panel-bounce [transform-box:fill-box]",
  variants: { direction: { down: "data-open:rotate-180", end: "data-open:rotate-90" } },
});
export type AnimatedChevronIconProps = AnimatedIconSvgProps & {
  /** `down` (default) for a panel that opens below, `end` for a row that opens rows under it. */
  direction?: (typeof ANIMATED_CHEVRON_ICON_DIRECTIONS)[number] | undefined;
  /** Open: the chevron turns (down → up, end → down) on the `panelBounce` spring. */
  open?: boolean | undefined;
};

/*
 * - `end` points to the end side: right, and left in right to left (`rtl:-scale-x-100`).
 * - `variant` and `corners` pick one of the ten styles of the set.
 */
/**
 * A chevron that turns with a small overshoot when its panel opens. Our own drawing on the Gelatin
 * 24 grid (`lib/animated-icon`).
 * - `open` alone drives it, so it works in any control: a CSS transition turns the chevron on the
 *   `panelBounce` spring as a `linear` curve (`ease-spring-panel-bounce`, about 10% past its angle,
 *   then rest), so it installs no Motion. A change mid-turn turns back from the angle it has. A
 *   host with Base UI state passes it from the part's render state.
 * ```tsx
 * <AnimatedChevronIcon open={open} />
 * ```
 */
export function AnimatedChevronIcon({
  direction = "down",
  open = false,
  variant,
  corners,
  className,
  ...props
}: AnimatedChevronIconProps) {
  const look = iconLook(variant, corners);
  return (
    <svg
      data-slot="animated-chevron-icon"
      data-open={open ? "" : undefined}
      data-variant={look.variant}
      {...animatedIconFrame}
      {...look.frame}
      className={cn(animatedIconVariants(), direction === "end" && "rtl:-scale-x-100", className)}
      {...props}
    >
      <AnimatedIconBody variant={look.variant} mark={MARK} strokeWidth={props.strokeWidth}>
        <path
          d={POINTS[direction]}
          data-open={open ? "" : undefined}
          className={chevronPathVariants({ direction })}
        />
      </AnimatedIconBody>
    </svg>
  );
}
