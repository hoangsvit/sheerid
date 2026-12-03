"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";

import { ICON_CUT, ICON_MARK_CIRCLE, iconLook, iconMarkScale } from "@/lib/animated-icon";
import type { AnimatedIconVariant, IconLook } from "@/lib/animated-icon";

export type AnimatedIconBodyProps = Omit<ComponentProps<"g">, "children" | "d"> & {
  /** The style the body draws in (the icon's `variant`, or `solid` for a checked state). */
  variant: AnimatedIconVariant;
  /** The details that sit inside the body (cut through it in `solid`), or the mark. */
  children?: ReactNode;
  /** The outline of a shape body. Leave it out for a mark. */
  d?: string | undefined;
  /** The closed outline the fill styles fill, for a body that is open in `stroke`. */
  fillD?: string | undefined;
  /** A mark (no closed shape): its scale inside the keyline circle of the fill styles. */
  mark?: number | undefined;
  /** The stroke width of the icon, so a scaled mark keeps it. */
  strokeWidth?: number | string | undefined;
};

/**
 * The body of an animated icon and the details inside it, drawn in its `variant`: the one owner of
 * how a body fills, so all icons change together.
 * - A shape (`d`): `solid` fills the body and cuts the details out with a mask; `duotone` puts a
 *   40% fill under the stroke; `bulk` fills it at 40% with no outline; the details share one group,
 *   so in `twotone` two touching details never stack darker.
 * - A mark (`mark`): in the fill styles the keyline circle is the body, and the mark shrinks into
 *   it and is clipped to it, so a mark that moves out (the Arrow pass) leaves through its edge. The
 *   mark sets `look.detail` on its own detail paths. In `stroke` and `twotone` it draws as it is.
 * @see https://hugeicons.com/styles
 */
export function AnimatedIconBody({
  variant,
  d,
  fillD,
  mark,
  strokeWidth,
  children,
  ...props
}: AnimatedIconBodyProps) {
  const look = iconLook(variant);
  const id = useId();
  return (
    <g data-slot="animated-icon-body" {...props}>
      {d === undefined || mark !== undefined ? (
        <MarkBody look={look} id={id} scale={iconMarkScale(mark ?? 1, strokeWidth)}>
          {children}
        </MarkBody>
      ) : (
        <OutlineBody look={look} id={id} d={d} fillD={fillD}>
          {children}
        </OutlineBody>
      )}
    </g>
  );
}

type MarkBodyProps = {
  look: IconLook;
  id: string;
  scale: ReturnType<typeof iconMarkScale>;
  children?: ReactNode;
};

/** A mark: in the fill styles, the keyline circle with the mark cut out (solid) or clipped in. */
function MarkBody({ look, id, scale, children }: MarkBodyProps) {
  if (!look.circle) {
    return children;
  }
  if (look.cuts) {
    return (
      <>
        <mask id={id} {...ICON_CUT.mask}>
          <path d={ICON_MARK_CIRCLE} {...ICON_CUT.keep} />
          <g {...scale} {...ICON_CUT.cut}>
            {children}
          </g>
        </mask>
        <path d={ICON_MARK_CIRCLE} {...look.body} mask={`url(#${id})`} />
      </>
    );
  }
  return (
    <>
      <clipPath id={id}>
        <path d={ICON_MARK_CIRCLE} />
      </clipPath>
      <path d={ICON_MARK_CIRCLE} {...look.body} />
      <g clipPath={`url(#${id})`}>
        <g {...scale}>{children}</g>
      </g>
    </>
  );
}

type OutlineBodyProps = {
  look: IconLook;
  id: string;
  d: string;
  fillD?: string | undefined;
  children?: ReactNode;
};

/** An outline body (a shape): the body in the style of `look`, and the details inside it (cut through in solid). */
function OutlineBody({ look, id, d, fillD, children }: OutlineBodyProps) {
  const filled = look.fills ? (fillD ?? d) : d;
  if (look.cuts) {
    return (
      <>
        <mask id={id} {...ICON_CUT.mask}>
          <path d={filled} {...ICON_CUT.keep} />
          <g {...ICON_CUT.cut}>{children}</g>
        </mask>
        <path d={filled} {...look.body} mask={`url(#${id})`} />
      </>
    );
  }
  return (
    <>
      {look.variant === "duotone" && fillD ? (
        <>
          <path d={fillD} {...look.body} stroke="none" />
          <path d={d} />
        </>
      ) : (
        <path d={filled} {...look.body} />
      )}
      {children === undefined ? null : <g {...look.detail}>{children}</g>}
    </>
  );
}
