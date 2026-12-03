import type { ComponentProps } from "react";

import { controlLabelVariants } from "@/lib/control";
import { cn } from "@/lib/utils";

type LabelProps = ComponentProps<"label"> & {
  /**
   * `default`: the label look of the form components (14/20, weight 500, `foreground`). `sm`: the meta
   * look (12/16, weight 400, `muted-foreground`) for a small option next to a Checkbox or Switch.
   */
  size?: "default" | "sm" | undefined;
};

/*
 * - Link it with `htmlFor` and the `id` of the control, or put the control inside it. A Checkbox,
 *   Radio, or Switch goes first, 8px before the text (`gap-2`), and the whole row is then the hit
 *   area of the control.
 * - A Base UI Checkbox, Radio, or Switch renders a `<span>` and puts its `id` on its hidden input.
 *   `htmlFor` on a sibling label then reaches that input: a click on the label toggles the control,
 *   and Base UI reads the label from `input.labels` and sets `aria-labelledby` on the `<span>`.
 */
/**
 * The name of a control outside a `Field`: a native `<label>` in the label look of the form
 * components (`controlLabelVariants`: 14/20, weight 500, `foreground`). Inside a `Field`, use
 * `FieldLabel`: Base UI then links the label, the control, the help text, and the error, and sets
 * the disabled and invalid states for you.
 * ```tsx
 * <Label>
 *   <Checkbox defaultChecked />
 *   Remember this device
 * </Label>
 * ```
 */
function Label({ className, htmlFor, size = "default", ...props }: LabelProps) {
  return (
    // `htmlFor` is named, not spread: `jsx-a11y/label-has-associated-control` reads it there.
    <label
      data-slot="label"
      htmlFor={htmlFor}
      data-size={size}
      className={controlLabelVariants({
        size,
        className: cn(
          "flex items-center gap-2",
          "peer-disabled:cursor-not-allowed peer-disabled:text-foreground/50",
          "peer-data-disabled:cursor-not-allowed peer-data-disabled:text-foreground/50",
          "has-disabled:cursor-not-allowed has-disabled:text-foreground/50",
          "has-data-disabled:cursor-not-allowed has-data-disabled:text-foreground/50",
          "group-data-[disabled=true]:cursor-not-allowed group-data-[disabled=true]:text-foreground/50",
          className,
        ),
      })}
      {...props}
    />
  );
}

export { Label };
export type { LabelProps };
