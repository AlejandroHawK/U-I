const {
  CORRECT_PASSWORD,
  validatePassword,
  tryUnlock,
} = require('../src/lockScreen');

describe('validatePassword', () => {
  it('returns true for the correct password', () => {
    expect(validatePassword('12092025')).toBe(true);
  });

  it('returns false for an incorrect password', () => {
    expect(validatePassword('wrong')).toBe(false);
  });

  it('returns false for an empty string', () => {
    expect(validatePassword('')).toBe(false);
  });

  it('returns false for a close-but-wrong password', () => {
    expect(validatePassword('12092024')).toBe(false);
  });

  it('is case-sensitive (if digits, just verify type strictness)', () => {
    expect(validatePassword(12092025)).toBe(false);
  });

  it('does not accept leading/trailing spaces', () => {
    expect(validatePassword(' 12092025')).toBe(false);
    expect(validatePassword('12092025 ')).toBe(false);
  });
});

describe('tryUnlock', () => {
  it('returns success: true for correct password', () => {
    const result = tryUnlock(CORRECT_PASSWORD);
    expect(result.success).toBe(true);
  });

  it('returns success: false for incorrect password', () => {
    const result = tryUnlock('bad');
    expect(result.success).toBe(false);
  });

  it('calls onSuccess callback when password is correct', () => {
    const onSuccess = jest.fn();
    tryUnlock(CORRECT_PASSWORD, { onSuccess });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('does not call onFailure when password is correct', () => {
    const onFailure = jest.fn();
    tryUnlock(CORRECT_PASSWORD, { onFailure });
    expect(onFailure).not.toHaveBeenCalled();
  });

  it('calls onFailure callback when password is incorrect', () => {
    const onFailure = jest.fn();
    tryUnlock('wrong', { onFailure });
    expect(onFailure).toHaveBeenCalledTimes(1);
  });

  it('does not call onSuccess when password is incorrect', () => {
    const onSuccess = jest.fn();
    tryUnlock('wrong', { onSuccess });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('works without callbacks', () => {
    expect(() => tryUnlock(CORRECT_PASSWORD)).not.toThrow();
    expect(() => tryUnlock('wrong')).not.toThrow();
  });
});
