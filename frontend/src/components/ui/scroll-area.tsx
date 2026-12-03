"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { tv } from "tailwind-variants";

import { scrollFocusVariants } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";

type ScrollAreaRootProps = Omit<ScrollAreaPrimitive.Root.Props, "className"> & {
  className?: string;
  /**
   * Where the focus ring sits when the Viewport has keyboard focus: `outside` (default) or
   * `inset`, for a Scroll Area in a parent that clips or with a `sticky` child
   * (`scrollFocusVariants` in `#/lib/scroll-focus`).
   */
  focusRing?: "outside" | "inset";
};

/**
 * The bare root (Base UI `ScrollArea.Root`), for a custom layout from the parts: for example a
 * `TabsList` as the Viewport. `ScrollArea` covers the common case.
 * - It carries the radius and clips the Viewport to it (`overflow-hidden`), so a rounded box needs
 *   only a `rounded-*` class here.
 * - Focus: when the Viewport has keyboard focus, the root draws the soft 3px ring (and a `border`
 *   turns to `ring`), `scrollFocusVariants` (`#/lib/scroll-focus`). The ring sits here, not on the
 *   Viewport: a fade mask on the Viewport would hide its own ring, and a `sticky` child of the
 *   Viewport would paint over it. `focusRing="inset"` keeps it inside the edge, on a layer above
 *   sticky parts.
 * - A column flex box, so a `max-h-*` on the root works: the Viewport shrinks to fit and scrolls.
 */
function ScrollAreaRoot({ className, focusRing = "outside", ...props }: ScrollAreaRootProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn(
        "relative flex min-h-0 flex-col overflow-hidden",
        scrollFocusVariants({ ring: focusRing }),
        className,
      )}
      {...props}
    />
  );
}

/**
 * The look of the Viewport: it fills the root, has no outline of its own (the root draws the ring),
 * and can fade its edges with the `scroll-fade` utility (`@gelatin-ui/scroll-fade`). `fade` picks
 * the axis: `vertical` (`scroll-fade`), `horizontal` (`scroll-fade-x`), `both` (`scroll-fade-xy`),
 * or `none`. `scroll-fade-scroll-area` feeds the fade from the distances Base UI measures on the
 * Viewport, so it works in every browser, also with no scroll timeline.
 */
const scrollAreaViewportVariants = tv({
  base: "min-h-0 w-full flex-1 outline-none",
  variants: {
    fade: {
      none: "",
      vertical: "scroll-fade scroll-fade-scroll-area",
      horizontal: "scroll-fade-x scroll-fade-scroll-area",
      both: "scroll-fade-xy scroll-fade-scroll-area",
    },
  },
  defaultVariants: { fade: "none" },
});

type ScrollAreaViewportProps = Omit<ScrollAreaPrimitive.Viewport.Props, "className"> & {
  className?: string;
} & {
  /**
   * Fade the edges where content is hidden. Off by default. It adds almost nothing while scrolling
   * (against 1.6 ms without it); the cost of a Scroll Area is Base UI updating its own state on
   * each scroll frame, with or without the fade.
   */
  fade?: "none" | "vertical" | "horizontal" | "both";
};

/**
 * The scroll box (Base UI `ScrollArea.Viewport`). It scrolls natively (wheel, touch, keys) and
 * hides the native scrollbars. It is in the tab order only when it can scroll: give it an
 * `aria-label` when it holds text with no focusable element ("Release notes"). The wheel goes on
 * to the page at an edge, as Base UI intends, so there is no `overscroll-contain`.
 */
function ScrollAreaViewport({ className, fade, ...props }: ScrollAreaViewportProps) {
  return (
    <ScrollAreaPrimitive.Viewport
      data-slot="scroll-area-viewport"
      className={scrollAreaViewportVariants({ fade, className })}
      {...props}
    />
  );
}

type ScrollAreaContentProps = Omit<ScrollAreaPrimitive.Content.Props, "className"> & {
  className?: string;
};

/**
 * The content box (Base UI `ScrollArea.Content`). Base UI sets `min-width: fit-content` and
 * observes its size. The author's padding goes here.
 */
function ScrollAreaContent({ className, ...props }: ScrollAreaContentProps) {
  return (
    <ScrollAreaPrimitive.Content data-slot="scroll-area-content" className={className} {...props} />
  );
}

/**
 * The look of a scrollbar: a 10px track with 2px padding, so the thumb is 6px. No track fill.
 * - Show: hidden at rest (opacity 0, no pointer). It shows while the pointer is over the area
 *   (`data-hovering`, a fade on the `hover` motion token) and at once while it scrolls
 *   (`data-scrolling`); it fades out after the last scroll (Base UI keeps `data-scrolling` for
 *   500ms). Only `opacity` animates. There is no always-shown option (an owner decision).
 * - Touch: the bar is `aria-hidden` and not a 44px target. People scroll the content itself.
 * - Base UI places it (inline end or block end) and ends it before the Corner.
 */
