/**
 * Lightbox navigation logic – pure functions.
 */

/**
 * Navigate in the lightbox. Returns the new index after applying direction.
 */
function lbNavigate(currentIndex, dir, total) {
  return (currentIndex + dir + total) % total;
}

/**
 * Determine the media type volume adjustment needed.
 * Returns 'video' or 'image'.
 */
function mediaVolumeMode(mediaItem) {
  return mediaItem && mediaItem.type === 'video' ? 'video' : 'image';
}

/**
 * Format lightbox counter string.
 */
function formatLbCounter(index, total) {
  return `${index + 1} / ${total}`;
}

module.exports = { lbNavigate, mediaVolumeMode, formatLbCounter };
