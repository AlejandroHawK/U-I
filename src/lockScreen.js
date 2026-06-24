/**
 * Lock screen logic – validates the user password input.
 */

const CORRECT_PASSWORD = '12092025';

/**
 * Returns true when the input matches the expected password.
 */
function validatePassword(input) {
  return input === CORRECT_PASSWORD;
}

/**
 * Orchestrates the unlock attempt.
 * Returns { success: boolean } and invokes callbacks based on result.
 */
function tryUnlock(input, { onSuccess, onFailure } = {}) {
  if (validatePassword(input)) {
    if (onSuccess) onSuccess();
    return { success: true };
  }
  if (onFailure) onFailure();
  return { success: false };
}

module.exports = { CORRECT_PASSWORD, validatePassword, tryUnlock };
