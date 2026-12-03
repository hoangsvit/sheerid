"use client";

import type { HTMLProps } from "@base-ui/react/types";
import { spring } from "motion/react";
import type { HTMLMotionProps, MotionStyle } from "motion/react";
import type { CSSProperties } from "react";

import type { MotionScope, MotionVarStyle } from "@/lib/motion-engine";

/**
 * The Motion for React layer of the motion system. Three parts: the Motion for React re-exports,
 * the numbers of `#/lib/motion-curves` and the runtime of `#/lib/motion-engine` (re-exported here,
 * so a component keeps one import), and the prop helpers that let a Base UI part render through a
 * Motion element. Import it only for an `m` element or a Motion hook: the CSS recipes live in
 * `#/lib/motion-look`, so a CSS-only item installs no Motion. The presets live in
 * `#/lib/motion/motion-variants-motion`, and the chart values in `#/lib/chart-motion`. A component
 * never writes its own duration, curve, or spring.
 * @see packages/tokens/src/motion-timing.css
 * @see https://motion.dev/docs/react-lazy-motion
 * @see https://motion.dev/docs/react-reduce-bundle-size
 */

/**
 * The small Motion engine (`motion/mini`, about 2.5 KB): one imperative Web Animation on an
 * element, with no React tree and no `LazyMotion`. For a hook that animates an element it already
 * holds (`usePageMotion`, the page change of the date grids), where an `m` element would add the 29
 * KB `domAnimation` features for one value. Code with no Motion for React part imports it from
 * `#/lib/motion-engine`, which owns it.
 * @see https://motion.dev/docs/animate#mini
 */
export { animateMini } from "@/lib/motion-engine";

/**
 * A curve as a function of progress (`EASE_PANEL` → `(t) => eased t`), for an engine that takes an
 * easing function instead of a CSS curve: the camera moves of the Map (MapLibre `easeTo({ easing })`).
 * It re-exports Motion's solver, so the Map moves on the same curve numbers as every CSS part.
 * @see https://motion.dev/docs/cubic-bezier
 */
export { cubicBezier } from "motion/react";

/**
 * The Motion for React parts that a component with its own Motion element needs (Burger Menu Icon,
 * Copy Button, Indicator, Code Block): the one entry for Motion in the components, so no component
 * file imports `motion/react` and the version is pinned in one registry item
 * (`@gelatin-ui/motion`).
 * - `m` with `LazyMotion` and `domAnimation` (about 29 KB gzip with the features); `domMax` adds
 *   `layout`, `layoutId`, and `drag` (about 43 KB). Never the full `motion` component: it throws
 *   under a user's `<LazyMotion strict>`.
 * - Re-exports tree-shake: an entry that takes only `animateMini` and `motionTransition` from this
 *   file bundles 3.9 KB gzip (measured).
 * @see https://motion.dev/docs/react-lazy-motion
 */
export {
  AnimatePresence,
  LazyMotion,
  PresenceContext,
  domAnimation,
  domMax,
  useIsPresent,
  usePresence,
} from "motion/react";
export type {
  AnimationSequence,
  HTMLMotionProps,
  TargetAndTransition,
  Transition,
  Variants,
} from "motion/react";
export * as m from "motion/react-m";

/**
 * Motion values and the imperative `animate` of Motion for React, for a component that runs its own
 * gestures (the Lightbox: swipe, drag to close, pinch, pan). A gesture writes a value in each
 * pointer frame (`value.set`), React does not render, and `animate(value, …)` takes the speed that
 * the value had at release (`value.getVelocity`), so a spring starts with the finger's speed.
 * - `animate` on a value runs in JavaScript on each frame, not as a Web Animation: Base UI cannot
 *   see it (`getAnimations`), so a component that closes with it ends the close itself.
 * - The transitions still come from `motionTransition`: a component never writes its own numbers.
 * @see https://motion.dev/docs/react-motion-value
 * @see https://motion.dev/docs/react-use-motion-value-event
 * @see https://motion.dev/docs/animate
 */
