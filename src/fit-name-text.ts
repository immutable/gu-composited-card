/**
 * Shrink-to-fit for the card name plate.
 * -----------------------------------------------------------------
 *
 * The name box (`.card__nameText`) is laid out with a font size picked from
 * the name's character count, on one line. That guess only holds for names
 * up to ~25 characters of average width: longer or wider names ran past the
 * gems at both ends of the plate. This measures the rendered name and, only
 * when it does not fit, scales it down, the way the game client's
 * TextMeshPro auto-size does:
 *
 *   1. names that already fit are left exactly as before;
 *   2. otherwise shrink on one line, down to MIN_SINGLE_LINE_SCALE;
 *   3. past that, wrap onto two balanced lines and shrink until they fit.
 *
 * The name is never truncated.
 *
 * The scale is applied to the inner element in `em`, so it stays relative to
 * the box's own font size and survives the template re-rendering the box.
 */

// Share of the name box's width that is clear plate between the two gems.
// The box spans the gems too, so this is well under 1: 0.8 is the widest
// that still clears the gem tips, measured on the plate art.
export const NAME_WIDTH_RATIO = 0.8;
// Share of the name box's height that is plate (the rest is gem/frame).
export const NAME_HEIGHT_RATIO = 0.8;
// Below this scale one line gets hard to read, so two lines are used instead.
export const MIN_SINGLE_LINE_SCALE = 0.75;
// Hard floor, so a pathological name still renders somewhere sensible.
export const MIN_SCALE = 0.4;
const TWO_LINE_LINE_HEIGHT = '0.9';
const SCALE_STEP = 0.02;

const resetInner = (inner: HTMLElement) => {
  inner.style.fontSize = '';
  inner.style.whiteSpace = '';
  inner.style.maxWidth = '';
  inner.style.lineHeight = '';
  inner.style.removeProperty('text-wrap');
};

const roundDown = (scale: number) => Math.floor(scale * 1000) / 1000;

export const fitNameText = (box: HTMLElement, inner: HTMLElement) => {
  resetInner(inner);

  // scrollWidth/clientWidth are layout sizes, so a CSS transform on the card
  // (pack opening, hover zoom) does not skew the measurement.
  const boxWidth = box.clientWidth;
  if (!boxWidth) return; // not laid out yet; the ResizeObserver will re-run this

  const maxWidth = boxWidth * NAME_WIDTH_RATIO;
  const width = inner.scrollWidth;
  if (width <= maxWidth) return;

  const scale = maxWidth / width;
  if (scale >= MIN_SINGLE_LINE_SCALE) {
    inner.style.fontSize = `${roundDown(scale)}em`;
    return;
  }

  // Two lines: wrap at word boundaries, balanced so neither line is a stub.
  const maxHeight = box.clientHeight * NAME_HEIGHT_RATIO;
  inner.style.whiteSpace = 'normal';
  inner.style.maxWidth = `${maxWidth}px`;
  inner.style.lineHeight = TWO_LINE_LINE_HEIGHT;
  inner.style.setProperty('text-wrap', 'balance');

  for (let s = 1; s > MIN_SCALE; s -= SCALE_STEP) {
    inner.style.fontSize = `${roundDown(s)}em`;
    // scrollWidth > clientWidth means a single word is wider than a line.
    // (Compare the element with itself: both are rounded the same way.)
    if (inner.scrollHeight <= maxHeight && inner.scrollWidth <= inner.clientWidth) {
      return;
    }
  }
  inner.style.fontSize = `${MIN_SCALE}em`;
};
