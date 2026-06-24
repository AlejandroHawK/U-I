const { shuffle, trackLabel } = require('../src/utils');

describe('shuffle', () => {
  it('returns an array of the same length', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).toHaveLength(input.length);
  });

  it('does not mutate the original array', () => {
    const input = [1, 2, 3, 4, 5];
    const copy = [...input];
    shuffle(input);
    expect(input).toEqual(copy);
  });

  it('contains the same elements as the input', () => {
    const input = [10, 20, 30, 40, 50];
    const result = shuffle(input);
    expect(result.sort()).toEqual(input.sort());
  });

  it('returns an empty array when given an empty array', () => {
    expect(shuffle([])).toEqual([]);
  });

  it('returns a single-element array unchanged', () => {
    expect(shuffle([42])).toEqual([42]);
  });

  it('produces different orderings over multiple runs (probabilistic)', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const results = new Set();
    for (let i = 0; i < 20; i++) {
      results.add(JSON.stringify(shuffle(input)));
    }
    // With 10 elements and 20 attempts, probability of all identical is negligible
    expect(results.size).toBeGreaterThan(1);
  });
});

describe('trackLabel', () => {
  it('strips directory path and .mp3 extension', () => {
    expect(trackLabel('public/songs/Hello.mp3')).toBe('Hello');
  });

  it('strips "- Vibe Music" suffix', () => {
    expect(
      trackLabel(
        'public/songs/Beach Weather - sex, drugs, etc. (Lyrics) - Vibe Music.mp3'
      )
    ).toBe('Beach Weather - sex, drugs, etc. (Lyrics)');
  });

  it('strips "- 7clouds" suffix', () => {
    expect(
      trackLabel(
        'public/songs/Harry Styles - Sign of the Times (Lyrics) - 7clouds.mp3'
      )
    ).toBe('Harry Styles - Sign of the Times (Lyrics)');
  });

  it('strips "- Broken Lyrics" suffix', () => {
    expect(
      trackLabel(
        'public/songs/Vacations - Telephones (sub español_lyrics) - Broken Lyrics.mp3'
      )
    ).toBe('Vacations - Telephones (sub español_lyrics)');
  });

  it('strips "- Visualizer" variants', () => {
    expect(
      trackLabel(
        'public/songs/Tipling Rock - Staring [Visualizer] - Tipling Rock.mp3'
      )
    ).toBe('Tipling Rock - Staring [Visualizer] - Tipling Rock');
  });

  it('handles filenames without a known suffix', () => {
    expect(trackLabel('songs/Unknown Artist - Song Title.mp3')).toBe(
      'Unknown Artist - Song Title'
    );
  });

  it('is case-insensitive for the extension', () => {
    expect(trackLabel('dir/Track.MP3')).toBe('Track');
  });

  it('handles paths with no directory', () => {
    expect(trackLabel('MySong.mp3')).toBe('MySong');
  });
});
