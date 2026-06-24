const {
  normalizeOffset,
  computeCardTransform,
  navigate,
  formatCounter,
} = require('../src/carousel');

describe('normalizeOffset', () => {
  const N = 20;

  it('returns 0 for the current index', () => {
    expect(normalizeOffset(5, 5, N)).toBe(0);
  });

  it('returns positive offset for items ahead', () => {
    expect(normalizeOffset(7, 5, N)).toBe(2);
  });

  it('returns negative offset for items behind', () => {
    expect(normalizeOffset(3, 5, N)).toBe(-2);
  });

  it('wraps around forward (e.g. item 19 when current is 1)', () => {
    expect(normalizeOffset(19, 1, N)).toBe(-2);
  });

  it('wraps around backward (e.g. item 1 when current is 19)', () => {
    expect(normalizeOffset(1, 19, N)).toBe(2);
  });

  it('handles edge case where offset equals N/2', () => {
    const result = normalizeOffset(10, 0, N);
    expect(Math.abs(result)).toBeLessThanOrEqual(N / 2);
  });

  it('works correctly with small N', () => {
    expect(normalizeOffset(0, 2, 3)).toBe(1);
    expect(normalizeOffset(2, 0, 3)).toBe(-1);
  });

  it('handles N = 1', () => {
    expect(normalizeOffset(0, 0, 1)).toBe(0);
  });
});

describe('computeCardTransform', () => {
  const cardWidth = 300;

  it('center card (offset 0) has full scale and opacity', () => {
    const { tx, sc, ry, op, br } = computeCardTransform(0, cardWidth);
    expect(tx).toBe(0);
    expect(sc).toBe(1);
    expect(ry).toBe(0);
    expect(op).toBe(1);
    expect(br).toBe(1);
  });

  it('offset +1 card is shifted right with reduced scale', () => {
    const { tx, sc, ry, op, br } = computeCardTransform(1, cardWidth);
    expect(tx).toBeCloseTo(300 * 0.91);
    expect(sc).toBe(0.76);
    expect(ry).toBe(-30);
    expect(op).toBe(0.72);
    expect(br).toBe(0.72);
  });

  it('offset -1 card is shifted left (mirrored)', () => {
    const { tx, sc, ry, op, br } = computeCardTransform(-1, cardWidth);
    expect(tx).toBeCloseTo(-300 * 0.91);
    expect(sc).toBe(0.76);
    expect(ry).toBe(30);
    expect(op).toBe(0.72);
    expect(br).toBe(0.72);
  });

  it('offset 2 uses correct transform tier', () => {
    const { tx, sc, op } = computeCardTransform(2, cardWidth);
    expect(tx).toBeCloseTo(300 * 1.6);
    expect(sc).toBe(0.58);
    expect(op).toBe(0.45);
  });

  it('offset 3 uses correct transform tier', () => {
    const { tx, sc, op } = computeCardTransform(3, cardWidth);
    expect(tx).toBeCloseTo(300 * 2.18);
    expect(sc).toBe(0.44);
    expect(op).toBe(0.18);
  });

  it('offset > 3 uses the fallback tier (invisible)', () => {
    const { tx, sc, op } = computeCardTransform(5, cardWidth);
    expect(tx).toBeCloseTo(300 * 2.75);
    expect(sc).toBe(0.32);
    expect(op).toBe(0);
  });

  it('negative offsets mirror the positive transform', () => {
    const pos = computeCardTransform(2, cardWidth);
    const neg = computeCardTransform(-2, cardWidth);
    expect(neg.tx).toBeCloseTo(-pos.tx);
    expect(neg.sc).toBe(pos.sc);
    expect(neg.ry).toBe(-pos.ry);
    expect(neg.op).toBe(pos.op);
  });
});

describe('navigate', () => {
  it('moves forward by 1', () => {
    expect(navigate(3, 1, 10)).toBe(4);
  });

  it('moves backward by 1', () => {
    expect(navigate(3, -1, 10)).toBe(2);
  });

  it('wraps forward from last to first', () => {
    expect(navigate(9, 1, 10)).toBe(0);
  });

  it('wraps backward from first to last', () => {
    expect(navigate(0, -1, 10)).toBe(9);
  });

  it('handles multi-step navigation', () => {
    expect(navigate(8, 3, 10)).toBe(1);
  });

  it('stays in place when dir is 0', () => {
    expect(navigate(5, 0, 10)).toBe(5);
  });
});

describe('formatCounter', () => {
  it('formats 0-indexed to 1-indexed display', () => {
    expect(formatCounter(0, 20)).toBe('1 / 20');
  });

  it('formats last item correctly', () => {
    expect(formatCounter(19, 20)).toBe('20 / 20');
  });

  it('formats a middle item', () => {
    expect(formatCounter(9, 20)).toBe('10 / 20');
  });
});
