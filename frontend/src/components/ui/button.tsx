"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { spinnerVariants } from "@/components/ui/spinner";
import { glassVariants } from "@/lib/glass";
import { linkUnderlineVariants } from "@/lib/link-underline";
import { quietFillVariants } from "@/lib/quiet-fill";

/**
 * The base of a Button with no colors: the base (layout, the 1px press move, the focus ring,
 * invalid, disabled, `hit-area`, icon slots), the sizes, and `rounded`. `buttonVariants` adds the 6
 * color variants on top of it. A control that looks like a button but has its own colors (Toggle,
 * ToggleGroupItem) extends this recipe, so it does not carry the Button variants.
 */
const buttonBaseVariants = tv({
  base: [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg font-medium whitespace-nowrap outline-none select-none",
    "transition-transform duration-press ease-press active:translate-y-px",
    "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "data-disabled:pointer-events-none data-disabled:not-data-loading:opacity-50",
    "data-loading-start:*:data-[icon=inline-start]:hidden [&_svg]:pointer-events-none [&_svg]:shrink-0",
    "hit-area",
  ],
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-[max(0px,calc(var(--radius)_-_4px))] px-2 text-xs has-[svg]:px-1.5 data-loading-start:px-1.5 [&_svg:not([class*='size-'])]:size-3",
      sm: "h-7 gap-1.5 rounded-[max(0px,calc(var(--radius)_-_2px))] px-2.5 text-sm has-[svg]:px-2 data-loading-start:px-2 [&_svg:not([class*='size-'])]:size-4",
      default:
        "h-8 gap-1.5 px-3 text-sm has-[svg]:px-2.5 data-loading-start:px-2.5 [&_svg:not([class*='size-'])]:size-4",
      lg: "h-9 gap-2 rounded-[calc(var(--radius)_+_2px)] px-4 text-sm has-[svg]:px-3 data-loading-start:px-3 [&_svg:not([class*='size-'])]:size-4",
      // 40px, one radius step past `lg` (+4px): the call to action of a hero.
      xl: "h-10 gap-2 rounded-[calc(var(--radius)_+_4px)] px-5 text-sm has-[svg]:px-4 data-loading-start:px-4 [&_svg:not([class*='size-'])]:size-4",
      "icon-xs":
        "size-6 rounded-[max(0px,calc(var(--radius)_-_4px))] [&_svg:not([class*='size-'])]:size-3",
      "icon-sm":
        "size-7 rounded-[max(0px,calc(var(--radius)_-_2px))] [&_svg:not([class*='size-'])]:size-4",
      icon: "size-8 [&_svg:not([class*='size-'])]:size-4",
      "icon-lg": "size-9 rounded-[calc(var(--radius)_+_2px)] [&_svg:not([class*='size-'])]:size-4",
    },
    rounded: {
      default: "",
      full: "",
    },
  },
  // After the size classes, so it also wins over the radius of the small sizes.
  compoundVariants: [{ rounded: "full", class: "rounded-full" }],
  defaultVariants: { size: "default", rounded: "default" },
});

/**
 * The look of a Button. Also use it on a link that looks like a button:
 * `<a className={buttonVariants({ variant: "outline" })} />`. Base UI renders a real `<button>`,
 * and a link keeps its own semantics. A text link is the Anchor (`#/components/ui/anchor`).
 * - The shadcn set, plus three looks of our own: `dashed` (an empty slot: add a row, a member, a
 *   file), `destructive-outline` (a risky action that is not the main one: Delete workspace in a
 *   settings row), and `media` (glass on a photo or a video; `glass` picks the tone).
 * - On a surface in the primary color, put the `inverse` class on the surface.
 */
