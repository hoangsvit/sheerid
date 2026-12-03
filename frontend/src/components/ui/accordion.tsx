"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { createContext, use } from "react";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { CollapsibleChevron } from "@/components/ui/collapsible";
import {
  disclosureContentVariants,
  disclosureInnerVariants,
  disclosureRender,
} from "@/lib/disclosure-context";

/**
 * The look of each part per `variant`. Rows stay 44px and text stays 14px in every variant; only
 * the frame changes.
 * - Row: the trigger fills the full width of its row, 12px above and below a 20px line, so it is
 *   44px.
 * - Hover: the item takes a soft `foreground/6` fill (`/10` while pressed), the rule for a control
 *   with no rest fill. A closed item is only its row, so the fill covers the row; an open item
 *   fills as a whole, question and answer together (a fill on the question row only ended at a hard
 *   edge right on top of the answer). The fill goes edge to edge; a card clips it to its radius.
 * - One fill layer: the item's `::before`, under the content (`isolate`, `-z-10`), fading with
 *   `opacity` only. On a click it stays at full strength and grows with the panel.
 */
const accordionVariants = tv({
  slots: {
    root: "flex w-full flex-col",
    item: "relative isolate before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-foreground/6 before:opacity-0 before:transition-opacity before:duration-hover before:ease-hover has-[>[data-slot=accordion-header]>[data-slot=accordion-trigger]:is(:active,[data-stage-active])]:before:bg-foreground/10 has-[>[data-slot=accordion-header]>[data-slot=accordion-trigger]:is(:active,[data-stage-active])]:before:opacity-100 pointer-fine:has-[>[data-slot=accordion-header]>[data-slot=accordion-trigger]:is(:hover,[data-stage-hover])]:before:opacity-100",
    header: "flex",
    trigger:
      "group/accordion-trigger flex flex-1 cursor-pointer items-start justify-between gap-4 px-3 py-3 text-start text-sm leading-5 font-medium text-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset data-disabled:pointer-events-none data-disabled:opacity-50",
    content: "px-3 pb-3",
  },
  variants: {
    variant: {
      default: {
        item: "border-b border-border last:border-b-0",
      },
      contained: {
        root: "overflow-hidden rounded-xl border border-border bg-card",
        item: "border-b border-border last:border-b-0",
        trigger: "px-4",
        content: "px-4 pb-4",
      },
      separated: {
        root: "gap-2",
        item: "overflow-hidden rounded-xl border border-border bg-card",
        trigger: "px-4",
        content: "px-4 pb-4",
      },
      filled: {
        root: "gap-1",
        item: "overflow-hidden rounded-lg after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:bg-foreground/6 after:opacity-0 after:transition-opacity after:duration-panel after:ease-panel data-open:after:opacity-100",
      },
    },
  },
  defaultVariants: { variant: "default" },
});

/** The variant of the nearest Accordion, for its items. A nested Accordion sets its own. */
const AccordionVariantContext =
  createContext<NonNullable<VariantProps<typeof accordionVariants>["variant"]>>("default");

type AccordionProps<Value> = Omit<AccordionPrimitive.Root.Props<Value>, "className"> &
  VariantProps<typeof accordionVariants> & {
    className?: string;
  };

/*
 * Tabs show one panel in one place; a Collapsible is one trigger with one panel.
 * - `variant` (`accordionVariants`): `default` flush rows, `contained` one card, `separated` a card
 *   per item, `filled` a see-through fill on hover and open. The items read it from the root. One
 *   soft surface with a liquid neck and a spring that overshoots is the Gooey Accordion.
 * - Value: an array in both modes. One panel at a time by default; `multiple` keeps each open.
 *   `value` with `onValueChange` (cancel a change with `eventDetails.cancel`), `defaultValue`,
 *   `disabled`, `hiddenUntilFound`, and `keepMounted` pass through. The `Value` generic stays, so
 *   object values stay typed.
 */
