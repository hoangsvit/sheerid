export const EASE_PANEL = [0.2, 0.4, 0.2, 1] as const;

/**
 * `ease-out`, `cubic-bezier(0, 0, 0.2, 1)`: the Tailwind 4.3.3 `ease-out`, which every CSS component
 * uses. Short changes that start at once: a press, a hover, a fade, an exit. On an opacity its
 * strong start does not show as a jump, and its slow end happens at a low opacity. Keep the
 * numbers equal to `--motion-ease-out`.
 * @see packages/tokens/src/motion-timing.css
 */
export const EASE_OUT = [0, 0, 0.2, 1] as const;

/**
 * The curve of one step of a two-step morph (`morphStep`, the Burger Menu Icon), `cubic-bezier(0.2,
 * 0.35, 0.45, 1)`. Each step moves a 2px bar about 4px in 120ms (about 7 frames at 60Hz).
 * - Numbers (traced per 60Hz frame, `m.span` bars on Web Animations): the slide moves 17.5% of
 *   its 4px in the first frame and at most 25% in one frame; the turn moves 12.5% of its 45 degrees
 *   first and at most 25%. The old `(0.4, 0.3, 0.2, 1)` gave 6% and 4% first (a still frame) and a
 *   33% peak (a jump in the middle); `EASE_OUT` gave about 30% first (a jump at this size). Over 7
 *   frames the move needs 14% per frame on average, so a first frame of 10 to 18% with a peak near
 *   25% is the narrow band that reads as smooth. A second press at 60ms turns back with no jump.
 * - JS only: the morph runs on Motion, and there is no CSS twin.
 * @see packages/components/ui/src/icons/burger-menu-icon.tsx
 */
export const EASE_MORPH = [0.2, 0.35, 0.45, 1] as const;

/**
 * `ease-sine`, `cubic-bezier(0.42, 0, 0.58, 1)`: a loop that swings and comes back (a pulse, a
 * breath, a slow drift), with no hard turn at either end. These are the numbers of Motion's
 * `"easeInOut"`, so a loop that moves onto this curve keeps every frame. Keep them equal to
 * `--motion-ease-sine`. A one-shot move never uses it: it starts slow.
 * @see packages/tokens/src/motion-timing.css
 * @see https://motion.dev/docs/easing-functions
 */
export const EASE_SINE = [0.42, 0, 0.58, 1] as const;

/**
 * `ease-chart`, `cubic-bezier(0.85, 0, 0.15, 1)`: the one curve of chart enters and data tweens. A
 * strong ease in and out: almost still for the first 25%, a fast middle, and a long soft landing,
 * so a reveal, a bar grow, a domain tween, and an axis slide share one breath. Keep it equal to
 * `--motion-ease-chart`. Only chart data motion uses it: a control that answers a press needs a
 * fast start (`EASE_OUT`).
 * @see packages/tokens/src/motion-timing.css
 * @see https://bklit.com/docs/components/line-chart-01
 */
export const EASE_CHART = [0.85, 0, 0.15, 1] as const;

/**
 * A curve as CSS text, for an API that takes a string and no array: a Web Animation `easing`, a
 * dnd-kit `transition`, an inline `transition` style.
 * @see https://developer.mozilla.org/docs/Web/CSS/easing-function/cubic-bezier
 */
export function cssEase(curve: readonly [number, number, number, number]) {
  return `cubic-bezier(${curve.join(", ")})`;
}

/**
 * `EASE_PANEL` as CSS text (see `cssEase`). A `@__PURE__` comment, so an entry that does not read
 * it drops the call.
 */
export const EASE_PANEL_CSS = cssEase(EASE_PANEL);

/**
 * The wait before a loader shows, in seconds: a load that ends in 300ms shows no spinner and no
 * skeleton, so a fast load never flashes. Keep it equal to `--motion-loading-delay`.
 * @see packages/tokens/src/motion-timing.css
 */
export const MOTION_LOADING_DELAY = 0.3;

/**
 * The step between the parts of a group that come out one after another (the Speed Dial actions),
 * in seconds. Each part runs its own kind of motion (`popupEnter`, `popupExit`); only its start
 * moves by one step per place.
 * - `enter`, 30ms: the nearest part starts first. Five actions start within 120ms, so the last one
 *   ends at 270ms, under the 300ms `sheet` clock: the group still reads as one motion.
 * - `exit`, 20ms: the farthest part goes first, back into the trigger. A close must be quicker than
 *   an open (the user has chosen and looks away).
 */