const buttonVariants = tv({
  extend: buttonBaseVariants,
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/85",
      secondary:
        "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70 data-popup-open:bg-secondary/80",
      outline:
        "border border-input bg-background text-foreground shadow-xs hover:bg-foreground/6 focus-visible:border-ring active:bg-foreground/10 data-popup-open:bg-foreground/6 dark:bg-input/30 dark:hover:bg-input/50 dark:active:bg-foreground/10 dark:data-popup-open:bg-input/50",
      ghost: ["text-foreground", quietFillVariants()],
      destructive:
        "bg-destructive-soft text-destructive-soft-foreground hover:bg-destructive/20 focus-visible:ring-destructive/20 active:bg-destructive/24 dark:focus-visible:ring-destructive/40",
      /**
       * The shadcn `link` look for code that brings it: the one text link look,
       * `linkUnderlineVariants`, so it reads like an Anchor. Our own text links are the Anchor. It
       * keeps the Button height and padding.
       */
      link: [linkUnderlineVariants({ underline: "always" }), "text-foreground"],
      /**
       * No fill at rest and a dashed muted edge; hover and press fill with `foreground` at 6% and
       * 10% and turn the edge and the text solid.
       */
      dashed: [
        "border border-dashed border-muted-foreground/50 bg-transparent text-muted-foreground",
        "hover:border-foreground/55 hover:bg-foreground/6 hover:text-foreground",
        "focus-visible:border-ring focus-visible:text-foreground",
        "active:border-foreground/60 active:bg-foreground/10 active:text-foreground",
      ],
      /** A red edge on the control fill; hover and press fill with the soft red. */
      "destructive-outline":
        "border border-destructive-border bg-background text-destructive-soft-foreground hover:border-destructive/45 hover:bg-destructive-soft focus-visible:border-destructive focus-visible:ring-destructive/20 active:border-destructive/45 active:bg-destructive/20 dark:bg-input/30 dark:hover:bg-destructive-soft dark:focus-visible:ring-destructive/40 dark:active:bg-destructive/20",
      /** Glass on a photo or a video, which does not follow the theme: see `glass`. */
      media: "",
    },
    /**
     * The glass tone of the `media` look: `dark` (default) reads on any photo, `light` is frosted
     * white for a bright photo, `clear` shows the most of the photo and darkens it under the label.
     */
    glass: {
      dark: "",
      light: "",
      clear: "",
    },
  },
  compoundVariants: [
    {
      variant: "media",
      glass: "dark",
      class: [glassVariants({ tone: "dark", interactive: true }), "focus-visible:ring-white/40"],
    },
    {
      variant: "media",
      glass: "light",
      class: [
        glassVariants({ tone: "light", interactive: true }),
        "focus-visible:ring-[oklch(0.145_0_0/30%)]",
      ],
    },
    {
      variant: "media",
      glass: "clear",
      class: [glassVariants({ tone: "clear", interactive: true }), "focus-visible:ring-white/40"],
    },
  ],
  defaultVariants: { variant: "default", size: "default", rounded: "default", glass: "dark" },
});

/**
 * The parts inside a loading Button. `center` hides the label with opacity (it stays in the
 * accessibility tree) and puts the spinner on top, so the width never changes. `start` puts the
 * spinner in the leading slot. The spinner is the shared ring (`#/components/ui/spinner`), not
 * an svg, so `has-[svg]` padding only sees real icons.
 */
const buttonLoadingVariants = tv({
  slots: {
    label: "inline-flex items-center opacity-0",
    spinner: "",
  },
  variants: {
    placement: {
      center: { spinner: "absolute inset-0 m-auto" },
      start: { spinner: "" },
    },
    size: {
      xs: { label: "gap-1" },
      sm: { label: "gap-1.5" },
      default: { label: "gap-1.5" },
      lg: { label: "gap-2" },
      xl: { label: "gap-2" },
      "icon-xs": {},
      "icon-sm": {},
      icon: {},
      "icon-lg": {},
    },
  },
  defaultVariants: { placement: "center", size: "default" },
});

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string;
    /**
     * The button waits for the app (busy words): a spinner, `aria-busy`, and no clicks. Focus stays
     * on the button. The style hook stays `data-loading`.
     */
    busy?: boolean;
    /**
     * `center` (default): the spinner covers the label. `start`: it takes the leading icon slot. The
     * icon sizes always use `center`, because their one icon is the label.
     */
    spinnerPlacement?: "center" | "start";
  };

/** The busy look: where the spinner sits (an icon button always centers it) and its size. */
function busyLook(size: ButtonProps["size"], spinnerPlacement: "center" | "start", busy: boolean) {
  const placement = size?.startsWith("icon") === true ? "center" : spinnerPlacement;
  return {
    placement,
    spinnerSize: size === "xs" || size === "icon-xs" ? ("sm" as const) : ("default" as const),
    center: busy && placement === "center",
    start: busy && placement === "start",
  };
}

/**
 * ```tsx
 * <Button>Get started</Button>
 * ```
 */
function Button({
  className,
  variant,
  glass,
  size,
  rounded,
  busy = false,
  spinnerPlacement = "center",
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  const look = busyLook(size, spinnerPlacement, busy);
  const { label, spinner } = buttonLoadingVariants({ placement: look.placement, size });
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant ?? "default"}
      data-glass={variant === "media" ? (glass ?? "dark") : undefined}
      data-loading={busy || undefined}
      data-loading-start={look.start || undefined}
      aria-busy={busy || undefined}
      disabled={disabled === true || busy}
      focusableWhenDisabled={focusableWhenDisabled === true || busy}
      className={buttonVariants({ variant, glass, size, rounded, className })}
      {...props}
    >
      {busy ? (
        <span
          data-slot="button-spinner"
          aria-hidden
          className={spinnerVariants({ size: look.spinnerSize, className: spinner() })}
        />
      ) : null}
      {look.center ? (
        <span data-slot="button-label" className={label()}>
          {children}
        </span>
      ) : (
        children
      )}
    </ButtonPrimitive>
  );
}

export { Button, buttonBaseVariants, buttonVariants };
export type { ButtonProps };