const scrollAreaScrollbarVariants = tv({
  base: "pointer-events-none flex touch-none p-0.5 opacity-0 transition-opacity duration-hover ease-hover select-none data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0",
  variants: {
    orientation: {
      vertical: "w-2.5",
      horizontal: "h-2.5 flex-col",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

type ScrollBarProps = Omit<ScrollAreaPrimitive.Scrollbar.Props, "className"> & {
  className?: string;
} & {
  /** Props of the thumb inside. A `className` here adds to the component classes. */
  thumbProps?: ScrollAreaThumbProps | undefined;
};

/**
 * One scrollbar with its thumb (Base UI `Scrollbar` > `Thumb`). `orientation` is `vertical`
 * (default) or `horizontal`. `keepMounted` keeps it when the box cannot scroll on that axis.
 * Children replace the thumb.
 */
function ScrollBar({
  className,
  orientation = "vertical",
  thumbProps,
  children,
  ...props
}: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={scrollAreaScrollbarVariants({ orientation, className })}
      {...props}
    >
      {children ?? <ScrollAreaThumb {...thumbProps} />}
    </ScrollAreaPrimitive.Scrollbar>
  );
}

type ScrollAreaThumbProps = Omit<ScrollAreaPrimitive.Thumb.Props, "className"> & {
  className?: string;
};

/**
 * The thumb (Base UI `ScrollArea.Thumb`): a 6px pill in `foreground` at 25%, 40% on hover and
 * while dragged. It is see-through, so it shows on the page, a card, and a popover in both modes
 * (`border` at 10% would be too faint in dark mode). Base UI sets its length (16px at least) and
 * moves it with `transform`.
 */
function ScrollAreaThumb({ className, ...props }: ScrollAreaThumbProps) {
  return (
    <ScrollAreaPrimitive.Thumb
      data-slot="scroll-area-thumb"
      className={cn(
        "rounded-full bg-foreground/25 hover:bg-foreground/40 active:bg-foreground/40 data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
        className,
      )}
      {...props}
    />
  );
}

type ScrollAreaCornerProps = Omit<ScrollAreaPrimitive.Corner.Props, "className"> & {
  className?: string;
};

/** Where the two scrollbars meet (Base UI `ScrollArea.Corner`). No fill: it only keeps the bars apart. */
function ScrollAreaCorner({ className, ...props }: ScrollAreaCornerProps) {
  return (
    <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" className={className} {...props} />
  );
}

type ScrollAreaProps = ScrollAreaRootProps & {
  /** The scrollbars to show. `both` also adds the Corner. */
  scrollbars?: "vertical" | "horizontal" | "both";
  /** Fade the edges where content is hidden, on the axes of `scrollbars`. Off by default. */
  fade?: boolean;
  viewportProps?: Omit<ScrollAreaViewportProps, "fade">;
  contentProps?: ScrollAreaContentProps;
  /** Props of both scrollbars. The thumb takes `thumbProps`, so it has one place to set it. */
  scrollbarProps?: Omit<ScrollBarProps, "orientation" | "thumbProps">;
  thumbProps?: ScrollAreaThumbProps;
  cornerProps?: ScrollAreaCornerProps;
};

/*
 *   `ScrollAreaRoot`, `ScrollAreaViewport`, `ScrollAreaContent`, `ScrollBar`, `ScrollAreaThumb`,
 *   `ScrollAreaCorner`.
 * - `fade`: a 24px edge fade on the scroll axes (the `scroll-fade` utility).
 * - Right to left: the vertical bar moves to the left edge, and the thumb and the fades mirror.
 */
/**
 * A box that scrolls natively but draws thin scrollbars of its own: a long list in a fixed box, a
 * sidebar, a row of tags, a long popup body. It does not virtualize.
 * - One part for the common case: Root > Viewport > Content, the scrollbars, and the Corner.
 *   Children go into the Content. Set the size on this part (`h-72`, `max-h-60`, `w-80`).
 * - The `*Props` objects reach the inner parts. For a custom layout, use the parts:
 * ```tsx
 * <ScrollArea className="h-72 w-80" fade>
 *   <p>Version 4.2 saves each note on the device first.</p>
 * </ScrollArea>
 * ```
 */
function ScrollArea({
  children,
  scrollbars = "vertical",
  fade = false,
  viewportProps,
  contentProps,
  scrollbarProps,
  thumbProps,
  cornerProps,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaRoot data-part="scroll-area" {...props}>
      <ScrollAreaViewport {...viewportProps} fade={fade ? scrollbars : "none"}>
        <ScrollAreaContent {...contentProps}>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {scrollbars !== "horizontal" && (
        <ScrollBar {...scrollbarProps} orientation="vertical" thumbProps={thumbProps} />
      )}
      {scrollbars !== "vertical" && (
        <ScrollBar {...scrollbarProps} orientation="horizontal" thumbProps={thumbProps} />
      )}
      {scrollbars === "both" && <ScrollAreaCorner {...cornerProps} />}
    </ScrollAreaRoot>
  );
}

export {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaThumb,
  ScrollAreaViewport,
  ScrollBar,
  scrollAreaScrollbarVariants,
  scrollAreaViewportVariants,
};
export type {
  ScrollAreaContentProps,
  ScrollAreaCornerProps,
  ScrollAreaProps,
  ScrollAreaRootProps,
  ScrollAreaThumbProps,
  ScrollAreaViewportProps,
  ScrollBarProps,
};
