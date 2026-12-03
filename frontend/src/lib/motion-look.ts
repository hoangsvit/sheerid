import { tv } from "tailwind-variants";

/**
 * The CSS layer of the motion system: the class recipes and the kind names of the motion tokens,
 * with no Motion import. An item that moves only with CSS transitions imports this file, so it
 * installs no `motion` package. The other layers: the numbers (`#/lib/motion-curves`), the
 * React-free runtime (`#/lib/motion-engine`), and Motion for React (`#/lib/motion`).
 * @see packages/tokens/src/motion-timing.css
 */

/**
 * The one list of the motion kinds with a CSS token: the `motionTransition` key and the CSS kind
 * (`duration-<kind>`, `ease-<kind>`) of each.
 * @see packages/tokens/src/motion-timing.css
 */
export const MOTION_KIND_TOKENS = {
  press: "press",
  hover: "hover",
  fade: "fade",
  fadeExit: "fade-exit",
  popupEnter: "popup",
  popupExit: "popup-exit",
  overlayEnter: "overlay",
  overlayExit: "overlay-exit",
  indicator: "indicator",
  panel: "panel",
  sheet: "sheet",
  toastEnter: "toast",
  toastExit: "toast-exit",
  theme: "theme",
  chartEnter: "chart",
  chartExit: "chart-exit",
  chartReveal: "chart-reveal",
  chartSpark: "chart-spark",
  chartTween: "chart-tween",
  chartLeave: "chart-leave",
  chartDim: "chart-dim",
  chartPulse: "chart-pulse",
} as const;

/**
 * `opacity`, `scale`, and `translate` only, for a part that fades and moves (a popup on CSS, a Tabs
 * panel, a badge). The bare `transition` also fades colors and shadows, so a theme change with an
 * open popup faded every color for 150ms. Pair it with `duration-<kind> ease-<kind>`.
 */
export const transitionPopupVariants = tv({
  base: "[transition-property:opacity,scale,translate]",
});

const MOTION_KIND_NAMES = Object.values(MOTION_KIND_TOKENS);

/**
 * The tailwind-merge config of a recipe that uses motion tokens (`duration-panel`, `ease-panel`):
 * tailwind-merge knows only number durations and the default curves, so it kept `duration-panel`
 * next to an override such as `duration-(--gooey-accordion-duration)`, and the CSS order picked the
 * token. With the kinds in its class groups, the later class wins. Pass it as the second argument
 * of `tv`: `tv({ … }, { twMergeConfig: motionTwMergeConfig })`.
 * @see packages/tokens/src/motion-timing.css
 * @see https://github.com/dcastil/tailwind-merge/blob/main/docs/configuration.md
 */
export const motionTwMergeConfig = {
  extend: {
    classGroups: {
      duration: [{ duration: MOTION_KIND_NAMES }],
      ease: [{ ease: [...MOTION_KIND_NAMES, "progress", "sine"] }],
      delay: [{ delay: ["fade-exit", "loading"] }],
    },
  },
};

/**
 * `height` only, for a panel that opens in place (`#/lib/disclosure-context`). Pair it with
 * `duration-panel ease-panel`: in an Accordion one panel closes while the next opens, so both must
 * share one clock or the clicked header moves.
 */
export const transitionPanelVariants = tv({
  base: "[transition-property:height]",
});

/**
 * A part that mounts fades in from `opacity: 0` on the `fade` kind (150ms ease-out) through
 * `@starting-style`, with no Motion and no state (a status mark, a "Fixed" line). Put it on a
 * wrapper of a Button: the Button sets its own `transition-property`, which would drop the fade.
 * @see https://developer.mozilla.org/docs/Web/CSS/@starting-style
 */
export const fadeInVariants = tv({
  base: "[transition-property:opacity] duration-fade ease-fade starting:opacity-0",
});

/**
 * The CSS twin of the icon swap (`iconSwap`): two faces in one grid cell, so nothing moves and
 * nothing measures. The shown face fades in and grows from 60% on the `fade` clock; the other fades
 * out and shrinks to 60% on the shorter `fade-exit` clock, so the new state wins fast. A face that
 * mounts shown grows in through `@starting-style`. Set `data-shown` on each face.
 * @see https://developer.mozilla.org/docs/Web/CSS/@starting-style
 */
export const iconSwapFaceVariants = tv({
  base: "col-start-1 row-start-1 [transition-property:opacity,scale] duration-fade ease-fade data-[shown=false]:scale-60 data-[shown=false]:opacity-0 data-[shown=false]:duration-fade-exit data-[shown=false]:ease-fade-exit starting:scale-60 starting:opacity-0",
});

/**
 * A bar that grows from its start edge: `scale-x` from 0 to 1 on the `panel` clock while
 * `data-start` is on, and back to 0 when it goes off. With `enter`, a bar that mounts with
 * `data-start` grows in too (`@starting-style`); without it, it shows at once. Pass a stagger as
 * the inline `transitionDelay`. A Motion bar ran the same tween; a CSS transition turns back from
 * where it is when `start` changes mid-way.
 */
export const growBarVariants = tv({
  base: "origin-left [transition-property:scale] duration-panel ease-panel not-data-start:scale-x-0 rtl:origin-right",
  variants: { enter: { true: "starting:scale-x-0", false: "" } },
});
