'use strict';

/**
 * Format elapsed milliseconds into a human-readable duration string.
 *
 * @param {number} elapsedMs
 * @returns {string}
 */
function formatDuration(elapsedMs) {
  if (elapsedMs < 1000) {
    return `${elapsedMs.toFixed(2)}ms`;
  }
  return `${(elapsedMs / 1000).toFixed(3)}s`;
}

/**
 * Start a high-resolution monotonic timer.
 *
 * @param {string} [label='step']
 * @returns {{ stop: () => { label: string, elapsedNs: bigint, elapsedMs: number, display: string } }}
 */
function startTimer(label = 'step') {
  const startedAt = process.hrtime.bigint();
  return {
    stop() {
      const elapsedNs = process.hrtime.bigint() - startedAt;
      const elapsedMs = Number(elapsedNs) / 1e6;
      return {
        label,
        elapsedNs,
        elapsedMs,
        display: formatDuration(elapsedMs),
      };
    },
  };
}

module.exports = {
  startTimer,
};
