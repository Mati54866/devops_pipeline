'use strict';

const TRUTHY_VALUES = new Set(['1', 'true', 'yes', 'on']);
const FALSY_VALUES = new Set(['0', 'false', 'no', 'off']);

/**
 * Read a required environment variable, throwing if missing or empty.
 *
 * @param {string} name
 * @param {Record<string, string|undefined>} [env=process.env]
 * @returns {string}
 */
function requireEnv(name, env = process.env) {
  const value = env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/**
 * Read an optional environment variable with a fallback default.
 *
 * @param {string} name
 * @param {string} [defaultValue='']
 * @param {Record<string, string|undefined>} [env=process.env]
 * @returns {string}
 */
function optionalEnv(name, defaultValue = '', env = process.env) {
  const value = env[name];
  return value === undefined || value === '' ? defaultValue : value;
}

/**
 * Parse a boolean environment variable.
 *
 * @param {string} name
 * @param {boolean} [defaultValue=false]
 * @param {Record<string, string|undefined>} [env=process.env]
 * @returns {boolean}
 */
function boolEnv(name, defaultValue = false, env = process.env) {
  const raw = env[name];
  if (raw === undefined || raw.trim() === '') {
    return defaultValue;
  }
  const normalized = raw.trim().toLowerCase();
  if (TRUTHY_VALUES.has(normalized)) {
    return true;
  }
  if (FALSY_VALUES.has(normalized)) {
    return false;
  }
  throw new Error(`Invalid boolean value for ${name}: ${raw}`);
}

/**
 * Parse an integer environment variable.
 *
 * @param {string} name
 * @param {number} [defaultValue]
 * @param {Record<string, string|undefined>} [env=process.env]
 * @returns {number}
 */
function intEnv(name, defaultValue, env = process.env) {
  const raw = env[name];
  if (raw === undefined || raw.trim() === '') {
    if (defaultValue === undefined) {
      throw new Error(`Missing required integer environment variable: ${name}`);
    }
    return defaultValue;
  }
  if (!/^-?\d+$/.test(raw.trim())) {
    throw new Error(`Invalid integer value for ${name}: ${raw}`);
  }
  return Number.parseInt(raw.trim(), 10);
}

module.exports = {
  requireEnv,
  optionalEnv,
  boolEnv,
  intEnv,
};
