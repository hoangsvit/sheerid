"use client";

import { spring as springGenerator } from "motion";
import type { MotionValue } from "motion";
import type { MotionStyle } from "motion/react";

import { motionSpring } from "@/lib/motion-curves";
import type { MotionSpringName } from "@/lib/motion-curves";

/**
 * The React-free Motion runtime: the plain `motion` entry (animate, values, frames, gestures,
 * scopes) and `motion/mini`, for a lib, a machine, or a hook that animates with no Motion for React
 * part. The numbers live in `#/lib/motion-curves`, which imports no Motion, so an item that needs
 * only a curve or a clock installs no `motion` package.
 * @see https://motion.dev/docs/animate
 */

/**
 * Motion values, the imperative `animate`, and the frame loop of the `motion` entry: the same
 * functions that `motion/react` exports, with no React (see `#/lib/motion` for each one's notes).
 * @see https://motion.dev/docs/frame
 */
export {
  animate,
  cancelFrame,
  cubicBezier,
  frame,
  frameData,
  motionValue,
  spring,
  stagger,
} from "motion";
/**
 * The React-free Motion system API of 14.13: scopes that own and clean up work (`scopeMotion`), the
 * JS gestures (`press`, `hover`, `drag`, `pinch`, `addPinchListeners`), `animateLayout`, curved
 * paths (`arc`), `resize`, value maps, and the manual frame clock for tests (`processFrame` with
 * `MotionGlobalConfig.useManualTiming`). Machines, libs, and tests import them here, so their
 * install needs only the `motion` package.
 * @see https://motion.dev/docs/scope-motion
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
  scroll,
  springValue,
  transformValue,
} from "motion";
export type {
  AnimationPlaybackControlsWithThen,
  AnimationSequence,
  DOMKeyframesDefinition,
  MotionScope,
  MotionValue,
  TargetAndTransition,
  Timeline,
  Transition,
} from "motion";

/**
 * The small Motion engine (`motion/mini`, about 2.5 KB): one Web Animation on an element, with no
 * React tree and no `LazyMotion`. `#/lib/motion` re-exports it with its notes.
 * @see https://motion.dev/docs/animate#mini
 */
export { animate as animateMini } from "motion/mini";

/**
 * The `style` of a Motion element that drives custom properties: `MotionStyle` plus Motion values
 * on the names in `Name`. Motion writes a custom property that holds a Motion value in each frame,
 * as it does a transform, but `MotionStyle` lists no custom properties, so each component names
 * its own (`MotionVarStyle<"--swipe-actions-x" | "--swipe-actions-opacity">`). `Value` widens what
 * a name takes (the Lightbox also passes string values and plain strings).
 */
export type MotionVarStyle<Name extends `--${string}`, Value = MotionValue<number>> = MotionStyle &
  Partial<Readonly<Record<Name, Value>>>;

/**
 * A named spring for an animation the browser runs (`AnimateView`, a Web Animation that Motion
 * makes): `type` is Motion's `spring` generator, which Motion turns into a CSS `linear` curve. The
 * text `"spring"` is not a curve there: a shared View box ran a 300ms `ease-out` instead (inbox
 * story, 2026-11-12). A JS animation takes either form; `motionSpring` stays the default.
 * @see https://motion.dev/docs/react-animate-view
 */
export function motionBrowserSpring(name: MotionSpringName, speed = 1) {
  return { ...motionSpring(name, speed), type: springGenerator };
}
