import type { ComponentProps } from "react";
import { tv } from "tailwind-variants/lite";

import type iconMotionFeatures from "@/lib/animated-icon-motion";
import { motionTransition } from "@/lib/motion-curves";

/**
 * The one frame of every animated icon: the Gelatin 24 grid, our own drawings. 24 box, a 1.5 stroke
 * (the Phosphor regular weight, 16 on its 256 grid), round caps and joins, points on whole or half
 * units, a live area of 3 to 21 (a pop or a burst may reach past it), soft corners of radius 2.5 to
 * 3. The icon is decoration (`aria-hidden`): the control around it owns the name, `aria-pressed`,
 * and any message.
 */
export const animatedIconFrame = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const satisfies ComponentProps<"svg">;

/**
 * The base classes. No size class: the size comes from the `width` and `height` of 24 in
 * `animatedIconFrame`, as a Phosphor icon has, so every parent rule that sizes an icon sizes ours
 * the same way. Hosts size icons with `[&_svg:not([class*='size-'])]:size-*` (Button, Icon Tile,
 * 24 places), which skips an icon with a `size-` class: a `size-4` here kept the Mic Permission
 * tile icon and the Speed Dial plus at 16px where an icon drew 20px (measured). `overflow-visible`:
 * a pop, a swing, or a burst reaches past the 24px box for a moment.
 * - `tailwind-variants/lite`: the same `tv` with no `tailwind-merge` of its own. One fixed look
 *   needs no merge (`cn` merges the app's classes), and the full entry added 12 KB gzip to a lone
 *   icon, the lite one 3.4 KB (rolldown, measured).
 * @see https://www.tailwind-variants.org/docs/getting-started#lite-mode
 */
export const animatedIconVariants = tv({ base: "shrink-0 overflow-visible" });

let motionLoad: Promise<typeof iconMotionFeatures> | null = null;

/**
 * The `features` of the `LazyMotion` of every animated icon: `domAnimation` loads in its own chunk
 * after the first render. One Bell Icon alone fell from 53.4 to 16.5 KB gzip in the first chunk
 * (rolldown, measured); the 29.7 KB of features load once per page, shared with any other lazy
 * Motion part.
 * - Safe because every icon rests on mount (`initial={false}`, `iconPlay` starts at `rest`): until
 *   the features load, the `m` parts render their `animate` values with no motion.
 * - One load per page; a failed load throws with context, and the next mount tries again.
 * @see https://motion.dev/docs/react-lazy-motion
 */
export function loadIconMotion() {
  motionLoad ??= import("@/lib/animated-icon-motion").then(
    (module) => {
      return module.default;
    },
    (cause: unknown) => {
      motionLoad = null;
      throw new Error("animated-icon: the Motion features did not load.", { cause });
    },
  );
  return motionLoad;
}

/** The styles every animated icon draws in, from one rule set. */
export const ANIMATED_ICON_VARIANTS = ["stroke", "solid", "duotone", "twotone", "bulk"] as const;

/** The corner sets every animated icon draws in. */
export const ANIMATED_ICON_CORNERS = ["round", "sharp"] as const;

export type AnimatedIconVariant = (typeof ANIMATED_ICON_VARIANTS)[number];
export type AnimatedIconCorners = (typeof ANIMATED_ICON_CORNERS)[number];

/** The props of every animated icon: an SVG with no children, a style, and a corner set. */
export type AnimatedIconSvgProps = Omit<ComponentProps<"svg">, "children"> & {
  /**
   * `stroke` (default): 1.5 strokes. `solid`: the body filled, inner details cut through.
   * `duotone`: a 40% fill under the stroke. `twotone`: the details at 40%. `bulk`: the body
   * filled at 40% with no outline, the details at full color.
   */
  variant?: AnimatedIconVariant | undefined;
  /** `round` (default): round caps and joins, soft corners. `sharp`: square caps, miter joins. */
  corners?: AnimatedIconCorners | undefined;
};

