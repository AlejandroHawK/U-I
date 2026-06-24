/**
 * Carousel logic – pure functions extracted for testability.
 */

/**
 * Normalize the offset of item `i` relative to `currentIdx` in a circular
 * list of size `N`, keeping values in the range (-N/2, N/2].
 */
function normalizeOffset(i, currentIdx, N) {
  let offset = i - currentIdx;
  while (offset > N / 2) offset -= N;
  while (offset < -N / 2) offset += N;
  return offset;
}

/**
 * Compute the CSS transform parameters for a card at the given offset.
 * Returns { tx, sc, ry, op, br } (translateX, scale, rotateY, opacity, brightness).
 */
function computeCardTransform(offset, cardWidth) {
  const abs = Math.abs(offset);
  const sig = Math.sign(offset) || 1;
  let tx, sc, ry, op, br;

  if (abs === 0) {
    tx = 0;
    sc = 1;
    ry = 0;
    op = 1;
    br = 1;
  } else if (abs === 1) {
    tx = sig * cardWidth * 0.91;
    sc = 0.76;
    ry = -sig * 30;
    op = 0.72;
    br = 0.72;
  } else if (abs === 2) {
    tx = sig * cardWidth * 1.6;
    sc = 0.58;
    ry = -sig * 42;
    op = 0.45;
    br = 0.52;
  } else if (abs === 3) {
    tx = sig * cardWidth * 2.18;
    sc = 0.44;
    ry = -sig * 52;
    op = 0.18;
    br = 0.35;
  } else {
    tx = sig * cardWidth * 2.75;
    sc = 0.32;
    ry = -sig * 58;
    op = 0;
    br = 0.2;
  }

  return { tx, sc, ry, op, br };
}

/**
 * Navigate within a circular carousel of size N.
 * Returns the new index.
 */
function navigate(currentIdx, dir, N) {
  return (currentIdx + dir + N) % N;
}

/**
 * Format a carousel counter string, e.g. "3 / 20".
 */
function formatCounter(currentIdx, N) {
  return `${currentIdx + 1} / ${N}`;
}

module.exports = { normalizeOffset, computeCardTransform, navigate, formatCounter };
