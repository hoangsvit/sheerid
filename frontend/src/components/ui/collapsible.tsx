"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { use } from "react";

import { AnimatedChevronIcon } from "@/components/icons/animated-chevron-icon";
import type { AnimatedChevronIconProps } from "@/components/icons/animated-chevron-icon";
import {
  DisclosureOpenContext,
  disclosureChevronVariants,
  disclosureContentVariants,
  disclosureInnerVariants,
  disclosureRender,
} from "@/lib/disclosure-context";
import { cn } from "@/lib/utils";

type CollapsibleProps = Omit<CollapsiblePrimitive.Root.Props, "className"> & {
  className?: string;
};

/**
 * One button that shows and hides one panel in the page flow: "Advanced options", a sidebar group,
 * recovery keys. For a set of headings with one shared value, use an Accordion. All Base UI props
 * pass through: a controlled `open` with `onOpenChange` (cancel a change with
 * `eventDetails.cancel`), `defaultOpen`, and `disabled`. The root has no look.
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
 *   <CollapsibleContent>The options of this project.</CollapsibleContent>
 * </Collapsible>
 * ```
 */
function Collapsible({ className, render, ...props }: CollapsibleProps) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      className={className}
      render={disclosureRender(render, "div")}
      {...props}
    />
  );
}

type CollapsibleTriggerProps = Omit<CollapsiblePrimitive.Trigger.Props, "className"> & {
  className?: string;
};

/**
 * The button that opens and closes the panel, with no look of its own, like `MenuTrigger`. Render
 * a Button through `render` (`render={<Button variant="ghost" size="sm" />}`).
 * - Open state: Base UI sets `aria-expanded` and `data-panel-open`. Put a `CollapsibleChevron` in
 *   it: it turns with the panel. A panel is not a popup, so the Button does not keep a hover fill
 *   while it is open.
 * - Label: say what the panel shows ("Recovery keys"). Keep the text the same when it opens:
 *   `aria-expanded` tells the state.
 */
function CollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn("cursor-pointer data-disabled:cursor-not-allowed", className)}
      {...props}
    />
  );
}

type CollapsibleChevronProps = AnimatedChevronIconProps;

/**
 * The chevron of a trigger (an Animated Chevron Icon, muted, 16px): it turns with the open state of
 * the nearest Collapsible, Accordion item, or Navigation Menu item (`DisclosureOpenContext`). Pass
 * `open` to drive it yourself (a root with its own `render`, a custom row).
 */
function CollapsibleChevron({ open, className, ...props }: CollapsibleChevronProps) {
  const contextOpen = use(DisclosureOpenContext);
  return (
    <AnimatedChevronIcon
      data-part="collapsible-chevron"
      open={open ?? contextOpen}
      className={cn(disclosureChevronVariants(), className)}
      {...props}
    />
  );
}

type CollapsibleContentProps = Omit<CollapsiblePrimitive.Panel.Props, "className"> & {
  className?: string;
};

/**
 * The panel (Base UI `Collapsible.Panel`) with an inner box for the content. `className` goes on
 * the inner box, where the content lays out; `render` and the other props go on the panel.
 * - Spacing: put the space between the trigger and the content here (`className="pt-2"`), not as a
 *   `gap` on the root. Inside the panel it grows with the height. A root `gap` shows at once when
 *   the empty panel mounts and goes at once when it unmounts, so the page jumps by the gap.
 * - Motion (`#/lib/disclosure-context`): the panel grows from 0 to its height and back in 260ms
 *   (`ease-panel`), so what is under it slides instead of jumping. The content fades in over 150ms
 *   and out in 90ms.
 * - No transform on the content while it opens: Base UI measures `scrollHeight`, and a `translate`
 *   changes it, so the height would stop short and jump at the end.
 */
function CollapsibleContent({ className, children, ...props }: CollapsibleContentProps) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={disclosureContentVariants({ variant: "collapsible" })}
      {...props}
    >
      <div className={disclosureInnerVariants({ className })}>{children}</div>
    </CollapsiblePrimitive.Panel>
  );
}

export { Collapsible, CollapsibleChevron, CollapsibleContent, CollapsibleTrigger };
export type {
  CollapsibleChevronProps,
  CollapsibleContentProps,
  CollapsibleProps,
  CollapsibleTriggerProps,
};
