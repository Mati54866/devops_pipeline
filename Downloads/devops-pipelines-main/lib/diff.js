'use strict';

/**
 * Compute key-level differences between two plain objects.
 *
 * @param {Record<string, unknown>} before
 * @param {Record<string, unknown>} after
 * @returns {{ added: Record<string, unknown>, removed: Record<string, unknown>, changed: Record<string, { before: unknown, after: unknown }> }}
 */
function diffObjects(before = {}, after = {}) {
  const added = {};
  const removed = {};
  const changed = {};

  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    const inBefore = Object.hasOwn(before, key);
    const inAfter = Object.hasOwn(after, key);

    if (!inBefore && inAfter) {
      added[key] = after[key];
    } else if (inBefore && !inAfter) {
      removed[key] = before[key];
    } else if (!Object.is(before[key], after[key])) {
      changed[key] = { before: before[key], after: after[key] };
    }
  }

  return { added, removed, changed };
}

/**
 * Format an object diff into human-readable +/-/~ lines.
 *
 * @param {ReturnType<typeof diffObjects>} diff
 * @returns {string}
 */
function formatDiff(diff) {
  const lines = [];
  for (const [key, val] of Object.entries(diff.added)) {
    lines.push(`+ ${key}: ${JSON.stringify(val)}`);
  }
  for (const [key, val] of Object.entries(diff.removed)) {
    lines.push(`- ${key}: ${JSON.stringify(val)}`);
  }
  for (const [key, pair] of Object.entries(diff.changed)) {
    lines.push(`~ ${key}: ${JSON.stringify(pair.before)} -> ${JSON.stringify(pair.after)}`);
  }
  return lines.join('\n');
}

module.exports = {
  diffObjects,
  formatDiff,
};
