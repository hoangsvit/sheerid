import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

/**
 * The text a person types into a field: an input, a textarea, or a frame around one (the property
 * inherits, so a frame reaches the input inside).
 * - No ligatures: Hanken Grotesk and Inter join `->` into one arrow glyph, and the caret steps
 *   over two characters as one.
 * - Autofill keeps the theme: Chrome paints `#e8f0fe` with an `!important` rule. A background
 *   transition that waits 100000s keeps the field fill; text and caret take `foreground`. Not
 *   motion, so it uses no motion token. Longhands: a minifier merged the shorthand wrong.
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/:autofill
 */
export const inputTextVariants = tv({
  base: [
    "[font-variant-ligatures:none]",
    "autofill:[caret-color:var(--foreground)] autofill:[-webkit-text-fill-color:var(--foreground)]",
    "autofill:[transition-property:background-color] autofill:[transition-delay:100000s] autofill:[transition-duration:0s]",
  ],
});

/**
 * The one surface of the text-like form controls: Input, Textarea, the Select trigger, and the
 * InputGroup frame. Each control extends it with `tv({ extend: controlVariants })`, so the border,
 * ring, and states live in one place.
 * - Sizes: `xs` 24px (Gelatin UI — Atoms: the Button `xs` row, radius − 4px, 8px sides, 12/16 text,
 *   for a dense toolbar), `sm` 28, `default` 32, `lg` 36. The text inside reads
 *   `inputTextVariants`: no ligatures, and autofill keeps the theme.
 * - Dark fills: a `dark:` class weighs three classes, more than one state variant, so the dark rest
 *   fill (`dark:bg-input/30`) beats `data-readonly:bg-muted`. Each state fill has a `dark:` twin,
 *   as in shadcn. An extension that sets a state fill adds its twin too.
 */
export const controlVariants = tv({
  base: [
    inputTextVariants(),
    "w-full min-w-0 rounded-lg border border-input bg-background text-sm text-foreground shadow-xs outline-none placeholder:text-muted-foreground dark:bg-input/30",
    "hover:not-focus-visible:not-has-focus-visible:not-aria-invalid:not-has-aria-invalid:not-[[readonly]]:not-has-[[readonly]]:not-data-readonly:border-foreground/22",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "data-readonly:bg-muted data-readonly:shadow-none dark:data-readonly:bg-muted [&[readonly]]:bg-muted [&[readonly]]:shadow-none dark:[&[readonly]]:bg-muted",
    "disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none data-disabled:pointer-events-none data-disabled:opacity-50 data-disabled:shadow-none",
    "[&[type=password]:not(:placeholder-shown)]:tracking-widest",
  ],
  variants: {
    size: {
      xs: "h-6 rounded-[max(0px,calc(var(--radius)_-_4px))] px-2 text-xs",
      sm: "h-7 rounded-[max(0px,calc(var(--radius)_-_2px))] px-2",
      default: "h-8 px-2.5",
      lg: "h-9 rounded-[calc(var(--radius)_+_2px)] px-3",
    },
    surface: {
      default: "",
      group:
        "flex-1 rounded-none border-0 bg-transparent bg-clip-text shadow-none focus-visible:ring-0 disabled:opacity-100 aria-invalid:ring-0 data-disabled:opacity-100 dark:bg-transparent [&[readonly]]:bg-transparent dark:[&[readonly]]:bg-transparent",
    },
    rounded: {
      default: "",
      full: "",
    },
  },
  compoundVariants: [{ surface: "default", rounded: "full", class: "rounded-full" }],
  defaultVariants: { size: "default", surface: "default", rounded: "default" },
});

/** A field size: `xs` 24, `sm` 28, `default` 32, `lg` 36. */
export type ControlSize = NonNullable<VariantProps<typeof controlVariants>["size"]>;

/**
 * The field sizes of an item that has no `xs` row yet. The `xs` row covers Input, Select, Combobox,
 * Native Select, Number Field, and Input Group; an item with more inside (slots, segments, a
 * swatch, a text box) keeps 28 to 36px until its own `xs` design.
 */
export type ControlSizeAtLeastSm = Exclude<ControlSize, "xs">;

