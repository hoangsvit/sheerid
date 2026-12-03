import type { ComponentProps } from "react";
import { tv } from "tailwind-variants";
import type { VariantProps } from "tailwind-variants";

import { proseLinkVariants } from "@/lib/link-underline";
import { mediaVariants } from "@/lib/media";
import { cn } from "@/lib/utils";

type EmptyProps = ComponentProps<"div">;

/*
 * - It grows to fill a flex parent (`flex-1`), so on a phone it fills the screen area.
 * - It is not a live region. When it replaces a list after a search, say the result in a
 *   `role="status"` element too, so a screen reader hears it.
 */
/**
 * The state of a page, a panel, or a list with no content yet: what is missing and the next step.
 * Everything is centered; 24px padding, 16px between the header and the content.
 * - No border and no fill by default, so it sits in any surface. A dashed outline:
 *   `className="border"` (the border is dashed already). A soft fill: `className="bg-muted/50"`.
 * ```tsx
 * <Empty>
 *   <EmptyHeader><EmptyTitle>No projects yet</EmptyTitle></EmptyHeader>
 * </Empty>
 * ```
 */
function Empty({ className, ...props }: EmptyProps) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance",
        className,
      )}
      {...props}
    />
  );
}

type EmptyHeaderProps = ComponentProps<"div">;

/** The media, the title, and the description, at most 384px wide. Title and description are 4px apart. */
function EmptyHeader({ className, ...props }: EmptyHeaderProps) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-1", className)}
      {...props}
    />
  );
}

/**
 * The look of `EmptyMedia`. It is 12px above the title (16px with the header gap): one step
 * tighter than shadcn (8 + 8) for the compact scale.
 * - `icon`: the shared media box (`#/lib/media`): 40px, radius 10, a see-through `foreground` 6%
 *   fill, a 20px icon. The same box as a default `ItemMedia`.
 * - `default`: no box, for an Avatar (`lg`, 40px) or an AvatarGroup.
 */
const emptyMediaVariants = tv({
  base: "mb-3 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  variants: {
    variant: {
      default: "bg-transparent",
      icon: mediaVariants({ variant: "icon", size: "default" }),
    },
  },
  defaultVariants: { variant: "default" },
});

type EmptyMediaProps = ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>;

/**
 * The picture of the state: an icon in a box, an Avatar, or an AvatarGroup. While the content
 * loads, put a `Spinner` in the icon box: the layout stays the same, so nothing moves when the
 * state changes. A decorative icon needs no name; the title says what is missing.
 */
function EmptyMedia({ className, variant = "default", ...props }: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      className={emptyMediaVariants({ variant, className })}
      {...props}
    />
  );
}

type EmptyTitleProps = ComponentProps<"div">;

/**
 * What is missing: 16/24 weight 600 in the heading font (`font-heading`), the card and overlay title
 * size, one step under a 24px page heading. Put a heading element inside when the state fills a page section.
 */
function EmptyTitle({ className, ...props }: EmptyTitleProps) {
  return (
    <div
      data-slot="empty-title"
      className={cn("font-heading text-base leading-6 font-semibold", className)}
      {...props}
    />
  );
}

type EmptyDescriptionProps = ComponentProps<"p">;

/**
 * Why it is empty and what to do: a `<p>`, 14/20 muted. A link in it is underlined. It is a `<p>`
 * like every other description part, so put text and links in it, not a block.
 */
function EmptyDescription({ className, ...props }: EmptyDescriptionProps) {
  return (
    <p
      data-slot="empty-description"
      className={cn("text-sm leading-5 text-muted-foreground", proseLinkVariants(), className)}
      {...props}
    />
  );
}

type EmptyContentProps = ComponentProps<"div">;

/**
 * The next steps, at most 384px wide, 8px apart: one main Button and an outline Button in a row,
 * a search field, or a muted Anchor ("Learn more").
 */
function EmptyContent({ className, ...props }: EmptyContentProps) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2 text-sm text-balance",
        className,
      )}
      {...props}
    />
  );
}

export {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  emptyMediaVariants,
};
export type {
  EmptyContentProps,
  EmptyDescriptionProps,
  EmptyHeaderProps,
  EmptyMediaProps,
  EmptyProps,
  EmptyTitleProps,
};
