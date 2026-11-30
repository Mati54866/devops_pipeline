'use strict';

const DEFAULT_SENSITIVE_KEY_RE = /(token|secret|password|passwd|api[-_]?key|auth|credential)/i;
const URL_CREDENTIAL_RE = /([a-zA-Z][a-zA-Z\d+.-]*:\/\/)([^:\s/@]+):([^@\s/]+)@/g;

/**
 * Mask a secret string while optionally preserving a short prefix/suffix.
 *
 * @param {string} value
 * @param {{ visibleChars?: number }} [options]
 * @returns {string}
 */
function maskValue(value, options = {}) {
  const str = String(value);
  const visible = options.visibleChars ?? 0;
  if (str.length === 0) {
    return '';
  }
  if (visible <= 0 || str.length <= visible * 2) {
    return '[REDACTED]';
  }
  return `${str.slice(0, visible)}***${str.slice(-visible)}`;
}

/**
 * Redact sensitive values in strings or shallow/nested plain objects.
 *
 * @param {unknown} input
 * @param {{ keyPattern?: RegExp }} [options]
 * @returns {unknown}
 */
function redactSecrets(input, options = {}) {
  const keyPattern = options.keyPattern || DEFAULT_SENSITIVE_KEY_RE;

  if (typeof input === 'string') {
    return input.replace(URL_CREDENTIAL_RE, '$1[REDACTED]:[REDACTED]@');
  }

  if (Array.isArray(input)) {
    return input.map((item) => redactSecrets(item, options));
  }

  if (input && typeof input === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(input)) {
      if (keyPattern.test(key)) {
        out[key] = '[REDACTED]';
      } else {
        out[key] = redactSecrets(val, options);
      }
    }
    return out;
  }

  return input;
}

module.exports = {
  maskValue,
  redactSecrets,
};