/**
 * The one look of the 16px choice controls: Checkbox and the RadioGroup item. Each extends it with
 * its shape (`rounded-[calc(var(--radius)*0.4)]` or `rounded-full`).
 * - The checked, selected, and read-only fills have `dark:` twins: without them the dark rest fill
 *   wins (see `controlVariants`), and a checked box shows no primary fill in dark mode.
 */
export const choiceControlVariants = tv({
  base: [
    "peer relative inline-flex size-4 shrink-0 items-center justify-center border border-foreground/30 bg-background text-primary-foreground shadow-xs outline-none dark:bg-input/30",
    "hover:not-data-checked:not-data-selected:not-data-indeterminate:not-aria-invalid:border-foreground/50",
    "data-checked:bg-primary data-checked:shadow-none data-checked:not-aria-invalid:not-data-readonly:border-primary data-indeterminate:bg-primary data-indeterminate:shadow-none data-indeterminate:not-aria-invalid:not-data-readonly:border-primary",
    "data-selected:bg-primary data-selected:shadow-none data-selected:not-aria-invalid:not-data-readonly:border-primary",
    "dark:data-checked:bg-primary dark:data-indeterminate:bg-primary dark:data-selected:bg-primary",
    "hover:data-checked:bg-primary/90 hover:data-checked:not-aria-invalid:border-primary/90 hover:data-indeterminate:bg-primary/90 hover:data-indeterminate:not-aria-invalid:border-primary/90 hover:data-selected:bg-primary/90 hover:data-selected:not-aria-invalid:border-primary/90",
    "dark:hover:data-checked:bg-primary/90 dark:hover:data-indeterminate:bg-primary/90 dark:hover:data-selected:bg-primary/90",
    "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:not-data-checked:not-data-indeterminate:border-ring",
    "data-focus-visible:ring-3 data-focus-visible:ring-ring/50 data-focus-visible:outline-none data-focus-visible:not-data-selected:not-data-indeterminate:border-ring",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "data-disabled:pointer-events-none data-disabled:opacity-50 data-disabled:shadow-none",
    "data-readonly:pointer-events-none data-readonly:border-foreground/25 data-readonly:bg-muted data-readonly:text-foreground data-readonly:shadow-none dark:data-readonly:bg-muted",
    "hit-area",
  ],
  variants: {
    size: {
      default: "",
      lg: "size-5",
    },
  },
  defaultVariants: { size: "default" },
});

/**
 * The 6px dot of a checked radio (8px in an `lg` radio): the primary foreground on the primary
 * fill, and the foreground when read-only. The RadioGroup indicator, the Theme Picker indicator,
 * and the Questionnaire choice use it.
 * - `grow`: the show motion of a Base UI `Radio.Indicator`: the dot grows in (scale from 0) on the
 *   `fade` token, with no exit motion (the fill turns back at once, so a shrinking dot in the
 *   primary foreground could not be seen). The Questionnaire shows its dot from the row state.
 */
export const radioDotVariants = tv({
  base: "size-1.5 rounded-full bg-primary-foreground data-readonly:bg-foreground",
  variants: {
    size: {
      default: "",
      lg: "size-2",
    },
    grow: {
      true: "transition-transform duration-fade ease-fade data-ending-style:transition-none data-starting-style:scale-0",
    },
  },
  defaultVariants: { size: "default", grow: false },
});

/**
 * A choice as a bordered row that is its own label: the control surface of `controlVariants` on a
 * `<label>` that holds a choice control, its text, and an optional key. The states come from the
 * control inside (`has-*`), because the label has none of its own.
 * - Size: 36px with the border (`min-h-9`, 6px block padding round a 20px line), 44px on a touch
 *   screen, where the whole row is the target.
 * - Hover: the field hover edge (`foreground` at 22%), not on a checked, disabled, or focused row.
 * - Checked: a primary edge; the filled control inside shows the shape.
 * - Focus: the field ring on the row (the focus is on the control inside).
 * - Disabled: 50% and no shadow for the whole row.
 */
export const choiceRowVariants = tv({
  base: [
    "relative flex min-h-9 items-center gap-2.5 rounded-lg border border-input bg-background py-1.5 ps-3 pe-2 text-sm leading-5 text-foreground shadow-xs select-none dark:bg-input/30 pointer-coarse:min-h-11",
    "hover:not-has-checked:not-has-disabled:not-has-focus-visible:border-foreground/22",
    "has-checked:border-primary",
    "has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:outline-none",
    "has-disabled:pointer-events-none has-disabled:opacity-50 has-disabled:shadow-none",
  ],
});