export const MOTION_STAGGER = { enter: 0.03, exit: 0.02 } as const;

/**
 * The other shared stagger steps, in seconds, by what starts one after another. A step that only
 * one family uses stays in the `-motion` file of that family.
 * - `mark`, 12ms: many small marks (the Sleep Stages bars, the Word Cloud words); 20 marks start
 *   within 240ms.
 * - `row`, 40ms: the rows of a short list (the Heart Rate Zones, the Chain of Thought receipts).
 * - `part`, 60ms: a few large parts (the Health Ring rings, the cards of an empty state
 *   illustration), so each one reads as its own step. A stage of three to four parts starts within
 *   180ms and ends near 440ms (180 + the 260ms `panel` clock). At 30ms the parts of a 320px stage
 *   read as one block; at 80ms the last part starts after the first one stops.
 */
export const STAGGER = { mark: 0.012, row: 0.04, part: 0.06 } as const;

/**
 * Where a spring may move (after Material 3): a `spatial` spring moves position, size, or rotation
 * and may overshoot; an `effects` spring moves opacity or color and never bounces.
 */
export type SpringRole = "spatial" | "effects";

/**
 * The one list of the named springs, in time form (`visualDuration` in s, `bounce`), the form
 * designers read and the CSS `linear` tokens use (`--motion-spring-<name>` in motion-timing.css).
 * Each row is the old physics spring converted with Motion's own formula, so every curve is the
 * same (stiffness and damping within 0.2%; the two over-damped springs, glide and pageTurn, read ζ
 * 1.0). Since Motion 14.12 a time spring keeps its speed through a retarget (531 → 1157 px/s,
 * 2026-11-12). `motionTransition` keeps the physics numbers (`springPhysics`), because chart
 * generators, the island frequency, and dnd-kit read `stiffness` and `damping`.
 */
export const MOTION_SPRINGS = {
  island: { visualDuration: 0.4, bounce: 0.1501, role: "spatial" },
  follow: { visualDuration: 0.2342, bounce: 0.2845, role: "spatial" },
  glide: { visualDuration: 0.1979, bounce: 0, role: "spatial" },
  chartUpdate: { visualDuration: 0.4016, bounce: 0.0029, role: "spatial" },
  chartCursor: { visualDuration: 0.3023, bounce: 0.134, role: "spatial" },
  chartWindow: { visualDuration: 0.3903, bounce: 0, role: "spatial" },
  chartTrail: { visualDuration: 0.5236, bounce: 0, role: "spatial" },
  chartTooltip: { visualDuration: 0.3023, bounce: 0.2783, role: "spatial" },
  chartRoll: { visualDuration: 0.2618, bounce: 0.125, role: "spatial" },
  chartPanel: { visualDuration: 0.478, bounce: 0.0871, role: "spatial" },
  statusPop: { visualDuration: 0.2342, bounce: 0.3292, role: "spatial" },
  cursorFollow: { visualDuration: 0.2503, bounce: 0.1036, role: "spatial" },
  panelBounce: { visualDuration: 0.3075, bounce: 0.4128, role: "spatial" },
  jellyLead: { visualDuration: 0.2138, bounce: 0.061, role: "spatial" },
  jellyTrail: { visualDuration: 0.3247, bounce: 0.0697, role: "spatial" },
  presenceBlend: { visualDuration: 0.6545, bounce: 0, role: "effects" },
  pageTurn: { visualDuration: 0.3903, bounce: 0, role: "spatial" },
  chartPop: { visualDuration: 0.2555, bounce: 0.3169, role: "spatial" },
  heatFollow: { visualDuration: 0.4275, bounce: 0.0202, role: "spatial" },
  elastic: { visualDuration: 0.2686, bounce: 0.5896, role: "spatial" },
  sway: { visualDuration: 0.3247, bounce: 0.5969, role: "spatial" },
  roll: { visualDuration: 0.2555, bounce: 0, role: "spatial" },
  clockTick: { visualDuration: 0.1745, bounce: 0.3, role: "spatial" },
  drift: { visualDuration: 0.476, bounce: 0, role: "spatial" },
} as const satisfies Record<
  string,
  Readonly<{ visualDuration: number; bounce: number; role: SpringRole }>
