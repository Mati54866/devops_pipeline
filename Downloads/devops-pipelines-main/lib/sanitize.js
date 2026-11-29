'use strict';

const ANSI_ESCAPE_RE = /\x1B\[[0-?]*[ -/]*[@-~]/g;
const CONTROL_CHAR_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

/**
 * Remove ANSI escape sequences from a string.
 *
 * @param {string} input
 * @returns {string}
 */
function stripAnsi(input) {
  return String(input).replace(ANSI_ESCAPE_RE, '');
}

/**
 * Remove non-printable ASCII control characters (preserving tabs and newlines).
 *
 * @param {string} input
 * @returns {string}
 */
function stripControlChars(input) {
  return String(input).replace(CONTROL_CHAR_RE, '');
}

/**
 * Truncate a string to at most `maxLength` characters, appending an ellipsis if shortened.
 *
 * @param {string} input
 * @param {number} maxLength
 * @param {string} [suffix='...']
 * @returns {string}
 */
function truncate(input, maxLength, suffix = '...') {
  const value = String(input);
  if (!Number.isInteger(maxLength) || maxLength < 0) {
    throw new RangeError('maxLength must be a non-negative integer');
  }
  if (value.length <= maxLength) {
    return value;
  }
  if (maxLength <= suffix.length) {
    return suffix.slice(0, maxLength);
  }
  return value.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Sanitize text for safe terminal or log output.
 *
 * @param {string} input
 * @param {{ maxLength?: number, trim?: boolean }} [options]
 * @returns {string}
 */
function sanitize(input, options = {}) {
  let result = stripControlChars(stripAnsi(input));
  if (options.trim) {
    result = result.trim();
  }
  if (options.maxLength !== undefined) {
    result = truncate(result, options.maxLength);
  }
  return result;
}

module.exports = {
  sanitize,
  stripAnsi,
  stripControlChars,
  truncate,
};