/**
 * The visible name of a control: 14/20, weight 500, foreground. FieldLabel, SelectLabel,
 * ComboboxLabel, SliderLabel, ProgressLabel, and MeterLabel use it, so every label in a form looks
 * the same. It fades to 50% when its control is disabled (`data-disabled`).
 * - `size="sm"`: the meta look (12/16, weight 400, `muted-foreground`, the AI type spec "Meta"),
 *   for a small option next to a Checkbox or Switch in a dense card ("Always allow `search` this
 *   session"). Label and FieldLabel take it as a prop, so no item writes the meta classes on a span
 *   of its own.
 */
export const controlLabelVariants = tv({
  base: "select-none has-[[role=checkbox]:not([data-disabled]),[role=radio]:not([data-disabled]),[role=switch]:not([data-disabled])]:cursor-pointer data-disabled:text-foreground/50",
  variants: {
    size: {
      default: "text-sm leading-5 font-medium text-foreground",
      sm: "text-xs leading-4 font-normal text-muted-foreground",
    },
  },
  defaultVariants: { size: "default" },
});

/**
 * The help text under a control: FieldDescription, and ColorFieldDescription, which is a React Aria
 * field and cannot use the Base UI Field parts. 14/20 muted text, so it lines up with the label and
 * the value.
 */
export const controlDescriptionVariants = tv({
  base: "text-sm leading-5 text-muted-foreground",
});

/**
 * The error under a control: FieldError and ColorFieldError. 14/20 destructive text. Several errors
 * (a `validate` that returns a list) are a list with no bullets and no indent.
 * - `fade`: the error fades in on the `fade` clock and grows from height 0 on the `panel` clock as
 *   it mounts (`starting:`), for a part that mounts its error line (Card Field, Phone Field, Color
 *   Format Field, the Dropzone link). It pushed the content under it 20px down in one frame.
 *   `interpolate-size` lets `height: auto` transition; a browser without it shows the fade only. It
 *   goes at once when the error clears, as the person types. A part that grows its line with Motion
 *   (Feedback) leaves it off: a CSS transition fights the inline styles Motion writes.
 */
export const controlErrorVariants = tv({
  base: "text-sm leading-5 text-destructive-soft-foreground [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0",
  variants: {
    fade: {
      true: [
        // `min-h-0`: in a flex column the automatic minimum height held the line at 20px.
        "min-h-0 overflow-y-clip [transition-property:opacity,height] [interpolate-size:allow-keywords]",
        "[transition-duration:var(--motion-fade),var(--motion-panel)]",
        "[transition-timing-function:var(--motion-ease-out),var(--motion-ease-panel)]",
        "starting:h-0 starting:opacity-0",
      ],
      false: "",
    },
  },
  defaultVariants: { fade: false },
});

/**
 * A trigger that looks like a field and opens a list: the Select trigger and the Combobox trigger
 * with `variant="field"`. It is the control surface with the value at the start and a 16px chevron
 * at the end.
 * - Open: the hover fill of an outline Button (`foreground/6` (`input/50` in dark), one step over
 *   the rest fill) and the hover border, so the trigger shows which field owns the open list. An
 *   invalid trigger keeps its red edge while open.
 * - The value truncates with an ellipsis; the chevron never moves.
 * - Right padding is 8px (6px on `sm` and `xs`, 10px on `lg`), less than the 10px on the left: the
 *   chevron (16px, 12px on `xs`) has space around its strokes.
 * - Each component hides its chevron when read-only (it cannot open) and sets its own group name.
 */
export const controlTriggerVariants = tv({
  extend: controlVariants,
  base: "flex cursor-pointer items-center justify-between gap-2 text-start whitespace-nowrap select-none data-disabled:cursor-not-allowed data-popup-open:bg-foreground/6 data-popup-open:not-aria-invalid:border-foreground/22 data-readonly:cursor-default dark:data-popup-open:bg-input/50",
  variants: {
    size: {
      xs: "gap-1 pe-1.5",
      sm: "pe-1.5",
      default: "pe-2",
      lg: "pe-2.5",
    },
  },
});
