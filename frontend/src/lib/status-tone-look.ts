import { tv } from "tailwind-variants";

/**
 * The one status color recipe, over the tones of `#/lib/status-tone`: every item that colors a
 * status reads a slot here, so a tone looks the same in a badge, a dot, a track, an alert, and a
 * banner.
 * - Each slot holds whole class strings: Tailwind finds a class only as a whole string in the
 *   source, and a module constant of class names is banned (`bl-tailwind/no-classname-constants`).
 * - No import of `#/lib/status-tone`: the type would add one item to about 40 installs. A test
 *   walks `STATUS_TONES` over this recipe, so the two stay in step.
 * @see https://www.tailwind-variants.org/docs/slots
 * @see https://tailwindcss.com/docs/detecting-classes-in-source-files
 */

/** The slots of one tone: whole class strings (see `statusToneVariants`). */
type StatusToneSlots = Readonly<{
  solid: string;
  onSolid: string;
  soft: string;
  softText: string;
  softImage: string;
  text: string;
  border: string;
  dot: string;
}>;

/**
 * The slots: `solid` + `onSolid` a filled mark (toast icon disc, swipe action); `soft` + `softText`
 * a tinted box (status Badge, Tint, alert icon); `softImage` the tint as a `background-image` (a
 * sweep: only an image grows from one edge); `text` a status word or a delta; `border` the edge of
 * a soft box; `dot` a Dot, a tick, a sync mark.
 * - Neutral `soft` is the Tint value; the status Badge `neutral` keeps its `bg-secondary` in its
 *   own recipe.
 */
export const statusToneVariants = tv({
  slots: {
    solid: "",
    onSolid: "",
    soft: "",
    softText: "",
    softImage: "bg-linear-to-r",
    text: "",
    border: "",
    dot: "",
  },
  variants: {
    tone: {
      neutral: {
        solid: "bg-foreground",
        onSolid: "text-background",
        soft: "bg-foreground/10",
        softText: "text-secondary-foreground",
        softImage: "from-foreground/10 to-foreground/10",
        text: "text-muted-foreground",
        border: "border-border",
        dot: "bg-muted-foreground",
      },
      info: {
        solid: "bg-info",
        onSolid: "text-info-foreground",
        soft: "bg-info-soft",
        softText: "text-info-soft-foreground",
        softImage: "from-info-soft to-info-soft",
        text: "text-info",
        border: "border-info-border",
        dot: "bg-info",
      },
      success: {
        solid: "bg-success",
        onSolid: "text-success-foreground",
        soft: "bg-success-soft",
        softText: "text-success-soft-foreground",
        softImage: "from-success-soft to-success-soft",
        text: "text-success",
        border: "border-success-border",
        dot: "bg-success",
      },
      warning: {
        solid: "bg-warning",
        onSolid: "text-warning-foreground",
        soft: "bg-warning-soft",
        softText: "text-warning-soft-foreground",
        softImage: "from-warning-soft to-warning-soft",
        text: "text-warning",
        border: "border-warning-border",
        dot: "bg-warning",
      },
      destructive: {
        solid: "bg-destructive",
        onSolid: "text-destructive-foreground",
        soft: "bg-destructive-soft",
        softText: "text-destructive-soft-foreground",
        softImage: "from-destructive-soft to-destructive-soft",
        text: "text-destructive",
        border: "border-destructive-border",
        dot: "bg-destructive",
      },
    } satisfies Record<string, StatusToneSlots>,
  },
  defaultVariants: { tone: "neutral" },
});

/**
 * The slot strings by tone, for a tone row inside another recipe: `statusToneSlots.info.soft`.
 * - Why a property read and not `statusToneVariants({ tone }).soft`: about 100 rows run when their
 *   modules load. 100 calls take 6.3 ms (one `tv` call and one tailwind-merge pass each, bun,
 *   M-series), 100 reads under 0.01 ms.
 * - A class with a prefix (`hover:bg-info/20`) or an alpha (`bg-info/6`) is not a slot: the recipe
 *   keeps it as its own string, because Tailwind needs the whole class in the source.
 */
export const statusToneSlots = statusToneVariants.variants.tone;
