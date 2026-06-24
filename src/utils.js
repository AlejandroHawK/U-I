/**
 * Fisher-Yates shuffle – returns a new shuffled copy of the array.
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Extract a readable track name from a file path.
 * Trims the directory prefix, file extension, and common channel suffixes.
 */
function trackLabel(src) {
  const file = src.split('/').pop().replace(/\.mp3$/i, '');
  return file
    .replace(
      /\s*-\s*(Vibe Music|7clouds|Broken Lyrics|Visualizer|Lyrics|lyrics)[^)]*$/i,
      ''
    )
    .trim();
}

module.exports = { shuffle, trackLabel };
