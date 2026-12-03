"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { controlVariants } from "@/lib/control";

/**
 * The look of an Input: the shared control surface (`#/lib/control`) plus the parts only a single
 * line field has.
 * - `type="file"`: the native button reads as a label (14px, weight 500) with no box of its own.
 * - In an InputGroup (`surface="group"`), it fills the frame height. This is a compound variant: as
 *   a plain `group` class, tailwind-merge would drop `h-full` for the later `h-8` of the size.
 * - In an InputGroup, `type="search"` hides the native clear button (WebKit and Blink). The
 *   inline-end add-on owns that place: the native one would sit next to a key hint or a clear
 *   button, and it is blue, not monochrome. Add an `InputGroupButton` to clear the field.
 */
const inputVariants = tv({
  extend: controlVariants,
  base: "file:me-2 file:h-full file:border-0 file:bg-transparent file:p-0 file:text-sm file:font-medium file:text-foreground",
  variants: {
    surface: {
      plain:
        "rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 aria-invalid:text-destructive-soft-foreground aria-invalid:ring-0 [&[readonly]]:bg-transparent",
    },
  },
  compoundVariants: [
    // A compound class: as a `plain` variant class, tailwind-merge keeps the later `px-2.5` of the
    // size and the text started 10px in.
    { surface: "plain", class: "px-0" },
    {
      surface: "group",
      class: "h-full text-ellipsis [&::-webkit-search-cancel-button]:appearance-none",
    },
  ],
});

type InputProps = Omit<InputPrimitive.Props, "className" | "size"> &
  VariantProps<typeof inputVariants> & {
    className?: string;
  };

/**
 * A one-line text field. Put it in a `Field` for its label, description, and error.
 * - `size` is the control size (`xs` 24, `sm` 28, `default` 32, `lg` 36), not the native `size`
 *   attribute (a width in characters): the field is `w-full`, so set its width with `className`.
 * - `rounded="full"`: a pill, for a search field. Only the corners change.
 * - Phones: the text stays 14px (12px on `xs`), never larger. Put `IOS_VIEWPORT_SCRIPT`
 *   (`#/lib/ios-viewport`, registry item `ios-viewport`) in the document head, so iOS does not zoom
 *   into a focused field.
 * ```tsx
 * <Input aria-label="Email, placeholder" placeholder="you@example.com" className="w-64" />
 * ```
 */
function Input({ className, size, surface, rounded, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={inputVariants({ size, surface, rounded, className })}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
