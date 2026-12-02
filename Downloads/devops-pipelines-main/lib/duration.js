'use strict';

const UNIT_MULTIPLIERS = Object.freeze({
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
});

/**
 * Parse a duration string (e.g. `500ms`, `10s`, `2m`, `1h`) into milliseconds.
 *
 * @param {string|number} input
 * @returns {number}
 */
function parseDuration(input) {
  if (typeof input === 'number' && Number.isFinite(input) && input >= 0) {
    return input;
  }

  const match = /^(\d+(?:\.\d+)?)\s*(ms|s|m|h)$/i.exec(String(input).trim());
  if (!match) {
    throw new TypeError(`Invalid duration: ${String(input)}`);
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  return Math.round(amount * UNIT_MULTIPLIERS[unit]);
}

/**
 * Format milliseconds into a concise human-readable duration string.
 *
 * @param {number} ms
 * @returns {string}
 */
function formatMs(ms) {
  if (!Number.isFinite(ms) || ms < 0) {
    throw new RangeError('Duration must be a non-negative finite number');
  }
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  if (ms < 3_600_000) return `${(ms / 60_000).toFixed(1)}m`;
  return `${(ms / 3_600_000).toFixed(2)}h`;
}

module.exports = {
  parseDuration,
  formatMs,
};