export {
  animate,
  motionValue,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";

/**
 * A Motion value that follows another one on a spring, for a part that follows the pointer in each
 * frame (the Pointer Proximity): the target changes on each `pointermove`, and the spring keeps its
 * speed when the target moves on. Since Motion 14.12 a `visualDuration` spring keeps it too (14.4
 * dropped it), so a spring token of either form works.
 * @see https://motion.dev/docs/react-use-spring
 */
export { useSpring } from "motion/react";

/**
 * Motion's spring generator, for an engine that steps many values in one frame loop (the charts):
 * `spring({ keyframes, stiffness, damping, velocity })` returns `next(t)`, and in Motion 14.4 also
 * `velocity(t)` and `retarget(keyframes, velocity)`, so a value aimed at a new target keeps its
 * speed with no new object. One Motion value per point cost a 132ms frame at 10k points (spike 1);
 * the generators kept every frame under 24ms.
 * @see https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/generators/spring.ts
 */
export { spring } from "motion/react";

/**
 * Motion's inertia generator:
 * `inertia({ keyframes: [from], velocity, power, timeConstant, min, max, modifyTarget })` returns
 * `next(t)`, a decay to `from + power × velocity` that springs back from `min` or `max` when it
 * crosses one. Step it in a frame loop: `animate` of a Motion value with `type: "inertia"`, `min`,
 * `max`, and `modifyTarget` ended on its first frame in Motion 14.4 (the Ruler Slider flick stayed
 * where the finger lifted).
 * @see https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/generators/inertia.ts
 */
export { inertia } from "motion/react";

/**
 * Motion's frame loop: a callback in `frame.update` runs in the next animation frame, before Motion
 * writes styles, with `time.now` equal to that frame's timestamp. An animation started there gets a
 * start time on the frame clock instead of the time of the event, so its first painted frame is
 * always one frame of progress, never zero or two (the Dynamic Island, measured with a
 * `ResizeObserver`). `cancelFrame` drops a queued callback (`frame.update` returns it), so a part
 * that unmounts runs no late job.
 * @see https://motion.dev/docs/frame
 */
export { cancelFrame, frame } from "motion/react";
export type { AnimationPlaybackControlsWithThen, MotionStyle, MotionValue } from "motion/react";

/**
 * The Motion system parts of Motion for React 14.13: a scope that owns the work of one component
 * and cleans it up (`useScopeMotion`), subtree defaults (`MotionConfig`), shared layout groups,
 * presence data, the pinch feature set for `LazyMotion`, template and time values, and the page
 * transition part (`AnimateView`, React 19.3). The React-free half (scopes, gestures, frames for
 * tests) lives in `#/lib/motion-engine`.
 * @see https://motion.dev/docs/react-use-scope-motion
 * @see https://motion.dev/docs/react-animate-view
 */
export {
  LayoutGroup,
  MotionConfig,
  pinchFeatures,
  useMotionTemplate,
  usePresenceData,
  useScopeMotion,
  useTime,
} from "motion/react";
export { AnimateView } from "motion/react-animate-view";
export type { Timeline } from "motion/react";

/**
 * The scoped animation and scroll hooks of Motion for React, for the text effects. They animate
 * many plain spans without one `m` element each.
 * - `useAnimate`: a scope ref and an `animate` that runs on elements inside the scope and stops
 *   them all when the component unmounts. One call with a delay function staggers 100 spans at the
 *   cost of one animation start, where 100 `m.span` elements would mount 100 Motion nodes.
 * - The view and tab watch is not here: `useShown` (`#/hooks/use-shown`) and `watchView`
 *   (`#/lib/view-watch`) are the one shown rule.
 * @see https://motion.dev/docs/react-use-animate
 * @see https://motion.dev/docs/react-use-scroll
 */
export { useAnimate, useScroll, useVelocity } from "motion/react";

/**
 * Motion's step function for a group that starts piece by piece: `stagger(step, { from })` gives
 * the delay of piece `i` of `total`. The text effects read it through `staggerRanks`
 * (`#/lib/stagger-order`), which adds a seeded random order (Motion's `"random"` uses
 * `Math.random`, so a trace would differ each run).
 * @see https://motion.dev/docs/stagger
 */
export { stagger } from "motion/react";
export type { DOMKeyframesDefinition, UseInViewOptions, UseScrollOptions } from "motion/react";

/**
 * The drag gesture of Motion for React, for a component that drags with `drag` on an `m` element (the
 * Swipe Actions row, under `domMax`). `useDragControls` starts the drag from the component's own
 * `pointerdown` (with `dragListener={false}`), so the component decides which presses may drag: Motion
 * then sets no `touch-action` itself, and the component sets it. `PanInfo` is the `onDrag*` payload
 * (pointer offset and speed in px/s).
 * @see https://motion.dev/docs/react-drag
 * @see https://motion.dev/docs/react-use-drag-controls
 */
export { useDragControls } from "motion/react";
export type { PanInfo } from "motion/react";

/**
 * The numbers (`#/lib/motion-curves`) and the React-free runtime (`#/lib/motion-engine`), with
 * the same names here: a component that already uses Motion for React keeps one import, and a
 * machine or a lib imports the layer it needs.
 */
export {
  MotionGlobalConfig,
  addPinchListeners,
  animateLayout,
  arc,
  drag,
  hover,
  mapValue,
  pinch,
  press,
  processFrame,
  resize,
  scopeMotion,
  springValue,
  transformValue,
  motionBrowserSpring,
} from "@/lib/motion-engine";
export {
  EASE_MORPH,
  EASE_OUT,
  EASE_PANEL,
  EASE_PANEL_CSS,
  EASE_SINE,
  MOTION_LOADING_DELAY,
  MOTION_RELEASE,
  MOTION_SPRINGS,
  MOTION_STAGGER,
  STAGGER,
  cssEase,
  motionSpring,
  motionTransition,
  springPhysics,
  withMotionSpeed,
} from "@/lib/motion-curves";
export type { MotionScope, MotionVarStyle };
export type { MotionSpringName, SpringRole } from "@/lib/motion-curves";

/**
 * The step between the pieces of a text effect, in seconds, by piece size: a letter, a word, or a
 * line. A longer piece waits longer, so each one reads as its own step.
 * - `spread`: the most time from the first start to the last start. A text with many pieces gets a
 *   smaller step, so a paragraph of 120 words starts its last word at 0.8s, not at 6s.
 */
export const TEXT_STAGGER = { grapheme: 0.02, word: 0.05, line: 0.12, spread: 0.8 } as const;

/**
 * A physics spring of `motionTransition` as CSS timing:
 * `{ duration: "660ms", easing: "linear(…)" }`, for a CSS transition that must bounce (the Gooey
 * Accordion panel height with `overshoot`). Base UI waits only for transitions it can see, so a
 * panel height stays a CSS transition; `linear` holds values over 1, so it can overshoot.
 * - Steps of 10ms (67 points for `panelBounce`). Motion's own `toString` steps 30ms, and its peak
 *   read as a corner. The spring rests at 0.1% (`restDelta`), so the last step is 0.3px of a 300px
 *   panel; Motion's default 1% left a 3px snap at the end.
 * - `heldEasing`: the same curve, held at 1 from its first arrival, for a move that cannot pass its
 *   end (a height that closes to 0 would come back 0.6px on the swing back).
 * @see https://developer.mozilla.org/docs/Web/CSS/easing-function/linear
 */
export function springTiming(transition: {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}) {
  const generator = spring({
    keyframes: [0, 1],
    stiffness: transition.stiffness,
    damping: transition.damping,
    mass: transition.mass,
    restDelta: 0.001,
    restSpeed: 0.01,
  });
  const points: number[] = [];
  let time = 0;
  // A spring that never rests stops at 2s, so a bad input cannot hang the page.
  for (; time <= 2000; time += 10) {
    const state = generator.next(time);
    points.push(Math.round(state.value * 10_000) / 10_000);
    if (state.done) {
      break;
    }
  }
  points[points.length - 1] = 1;
  const arrival = points.findIndex((point) => {
    return point >= 1;
  });
  const held = points.map((point, index) => {
    return index >= arrival ? 1 : point;
  });
  return {
    duration: `${Math.min(time, 2000)}ms`,
    easing: `linear(${points.join(", ")})`,
    heldEasing: `linear(${held.join(", ")})`,
  };
}

/**
 * The prop names that Motion takes for its own events. A Motion element never passes them to the
 * DOM, and their types differ from the React DOM ones: `onAnimationStart` gets a Motion target,
 * not a CSS `AnimationEvent`, and `onDrag*` are Motion pan gestures, not HTML drag and drop. An
 * component that renders a Base UI part through Motion omits them from its props type, so TypeScript
 * reports a native handler that would never run.
 */
export type MotionOwnedProp = "onAnimationStart" | "onDrag" | "onDragEnd" | "onDragStart";

/**
 * The props that Base UI gives a `render` function (`HTMLProps`), made safe for a Motion element:
 * it removes the `MotionOwnedProp` names and returns the rest unchanged (ref, id, role, ARIA,
 * focus and key handlers, `className`, `style`, children). This replaces the cast
 * `props as HTMLMotionProps<"div">` of the Base UI handbook, which hides the four type clashes.
 * Base UI sets none of the four names on its parts, so nothing of Base UI is lost.
 * - `style`: React types each CSS property as `X | undefined`, and Motion types the transform
 *   names (`x`, `y`, `scale`, `rotate`) with no `undefined`. With `exactOptionalPropertyTypes` a
 *   React `CSSProperties` never fits `MotionStyle` by type, although the values are the same.
 * @see node_modules/@base-ui/react/docs/react/handbook/animation.md
 */
export function toMotionProps(props: HTMLProps): HTMLMotionProps<"div"> {
  const {
    onAnimationStart: _onAnimationStart,
    onDrag: _onDrag,
    onDragEnd: _onDragEnd,
    onDragStart: _onDragStart,
    style,
    ...rest
  } = props;
  if (style === undefined) {
    return rest;
  }
  const definedStyle = isMotionStyle(style) ? style : withoutUndefined(style);
  return { ...rest, style: definedStyle };
}

/** True when no key of the style is set to `undefined`: the only gap to `MotionStyle`. */
function isMotionStyle(style: CSSProperties): style is CSSProperties & MotionStyle {
  return Object.values(style).every((value) => {
    return value !== undefined;
  });
}

/** A copy of the style with the `undefined` keys removed. */
function withoutUndefined(style: CSSProperties): MotionStyle {
  const copy: CSSProperties = { ...style };
  for (const [key, value] of Object.entries(copy)) {
    if (value === undefined) {
      Reflect.deleteProperty(copy, key);
    }
  }
  return isMotionStyle(copy) ? copy : {};
}