>;

/** A spring name of `MOTION_SPRINGS`. */
export type MotionSpringName = keyof typeof MOTION_SPRINGS;

/**
 * The physics numbers of a time spring, by Motion's own conversion (motion-dom `spring.ts`):
 * `root = 2π / (visualDuration × 1.2)`, `stiffness = root²`, `damping = 2 × max(0.05, 1 − bounce) ×
 * root`, mass 1. The curve equals the time form; the fields are there for code that reads them.
 * @see https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/generators/spring.ts
 */
export function springPhysics({
  visualDuration,
  bounce,
}: Readonly<{ visualDuration: number; bounce: number }>) {
  const root = (2 * Math.PI) / (visualDuration * 1.2);
  return {
    type: "spring" as const,
    stiffness: root * root,
    damping: 2 * Math.max(0.05, 1 - bounce) * root,
    mass: 1,
  };
}

/**
 * A named spring as a Motion transition in time form, scaled by `speed` (the `--motion-speed`
 * multiplier, 1 by default). Use it for a new motion; `motionTransition.<name>` gives the same
 * curve in physics form.
 */
export function motionSpring(name: MotionSpringName, speed = 1) {
  const { visualDuration, bounce } = MOTION_SPRINGS[name];
  return { type: "spring" as const, visualDuration: visualDuration * speed, bounce };
}

/**
 * The named transitions: the same kinds and numbers as the CSS motion tokens
 * (`duration-<kind> ease-<kind>`), in seconds (Motion units). A CSS part and a Motion part of one
 * kind run on one clock, so change both files together. Exits are shorter than enters.
 * - indicator: on 150ms `ease-out` a Tabs bar moved 53px of 161px in frame one (a pop); 200ms
 *   panel: 32px.
 * - sheet: the iOS curve spent half of 300ms on the last 5% of a 349px sheet (a crawl).
 * - toast: the old curve moved 23% in frame one (a pop); the panel curve moves 13%.
 * - theme: a 1700px reveal at 300ms was 94px per frame (a flash); 450ms gives 63px.
 * - Spring roles: a pop is `statusPop`, a slide `glide`, a chase `follow`, a morph `island`.
 * @see packages/tokens/src/motion-timing.css
 */
