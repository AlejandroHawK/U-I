const {
  lbNavigate,
  mediaVolumeMode,
  formatLbCounter,
} = require('../src/lightbox');

describe('lbNavigate', () => {
  const total = 10;

  it('moves forward by 1', () => {
    expect(lbNavigate(3, 1, total)).toBe(4);
  });

  it('moves backward by 1', () => {
    expect(lbNavigate(3, -1, total)).toBe(2);
  });

  it('wraps forward from last to first', () => {
    expect(lbNavigate(9, 1, total)).toBe(0);
  });

  it('wraps backward from first to last', () => {
    expect(lbNavigate(0, -1, total)).toBe(9);
  });

  it('handles multi-step forward', () => {
    expect(lbNavigate(8, 3, total)).toBe(1);
  });

  it('handles multi-step backward', () => {
    expect(lbNavigate(1, -3, total)).toBe(8);
  });

  it('stays in place with dir 0', () => {
    expect(lbNavigate(5, 0, total)).toBe(5);
  });
});

describe('mediaVolumeMode', () => {
  it('returns "video" for video items', () => {
    expect(mediaVolumeMode({ type: 'video', src: 'x.mp4' })).toBe('video');
  });

  it('returns "image" for image items', () => {
    expect(mediaVolumeMode({ type: 'image', src: 'x.jpg' })).toBe('image');
  });

  it('returns "image" for null/undefined', () => {
    expect(mediaVolumeMode(null)).toBe('image');
    expect(mediaVolumeMode(undefined)).toBe('image');
  });

  it('returns "image" for items with unknown type', () => {
    expect(mediaVolumeMode({ type: 'audio', src: 'x.wav' })).toBe('image');
  });
});

describe('formatLbCounter', () => {
  it('formats first item', () => {
    expect(formatLbCounter(0, 20)).toBe('1 / 20');
  });

  it('formats last item', () => {
    expect(formatLbCounter(19, 20)).toBe('20 / 20');
  });

  it('formats a middle item', () => {
    expect(formatLbCounter(4, 10)).toBe('5 / 10');
  });
});
