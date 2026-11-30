'use strict';

const SEMVER_RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;

/**
 * Parse a semantic version string into its numeric components.
 *
 * @param {string} input
 * @returns {{ major: number, minor: number, patch: number, prerelease: string|null, build: string|null }}
 */
function parseSemver(input) {
  const match = SEMVER_RE.exec(String(input).trim());
  if (!match) {
    throw new TypeError(`Invalid semver string: ${String(input)}`);
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? null,
    build: match[5] ?? null,
  };
}

/**
 * Compare two semantic version strings (-1, 0, or 1).
 *
 * @param {string} a
 * @param {string} b
 * @returns {-1|0|1}
 */
function compareSemver(a, b) {
  const va = parseSemver(a);
  const vb = parseSemver(b);

  for (const key of ['major', 'minor', 'patch']) {
    if (va[key] !== vb[key]) {
      return va[key] < vb[key] ? -1 : 1;
    }
  }

  if (va.prerelease === vb.prerelease) {
    return 0;
  }
  if (va.prerelease === null) {
    return 1;
  }
  if (vb.prerelease === null) {
    return -1;
  }
  return va.prerelease < vb.prerelease ? -1 : 1;
}

/**
 * Check whether `version` is greater than or equal to `minVersion`.
 *
 * @param {string} version
 * @param {string} minVersion
 * @returns {boolean}
 */
function satisfiesMin(version, minVersion) {
  return compareSemver(version, minVersion) >= 0;
}

module.exports = {
  parseSemver,
  compareSemver,
  satisfiesMin,
};