export const motionTransition = {
  press: { duration: 0.1, ease: EASE_OUT },
  hover: { duration: 0.15, ease: EASE_OUT },
  fade: { duration: 0.15, ease: EASE_OUT },
  fadeExit: { duration: 0.09, ease: EASE_OUT },
  popupEnter: { duration: 0.15, ease: EASE_PANEL },
  popupExit: { duration: 0.12, ease: EASE_OUT },
  overlayEnter: { duration: 0.2, ease: EASE_PANEL },
  overlayExit: { duration: 0.15, ease: EASE_OUT },
  indicator: { duration: 0.2, ease: EASE_PANEL },
  panel: { duration: 0.26, ease: EASE_PANEL },
  sheet: { duration: 0.3, ease: EASE_PANEL },
  sheetRelease: { type: "spring", visualDuration: 0.3, bounce: 0 },
  island: { ...springPhysics(MOTION_SPRINGS.island) },
  toastEnter: { duration: 0.3, ease: EASE_PANEL },
  toastExit: { duration: 0.15, ease: EASE_OUT },
  theme: { duration: 0.45, ease: EASE_PANEL },
  morphStep: { duration: 0.12, ease: EASE_MORPH },
  draw: { duration: 0.9, ease: EASE_PANEL },
  reveal: { duration: 0.4, ease: EASE_PANEL },
  revealExit: { duration: 0.25, ease: EASE_OUT },
  follow: { ...springPhysics(MOTION_SPRINGS.follow) },
  glide: { ...springPhysics(MOTION_SPRINGS.glide) },
  flow: { duration: 1.6, ease: "linear", repeat: Infinity },
  /**
   * The `progress` kind: a run at one speed (a bar, a timer, a loop that turns), on
   * `--motion-ease-progress`. It has no duration: a run lasts as long as its job, so the caller
   * spreads it and adds one (`{...motionTransition.progress, duration }`).
   */
  progress: { ease: "linear" },
  /**
   * The `sine` kind: a loop that swings and comes back, on `EASE_SINE`. It has no duration: each
   * loop has its own period, so the caller spreads it and adds one.
   */
  sine: { ease: EASE_SINE },
  chartUpdate: { ...springPhysics(MOTION_SPRINGS.chartUpdate) },
  chartCursor: { ...springPhysics(MOTION_SPRINGS.chartCursor) },
  /**
   * The chart hover springs, from the Bklit readout feel in physics form: the lit window of a line
   * (180 / 28, ζ ≈ 1.0, no overshoot), the tooltip that trails the cursor (100 / 20, ζ = 1.0: it
   * lags a little and reads as weight), the tooltip entrance (300 / 25, ζ ≈ 0.72: a small pop), and
   * the date pill roll (400 / 35, ζ ≈ 0.88). The cursor, halo, and date pill keep `chartCursor`
   * (300 / 30).
   */
  chartWindow: { ...springPhysics(MOTION_SPRINGS.chartWindow) },
  chartTrail: { ...springPhysics(MOTION_SPRINGS.chartTrail) },
  chartTooltip: { ...springPhysics(MOTION_SPRINGS.chartTooltip) },
  chartRoll: { ...springPhysics(MOTION_SPRINGS.chartRoll) },
  /**
   * Chart marks that step back while one mark or series is read: a line goes to 30% and an area to
   * 60% over 400 ms on the sine curve, so the dim and the lit window cross-fade as one gesture
   * (Bklit: 400 ms ease-in-out). Keyed marks (bars, slices) use `hover` (150 ms).
   */
  chartDim: { duration: 0.4, ease: EASE_SINE },
  chartPanel: { ...springPhysics(MOTION_SPRINGS.chartPanel) },
  statusPop: { ...springPhysics(MOTION_SPRINGS.statusPop) },
  /**
   * A remote cursor follows its network points on this spring (Live Cursors). Points come every
   * 30–100 ms; a spring hides the gaps and keeps its speed when the next point arrives (ζ = 30 /
   * (2√(350 · 0.8)) ≈ 0.9, no visible overshoot). After a gap over 300 ms, the cursor snaps to the
   * new point.
   * @see https://github.com/liveblocks/liveblocks/blob/main/examples/nextjs-live-cursors-advanced/components/CollaborationCursor.tsx
   */
  cursorFollow: { ...springPhysics(MOTION_SPRINGS.cursorFollow) },
  /**
   * The bounce of the Gooey Accordion `overshoot`: the panel height, the gap of the split, the
   * corners, and the chevron overshoot once by 10% and settle. ζ = 20 / (2√290) ≈ 0.59: at 100ms
   * the move is 68% done, the peak comes at about 225ms, and the rest is under 0.1% by 660ms. The
   * same curve as the traced reference (48px rows: 68% at 100ms, 11% over). CSS runs it through
   * `springTiming`, so Base UI still measures the panel.
   */
  panelBounce: { ...springPhysics(MOTION_SPRINGS.panelBounce) },
  /**
   * The jelly of the Thumb Bar: the edge in front springs fast and the edge behind follows slower,
   * so the fill stretches on a move and closes up at the end. Lead ζ = 46 / (2√600) ≈ 0.94, trail ζ
   * = 30 / (2√260) ≈ 0.93. At ζ ≈ 0.8 the front edge overshot 5px on a 222px move (frame trace);
   * now both settle with under 1px, and the fill stretches to about 1.8× its width. Physics
   * springs, so a second tap mid-move keeps the speed.
   */
  jellyLead: { ...springPhysics(MOTION_SPRINGS.jellyLead) },
  jellyTrail: { ...springPhysics(MOTION_SPRINGS.jellyTrail) },
  /**
   * The verb blend of the Agent Presence orb: every dot moves to its place, size, and token in the
   * next verb on one damped spring, so a verb change never swaps or cuts. Critically damped (ζ = 16
   * / (2√64) = 1): 0.83 of the way at 400ms, settled by about 640ms. A physics spring, so a new
   * verb mid-blend keeps the speed.
   */
  presenceBlend: { ...springPhysics(MOTION_SPRINGS.presenceBlend) },
  /**
   * The Book page turn: a physics spring that keeps the speed of a flick, damped just past critical
   * (ζ = 27 / (2√180) ≈ 1.01), so a turn never overshoots. With `island` (ζ ≈ 0.85) a turn overshot
   * by 2–3% of a leaf and lifted the corner of the next page for about ten frames after every turn
   * (traced frame by frame).
   */
  pageTurn: { ...springPhysics(MOTION_SPRINGS.pageTurn) },
  chartEnter: { duration: 0.6, ease: EASE_PANEL },
  chartExit: { duration: 0.2, ease: EASE_OUT },
  chartPop: { ...springPhysics(MOTION_SPRINGS.chartPop) },
  chartDrill: { duration: 0.5, ease: EASE_PANEL },
  /**
   * The chart enter: a clip reveal, a bar grow, an arc sweep, 1100 ms on `EASE_CHART`. Bars spread
   * their starts over 40% of it (`CHART_ENTER.spread`), so the last bar lands near 1540 ms.
   */
  chartReveal: { duration: 1.1, ease: EASE_CHART },
  /** The sparkline enter: a smaller plot, so a shorter reveal, 900 ms on `EASE_CHART`. */
  chartSpark: { duration: 0.9, ease: EASE_CHART },
  /**
   * A chart data tween, 500 ms on `EASE_CHART`: the y domain and the axis ticks after a data
   * change, a point pop, and the value labels after the enter.
   */
  chartTween: { duration: 0.5, ease: EASE_CHART },
  /**
   * A series that leaves or comes back through the legend: it fades and sinks a few px in 240 ms.
   * `EASE_OUT`, so it answers the press at once.
   */
  chartLeave: { duration: 0.24, ease: EASE_OUT },
  /**
   * The ring that pulses out from the newest point of a live chart, one pass of 1.5 s on
   * `EASE_OUT`, then again: Bklit's live dot (1.5 s). The Tailwind `ping` (1 s) read as an alarm
   * next to a line that moves once a second.
   */
  chartPulse: { duration: 1.5, ease: EASE_OUT },
  heatFollow: { ...springPhysics(MOTION_SPRINGS.heatFollow) },
  heatWarm: { duration: 0.9, ease: EASE_PANEL },
  heatCool: { duration: 1.8, ease: EASE_OUT },
  heatPrint: { duration: 2.6, ease: EASE_OUT },
  /**
   * The elastic Slider release: the stretched track springs back with the speed it had, overshoots
   * once (short and thick), and settles. Underdamped on purpose: ζ = 16 / (2√380) ≈ 0.41 gives one
   * visible wobble and a second one under 1px. `follow` (ζ ≈ 0.72) read as a plain ease, with no
   * rubber. The Home / End bump uses it too.
   */
  elastic: { ...springPhysics(MOTION_SPRINGS.elastic) },
  /**
   * The sway of the Slider value tag: the tilt follows the drag speed on this spring, so a stop
   * lets the tag swing back past upright once (ζ = 13 / (2√260) ≈ 0.4), like a sign on a hook.
   */
  sway: { ...springPhysics(MOTION_SPRINGS.sway) },
  /**
   * The letter roll of the Rolling Text: a physics spring, so a new text mid-roll keeps the speed
   * of the column. Critical damping (ζ = 41 / (2√420) ≈ 1.0): it never overshoots, because the line
   * past the target is empty (ζ 0.81 overshot 4.5px of a 6-line roll and sank back over 300ms). The
   * value counts lines: `restDelta` 0.01 ends within 0.5px of a 48px line, where a 0.002 limit
   * crawled the last 1px for 200ms and Motion's default for a move of 5 or more (0.5) cut the last
   * 8px in one frame (traced).
   */
  roll: { ...springPhysics(MOTION_SPRINGS.roll), restDelta: 0.01, restSpeed: 0.3 },
  /**
   * The step of an Analog Clock hand: a stiff spring on `rotate`, in degrees. ζ = 42 / (2√900) =
   * 0.7: a 6° second step overshoots 0.28° and settles in about 190ms, well inside the second, like
   * a quartz tick. `restDelta` 0.05°: Motion's default for a move of 5 or more (0.5°) would snap
   * the last 0.7px of an 80px hand in one frame.
   */
  clockTick: { ...springPhysics(MOTION_SPRINGS.clockTick), restDelta: 0.05, restSpeed: 2 },
  /**
   * The attention pulse of a Departure Board status cell: the letters fade 1 → 0.55 → 1 in 1.2s, on
   * and on. Under one flash a second, far below the three a second limit, and slow enough to read
   * as a calm "now boarding" beat, not as an alarm.
   */
  attention: { duration: 1.2, ease: EASE_SINE, repeat: Infinity },
  /**
   * The stroke draw of an animated icon: a check or a cross draws in 180ms, the length of one fast
   * glance (Copy frames 170 → 260ms). The pop that follows is `statusPop`.
   */
  iconDraw: { duration: 0.18, ease: EASE_OUT },
  /**
   * One hover play of an animated icon: 600ms through the keyframes of its storyboard (the Bell
   * swing −12°, +9°, −4°, rest), so a hover plays once and never loops.
   */
  iconHover: { duration: 0.6, ease: "easeInOut" },
  /** The particle burst of the Heart Icon: out and gone in 320ms. */
  iconBurst: { duration: 0.32, ease: EASE_OUT },
  /**
   * The slow breath of the Mood Check-in orb at rest: scale 1 → 1.03 and back, 4s each way, on and
   * on. Far slower than a pulse, so it reads as alive, not as a call to act; 3% of a 160px orb is
   * under 5px, small enough to stay out of the way while the user reads.
   */
  breathe: { duration: 4, ease: EASE_SINE, repeat: Infinity, repeatType: "mirror" },
  /**
   * The pointer depth of the Parallax layers: each layer drifts toward the mouse on this spring.
   * Critical damping (ζ = 22 / (2√121) = 1.0), so a layer never overshoots and the scene never
   * wobbles: 84% of the way at 300ms, 97% at 500ms. Softer than `glide` (the Magnetic pull),
   * because a far layer that snaps to the mouse reads as a sticker, not as depth.
   */
  drift: { ...springPhysics(MOTION_SPRINGS.drift) },
  /**
   * The float of a Live Reaction: 1.8s, the length of a Google Meet reaction. The rise eases out
   * (EASE_OUT), so it leaves fast and slows as it fades; it is one-shot and never interrupted, so a
   * tween is right here, not a spring. Opacity and scale take their own `times`.
   */
  reactionFloat: { duration: 1.8, ease: EASE_OUT },
  instant: { duration: 0 },
} as const;

