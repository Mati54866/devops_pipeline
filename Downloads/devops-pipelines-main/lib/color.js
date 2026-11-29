/**
 * Terminal ANSI colour helpers for CLI output.
 *
 * Respects the NO_COLOR (https://no-color.org) and FORCE_COLOR conventions
 * so pipeline runs with redirected stdout or CI environments that strip
 * escape sequences work correctly out of the box.
 */

'use strict';

/**
 * Detect whether the current environment supports colour output.
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {boolean}
 */
function supportsColor(env = process.env) {
  if (env.NO_COLOR !== undefined) return false;
  if (env.FORCE_COLOR !== undefined) return true;
  if (env.CI) return false;
  if (typeof process.stdout === 'object' && process.stdout.isTTY) return true;
  return false;
}

// ANSI SGR escape codes
const codes = {
  reset:   [0, 0],
  bold:    [1, 22],
  dim:     [2, 22],
  red:     [31, 39],
  green:   [32, 39],
  yellow:  [33, 39],
  blue:    [34, 39],
  magenta: [35, 39],
  cyan:    [36, 39],
  white:   [37, 39],
  gray:    [90, 39],
};

/**
 * Create a colour function set bound to a colour-support decision.
 *
 * When colour is disabled every function returns the input unchanged.
 *
 * @param {boolean} [enabled]
 * @returns {Record<string, (text: string) => string>}
 *
 * @example
 * const c = createColors();
 * console.log(c.green('✓ passed'), c.red('✗ failed'));
 */
function createColors(enabled) {
  const use = enabled ?? supportsColor();

  const colors = {};
  for (const [name, [open, close]] of Object.entries(codes)) {
    colors[name] = use
      ? (text) => `\x1b[${open}m${text}\x1b[${close}m`
      : (text) => text;
  }
  return colors;
}

module.exports = { supportsColor, createColors };
