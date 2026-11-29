/**
 * Simple string template interpolation.
 *
 * Replaces `{{key}}` placeholders in a template with the corresponding
 * values from a context object.  Unknown keys are left untouched so the
 * caller can detect missing variables.
 */

'use strict';

const PLACEHOLDER_RE = /\{\{(\w+)\}\}/g;

/**
 * Interpolate `{{key}}` placeholders in `template` using `context`.
 *
 * @param {string} template  The template string with `{{key}}` placeholders.
 * @param {Record<string, string | number>} context  Key-value pairs to substitute.
 * @param {object} [options]
 * @param {boolean} [options.strict=false]  When true, throw on missing keys instead of leaving them.
 * @returns {string}
 *
 * @example
 * interpolate('Hello {{name}}!', { name: 'DevOps' });
 * // => 'Hello DevOps!'
 */
function interpolate(template, context = {}, options = {}) {
  return template.replace(PLACEHOLDER_RE, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(context, key)) {
      return String(context[key]);
    }
    if (options.strict) {
      throw new Error(`Missing template variable: ${key}`);
    }
    return match;
  });
}

/**
 * Extract all unique placeholder keys from a template string.
 *
 * @param {string} template
 * @returns {string[]}
 */
function extractKeys(template) {
  const keys = new Set();
  let match;
  const re = new RegExp(PLACEHOLDER_RE.source, 'g');
  while ((match = re.exec(template)) !== null) {
    keys.add(match[1]);
  }
  return [...keys];
}

module.exports = { interpolate, extractKeys };
