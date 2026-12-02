'use strict';

/**
 * Convert a basic glob pattern (`*`, `**`, `?`) into a RegExp.
 *
 * @param {string} pattern
 * @returns {RegExp}
 */
function globToRegExp(pattern) {
  const normalized = String(pattern).replace(/\\/g, '/');
  let regex = '^';

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (ch === '*') {
      if (normalized[i + 1] === '*') {
        regex += '.*';
        i += 1;
        if (normalized[i + 1] === '/') {
          regex += '/?';
          i += 1;
        }
      } else {
        regex += '[^/]*';
      }
    } else if (ch === '?') {
      regex += '[^/]';
    } else if ('\\^$.|+()[]{}'.includes(ch)) {
      regex += `\\${ch}`;
    } else {
      regex += ch;
    }
  }

  regex += '$';
  return new RegExp(regex);
}

/**
 * Test whether a path matches a glob pattern.
 *
 * @param {string} pattern
 * @param {string} targetPath
 * @returns {boolean}
 */
function matchGlob(pattern, targetPath) {
  const normalizedPath = String(targetPath).replace(/\\/g, '/');
  return globToRegExp(pattern).test(normalizedPath);
}

/**
 * Filter an array of paths using a glob pattern.
 *
 * @param {string[]} paths
 * @param {string} pattern
 * @returns {string[]}
 */
function filterGlob(paths, pattern) {
  const re = globToRegExp(pattern);
  return paths.filter((p) => re.test(String(p).replace(/\\/g, '/')));
}

module.exports = {
  globToRegExp,
  matchGlob,
  filterGlob,
};
