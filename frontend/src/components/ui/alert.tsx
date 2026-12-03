import type { ComponentProps } from "react";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { proseLinkVariants } from "@/lib/link-underline";
import { statusToneSlots } from "@/lib/status-tone-look";
import { cn } from "@/lib/utils";

/**
 * The base of an Alert with no status color; `alertVariants` adds the colors.
 * - Surface: `card` with a 1px `border`, radius 10, 12px side and 10px block padding, so one line
 *   is 42px (10 + 20 + 10 + 2 border). The fill is raised on the dark page; on a card or a popover
 *   the border alone separates it (a see-through or tinted box would break the monochrome rule).
 * - An svg as a direct child is the icon: a 16px lane, 10px from the text (the text starts 38px in:
 *   12 + 16 + 10). It sits at the top inline start, 12px down, so it is in the middle of the first
 *   20px line. It is placed with `absolute`, not a grid column, so the parts need no column rules
 *   and the icon can come before any part. With an icon the alert is at least 42px tall, so an
 *   empty or a missing title never lets the icon stick out.
 */
const alertBaseVariants = tv({
  base: [
    "group/alert relative flex w-full flex-col gap-0.5 rounded-lg border border-border bg-card px-3 py-2.5 text-start text-sm text-card-foreground",
    "has-data-[slot=alert-action]:pe-18 has-[>svg]:min-h-10.5 has-[>svg]:ps-9.5",
    "[&>svg]:absolute [&>svg]:start-3 [&>svg]:top-3 [&>svg]:text-current [&>svg:not([class*='size-'])]:size-4",
  ],
});

/**
 * The variants on `alertBaseVariants`: the shadcn `default` and `destructive` (red text), and
 * `success`, `warning`, `info`, which color the icon with the soft status text. The words carry the
 * meaning; the color is extra. For a message that must stand out from the page, put the `inverse`
 * class on the alert: the tokens flip, and the status colors follow.
 */
const alertVariants = tv({
  extend: alertBaseVariants,
  variants: {
    variant: {
      default: "",
      destructive: [
        statusToneSlots.destructive.softText,
        "*:data-[slot=alert-description]:text-destructive-soft-foreground/90",
      ],
      success: "[&>svg]:text-success-soft-foreground",
      warning: "[&>svg]:text-warning-soft-foreground",
      info: "[&>svg]:text-info-soft-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});

type AlertProps = ComponentProps<"div"> & VariantProps<typeof alertVariants>;

/*
 * - `role="alert"`, as in shadcn: a screen reader reads it at once when it shows, and interrupts
 *   the user. For a message that is not urgent, pass `role="status"` (read when the user is idle)
 *   or, for a note that is in the page from the start, `role="none"` (read in page order).
 * - Put the icon first (a Phosphor icon: `XCircleIcon` destructive, `CheckCircleIcon` success,
 *   `WarningIcon` warning, `InfoIcon` info), then `AlertTitle`, then `AlertDescription`.
 *   Each part is optional.
 */
/**
 * A message on the page that needs attention: a failed payment, a status, a tip. It is not a
 * popup and does not close on its own; for a short note after an action, use a Toast.
 * ```tsx
 * <Alert role="none">
 *   <InfoIcon />
 *   <AlertTitle>New sign-in to your account</AlertTitle>
 *   <AlertDescription>Mila Novak signed in from Ljubljana on a new browser.</AlertDescription>
 * </Alert>
 * ```
 */
function Alert({ className, variant = "default", ...props }: AlertProps) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role="alert"
      className={alertVariants({ variant, className })}
      {...props}
    />
  );
}

type AlertTitleProps = ComponentProps<"div">;

/** What happened, in one line: 14/20 weight 500. A link in it is underlined. */
function AlertTitle({ className, ...props }: AlertTitleProps) {
  return (
    <div
      data-slot="alert-title"
      className={cn("leading-5 font-medium", proseLinkVariants(), className)}
      {...props}
    />
  );
}

type AlertDescriptionProps = ComponentProps<"div">;

/**
 * More detail and the next step: 14/20 muted, lines balanced on small screens. Paragraphs are 16px
 * apart. A link in it is underlined and turns `foreground` on hover.
 * - The one description part that is a `<div>`, not a `<p>`: it holds paragraphs and lists (the
 *   shadcn pattern), and a `<p>` cannot hold a `<p>` or a `<ul>`.
 */
function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm leading-5 text-balance text-muted-foreground md:text-pretty [&_p:not(:last-child)]:mb-4",
        proseLinkVariants(),
        className,
      )}
      {...props}
    />
  );
}

type AlertActionProps = ComponentProps<"div">;

/**
 * One action at the top inline-end corner, 8px from the edges: an `xs` Button ("Undo", "Retry")
 * sits in the middle of a one-line alert. A Badge (20px) needs `top-2.5` to sit on the title line.
 * For a close button only (ghost `icon-xs`), the alert can keep less room clear: `pe-10`.
 */
function AlertAction({ className, ...props }: AlertActionProps) {
  return (
    <div data-slot="alert-action" className={cn("absolute end-2 top-2", className)} {...props} />
  );
}

export { Alert, AlertAction, AlertDescription, AlertTitle, alertBaseVariants, alertVariants };
export type { AlertActionProps, AlertDescriptionProps, AlertProps, AlertTitleProps };