/** The second tone of every style: 40% of the icon color. */
const SECOND_TONE = 0.4;

/**
 * The one owner of the style rules. Each icon splits into a body (its main closed shape) and
 * details (knobs, holes, slots, waves); a style only decides how each draws, so all icons change
 * together. Parts meet edge to edge and never overlap: a detail that joins the body stops where its
 * cap meets the body's outer edge (a 1.5 stroke reaches 0.75 past its path).
 * - `fills`: the style fills bodies, so an open body draws its closed `fillD` outline.
 * - `cuts`: solid cuts inner details out of the body with a mask, so the page shows through.
 * - `circle`: an icon with no closed shape (a mark) borrows the keyline circle as its body.
 * - Twotone details share one `detail` group, so two touching 40% details never stack darker.
 * @see https://hugeicons.com/styles
 */
export function iconLook(
  variant: AnimatedIconVariant = "stroke",
  corners: AnimatedIconCorners = "round",
) {
  const fills = variant === "solid" || variant === "duotone" || variant === "bulk";
  const bodies = {
    stroke: {},
    twotone: {},
    solid: { fill: "currentColor" },
    duotone: { fill: "currentColor", fillOpacity: SECOND_TONE },
    bulk: { fill: "currentColor", opacity: SECOND_TONE },
  } as const;
  return {
    variant,
    sharp: corners === "sharp",
    fills,
    cuts: variant === "solid",
    circle: fills,
    /** Spread on the `<svg>`: the caps and joins of the corner set. */
    frame:
      corners === "sharp"
        ? ({ strokeLinecap: "square", strokeLinejoin: "miter" } as const)
        : ({} as const),
    /** Spread on a body path (or the mark circle). */
    body: bodies[variant],
    /** Spread on the group that holds the details. */
    detail: variant === "twotone" ? { opacity: SECOND_TONE } : {},
  };
}

export type IconLook = ReturnType<typeof iconLook>;

/**
 * The cut of the solid style: a `<mask>` over the filled body that keeps the body (`keep`) and
 * cuts the inner details (`cut`), so the page shows through them in any theme. User space and a
 * region of twice the box, so a stroke, a swing, or a pop never meets the default 10% edge. The
 * mask sits next to the body in the same Motion group, so its content moves with the body.
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/mask
 */
export const ICON_CUT = {
  mask: { maskUnits: "userSpaceOnUse", x: -12, y: -12, width: 48, height: 48 },
  keep: { fill: "white", stroke: "white" },
  cut: { fill: "none", stroke: "black" },
} as const;

/** The keyline circle (radius 9) that a mark borrows as its body in the fill styles. */
export const ICON_MARK_CIRCLE = "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0z";

/**
 * The style of a Motion part that turns or scales about a point (x, y) of the 24 grid: the one
 * owner of icon pivots. `view-box` measures the origin in the icon box, not the part's own box.
 * - Why `originX` and `originY`: Motion writes `transform-origin` from them on every play, so a
 *   `transformOrigin` string ("12px 3px") was replaced with `50% 50%` on the first play, and Bell
 *   swung about (12, 12), not its knob (measured in the browser, 2026-11-24). As fractions of the
 *   24 box, the origin stays on the grid point.
 * @see https://motion.dev/docs/react-motion-component#style
 */
export function iconPivot(x: number, y: number) {
  return { transformBox: "view-box", originX: x / 24, originY: y / 24 } as const;
}

/**
 * The props of the group that shrinks a mark into its circle, about the center (12, 12). The
 * stroke grows by the same factor, so the drawn stroke keeps the icon's width (1.5 by default).
 * Each icon passes its own `scale`: the largest that puts its farthest cap one stroke inside the
 * circle's inner edge (radius 8.25 - 1.5 - 0.75 = 6 units of reach), at most 0.7.
 */