/**
 * A stack of headings. Each one opens its own panel in the page flow: an FAQ, settings groups.
 * ```tsx
 * <Accordion defaultValue={["cost"]}>
 *   <AccordionItem value="cost">
 *     <AccordionTrigger>What does it cost?</AccordionTrigger>
 *     <AccordionContent>Teams of three use it for free.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
function Accordion<Value>({ className, variant = "default", ...props }: AccordionProps<Value>) {
  return (
    <AccordionVariantContext value={variant}>
      <AccordionPrimitive.Root<Value>
        data-slot="accordion"
        data-variant={variant}
        className={accordionVariants({ variant }).root({ className })}
        {...props}
      />
    </AccordionVariantContext>
  );
}

type AccordionItemProps = Omit<AccordionPrimitive.Item.Props, "className"> & {
  className?: string;
};

/**
 * One heading and its panel. In `default` and `contained` a 1px `border` line sits under it, and
 * the last item has none, so the list does not end on a rule; in `separated` it is a card; in
 * `filled` it takes the fill while open (`data-open`). Give it a `value` for a controlled list or a
 * `defaultValue`. `disabled` locks this item only.
 */
function AccordionItem({ className, ...props }: AccordionItemProps) {
  const variant = use(AccordionVariantContext);
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={accordionVariants({ variant }).item({ className })}
      {...props}
    />
  );
}

type AccordionTriggerProps = Omit<AccordionPrimitive.Trigger.Props, "className"> & {
  className?: string;
  /**
   * Props of the heading around the button (Base UI `Accordion.Header`, an `<h3>`). Set the level
   * that fits the page with a render function:
   * `headerProps={{ render: ({ children...props }) => <h2 {...props}>{children}</h2> }}`. The
   * element form `render: <h2 />` works too, but `jsx-a11y/heading-has-content` reports it, because
   * the rule cannot see that Base UI adds the children. A `className` here adds to the component
   * classes.
   */
  headerProps?: Omit<AccordionPrimitive.Header.Props, "className"> & { className?: string };
};

/**
 * The heading and its button in one part (Base UI `Header` > `Trigger`), with a chevron at the
 * inline end.
 * - Row: full width and 44px tall (`accordionVariants`): a touch target already. The label starts
 *   at the inline start and wraps under itself.
 * - Hover: the item under it takes a soft `foreground/6` fill (`/10` pressed) in every variant, in
 *   150ms (see `accordionVariants`). The chevron turns to foreground.
 * - Chevron (`#/lib/disclosure-context`): 16px, muted, on the first text line (a 20px lane, so `mt-0.5`).
 *   It turns 180° on the panel timing (260ms, `ease-panel`), so the chevron and the panel arrive
 *   together.
 * - Focus: the shared soft ring (3px, `ring/50`) inside the row. Disabled: 50%, no pointer.
 */
function AccordionTrigger({ className, children, headerProps, ...props }: AccordionTriggerProps) {
  const variant = use(AccordionVariantContext);
  return (
    <AccordionPrimitive.Header
      data-slot="accordion-header"
      {...headerProps}
      render={disclosureRender(headerProps?.render, "h3")}
      className={accordionVariants({ variant }).header({ className: headerProps?.className })}
    >
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={accordionVariants({ variant }).trigger({ className })}
        {...props}
      >
        {children}
        <CollapsibleChevron className="mt-0.5 group-hover/accordion-trigger:text-foreground" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

type AccordionContentProps = Omit<AccordionPrimitive.Panel.Props, "className"> & {
  className?: string;
};

/**
 * The panel (Base UI `Accordion.Panel`, `role="region"`) with an inner box for the padding: 12px
 * at the bottom and the side padding of the label, so the answer lines up with the question (the
 * row padding already gives 12px above it). `className` goes on the inner box, where the content
 * lays out. Body text is 14/20 at full contrast.
 * - Motion (`#/lib/disclosure-context`): the panel grows from 0 to its height and shrinks back in 260ms
 *   (`ease-panel`), so the rows under it slide instead of jumping. Open and close share one clock,
 *   so when one item closes as the next opens, the two heights move in step. The content box fades
 *   in over 150ms from the first frame and out in 90ms. It does not move: a transform inside the
 *   panel changes the height that Base UI measures. Opening one item while another closes runs both
 *   at once.
 */
function AccordionContent({ className, children, ...props }: AccordionContentProps) {
  const variant = use(AccordionVariantContext);
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={disclosureContentVariants({
        variant: "accordion",
        className: "text-sm leading-5 text-foreground",
      })}
      {...props}
    >
      <div
        className={disclosureInnerVariants({
          className: accordionVariants({ variant }).content({ className }),
        })}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger, accordionVariants };
export type { AccordionContentProps, AccordionItemProps, AccordionProps, AccordionTriggerProps };