/**
 * A transition at a theme preset's speed, for a Motion for React value: the JS twin of
 * `--motion-speed`, which scales only the CSS kinds. It scales `duration`, `visualDuration`, and
 * `delay`; a physics spring (`stiffness`, `damping`) has no time to scale and stays as it is.
 * - `speed` is the multiplier, 1 is the designed speed, which returns the same object. A root reads
 *   it once with `Number(getComputedStyle(element).getPropertyValue("--motion-speed"))`.
 */
export function withMotionSpeed<
  Timed extends { duration?: number; visualDuration?: number; delay?: number },
>(transition: Timed, speed: number): Timed {
  if (speed === 1) {
    return transition;
  }
  return {
    ...transition,
    ...(transition.duration === undefined ? {} : { duration: transition.duration * speed }),
    ...(transition.visualDuration === undefined
      ? {}
      : { visualDuration: transition.visualDuration * speed }),
    ...(transition.delay === undefined ? {} : { delay: transition.delay * speed }),
  };
}

/**
 * The two numbers of a drag release, in seconds, shared by every gesture so a fling feels the same
 * everywhere (the Swipe Actions row, the Swipe to Confirm knob, the Lightbox, the Credit Card Flip,
 * and the Stack size motion).
 * - `projection`, 200ms: a release lands where the motion would be 200ms later at its release speed
 *   (the PhotoSwipe rule). A short fast flick goes on with less distance (500 px/s × 0.2s = 100px,
 *   past half of a 72px Swipe Actions tray); a slow drag back stays.
 * - `frame`, one 60Hz frame: a motion after a release starts this far in (a negative `delay`).
 *   Motion calls `onDragEnd` and `onPanEnd` one frame late, and a new JS animation shows no
 *   progress in its first frame, so without it the part held still for two frames after the finger
 *   lifted (Swipe Actions trace: 0.2px, then 3px).
 */
export const MOTION_RELEASE = { projection: 0.2, frame: 1 / 60 } as const;