export function iconMarkScale(scale: number, strokeWidth: number | string | undefined) {
  const width = typeof strokeWidth === "number" ? strokeWidth : Number(strokeWidth ?? 1.5) || 1.5;
  return {
    transform: `translate(12 12) scale(${scale}) translate(-12 -12)`,
    strokeWidth: width / scale,
  } as const;
}

/** The props of an icon that plays once on hover (Bell, Settings, Arrow, Search, Trash, Copy, Heart). */
export type AnimatedIconHoverProps = AnimatedIconSvgProps & {
  /** `hover` (default) plays once per hover or keyboard focus of the control around the icon. */
  trigger?: "hover" | "none" | undefined;
  /** Plays once each time this number changes (a new notice, a saved form). */
  play?: number | undefined;
};

/**
 * The Motion props of a play that runs once per count (a hover, a like, a press): spread them on
 * a Motion element. The count picks the variant `odd` or `even`, so each new count starts the
 * same keyframes again; 0 is `rest`, with no motion on mount.
 * - The first keyframe of each value becomes `null` (the value it has now), so a new play during
 *   a play goes on from where the part is, with no jump. A remount (`key`) would jump to rest and
 *   restart every child, such as the Play Pause morph.
 * @see https://motion.dev/docs/react-animation#keyframes
 */
export function iconPlay(count: number, keyframes: Record<string, readonly number[]>) {
  const frames = Object.fromEntries(
    Object.entries(keyframes).map(([name, values]) => {
      return [name, [null, ...values.slice(1)]];
    }),
  );
  const playVariant = count % 2 === 1 ? "odd" : "even";
  return {
    initial: false,
    variants: { rest: {}, odd: frames, even: frames },
    animate: count === 0 ? "rest" : playVariant,
  } as const;
}

/**
 * Our check on the 24 grid: a short leg of 4 units and a long leg of 11, centered, drawn from the
 * short leg so a draw reads from the start side. The one check path of the library: the Copy and
 * Check Icons, the Feedback mark, and the AI Drawn Check use it.
 */
export const ICON_CHECK_PATH = "M5.5 12.5l4 4L18.5 7.5";

/**
 * The pop of a mark that lands (the Copy check and cross, the Check Icon): it grows from 0.6,
 * passes its size, dips under it, and rests, as a jelly that settles. Keyframes on the `panel`
 * clock, not a spring: the `statusPop` spring peaked at 1.012 (traced), too small to see.
 */
export const ICON_POP = { from: 0.6, scale: [0.6, 1.16, 0.95, 1], times: [0, 0.45, 0.75, 1] };

/** Our cross: two strokes of 10 units through the center (Copy, Status). */
export const ICON_CROSS_PATHS = ["M7 7l10 10", "M17 7L7 17"] as const;

/** Our slash: from the top start corner to the bottom end corner of the live area (Eye, Mic). */
export const ICON_SLASH_PATH = "M4 4l16 16";

/** The error wobble in grid units: a shake that loses half its reach on each swing. */
export const ICON_WOBBLE = { x: [0, -2, 1.6, -1, 0.5, 0], times: [0, 0.2, 0.4, 0.6, 0.8, 1] };

/**
 * The Motion props of one mark stroke (a check, a cross arm, a slash): it draws in on `iconDraw`
 * after `delay`, and goes with a fast fade (`fadeExit`), so a new mark never waits for an old one
 * to draw back. On hide the stroke keeps its length while it fades and shortens only after: a
 * length cut to 0 in the first frame made the mark snap away before its fade showed (a 3.5px jump
 * in the Stage film gate on the Copy Button).
 */
export function iconStrokeDraw(shown: boolean, delay = 0) {
  return {
    initial: false,
    animate: shown ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
    transition: {
      pathLength: shown
        ? { ...motionTransition.iconDraw, delay }
        : { ...motionTransition.instant, delay: motionTransition.fadeExit.duration },
      opacity: shown ? { ...motionTransition.instant, delay } : motionTransition.fadeExit,
    },
  } as const;
}
