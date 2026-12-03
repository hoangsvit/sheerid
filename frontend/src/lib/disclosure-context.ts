import { mergeProps } from "@base-ui/react/merge-props";
import type { HTMLProps } from "@base-ui/react/types";
import type { useRender } from "@base-ui/react/use-render";
import { cloneElement, createContext, createElement, isValidElement } from "react";
import type { ReactElement } from "react";
import { tv } from "tailwind-variants";

import { motionTwMergeConfig, transitionPanelVariants } from "@/lib/motion-look";

/**
 * The shared motion of a panel that opens in place: the Accordion and Collapsible panels. The panel
 * grows from 0 to its height, so the rows under it slide down instead of jumping; close runs in
 * reverse.
 * - Height: Base UI measures the panel (`scrollHeight`) and sets `--accordion-panel-height` or
 *   `--collapsible-panel-height` (`variant`) in px while it moves, and `auto` when it rests. The
 *   start and end styles are `h-0`. A close that interrupts an open starts from the current height,
 *   so a fast double click turns back in place.
 * @see https://github.com/mui/base-ui/blob/master/packages/react/src/collapsible/panel/useCollapsiblePanel.ts
 */
export const disclosureContentVariants = tv(
  {
    base: [
      transitionPanelVariants(),
      "group/disclosure-context-panel overflow-y-clip duration-panel ease-panel data-ending-style:h-0 data-starting-style:h-0",
    ],
    variants: {
      variant: {
        accordion: "h-(--accordion-panel-height)",
        collapsible: "h-(--collapsible-panel-height)",
      },
    },
  },
  { twMergeConfig: motionTwMergeConfig },
);

/**
 * The content box inside a panel (Accordion and Collapsible): it holds the author's `className` and
 * fades on its own clock. It reads the state of its own panel (`group/disclosure-context-panel`), not of any ancestor, so a nested panel fades on
 * its own.
 * - Open: the content fades in over 150ms from the first frame, with no wait, so the text arrives
 *   with the height. A 40ms wait made the panel open empty for 5 frames, which read as lag.
 * - Close: the content fades out in 90ms, before the clip reaches text that is still fully visible.
 * - Only `opacity` moves (`transition-opacity`). No `translate`: it changes the `scrollHeight` that
 *   Base UI measures (see `disclosureContentVariants`). The Tailwind `transition` would also fade
 *   the text color on a theme switch, and a contrast check that ran then saw gray text.
 */
export const disclosureInnerVariants = tv({
  base: "transition-opacity duration-fade ease-fade group-data-ending-style/disclosure-context-panel:opacity-0 group-data-ending-style/disclosure-context-panel:duration-fade-exit group-data-starting-style/disclosure-context-panel:opacity-0",
});

/**
 * The open state of the nearest disclosure part (a Collapsible root, an Accordion header, a
 * Navigation Menu icon, a Combobox or Color Picker trigger), for its chevron. The part reads the
 * state from its Base UI render state and gives it here, so the chevron (`CollapsibleChevron`, the
 * Accordion chevron) is driven by a prop, never by a CSS state class. Outside a part it is `false`.
 */
export const DisclosureOpenContext = createContext(false);

/**
 * The tags a disclosure part can draw: a box, a heading, a span, or a trigger button (a Select-like
 * trigger whose up-down chevron reads the open state: Combobox, Color Picker).
 */
type DisclosureTag = "div" | "h3" | "span" | "button";

/**
 * A Base UI `render` function that draws the part as `tag`, or as the user's `render` element
 * (`<tbody />`), and gives its open state to the chevron inside (`DisclosureOpenContext`). A user
 * `render` function is kept as it is: it gets the state itself.
 */
function renderWithOpen(tag: DisclosureTag, element?: ReactElement<HTMLProps>) {
  /** Lowercase: Base UI warns on an uppercase `render` function, which it reads as a component. */
  function renderOpenPart(props: HTMLProps, state: { open: boolean }): ReactElement {
    const children = createElement(DisclosureOpenContext, { value: state.open }, props.children);
    if (element === undefined) {
      return createElement(tag, props, children);
    }
    return cloneElement(element, mergeProps(element.props, props), children);
  }
  return renderOpenPart;
}

/** The stable `render` functions of the default tags. */
const RENDER_WITH_OPEN = {
  div: renderWithOpen("div"),
  h3: renderWithOpen("h3"),
  span: renderWithOpen("span"),
  button: renderWithOpen("button"),
};

/**
 * The `render` prop of a disclosure part: the user's `render` function as it is, or a function
 * that draws the user's element (or `tag`) and gives the open state to its chevron.
 */
export function disclosureRender<State extends { open: boolean }>(
  render: useRender.RenderProp<State> | undefined,
  tag: DisclosureTag,
) {
  if (typeof render === "function") {
    return render;
  }
  return isValidElement<HTMLProps>(render) ? renderWithOpen(tag, render) : RENDER_WITH_OPEN[tag];
}

/**
 * The look of the chevron of a trigger that opens a panel: 16px and muted. The turn is the Animated
 * Chevron Icon's own motion (`open`). Each component adds its own hover color with a named group on
 * its trigger (Accordion: `group-hover/accordion-trigger:text-foreground`).
 */
export const disclosureChevronVariants = tv({
  base: "pointer-events-none size-4 shrink-0 text-muted-foreground",
});
