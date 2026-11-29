'use strict';

/**
 * Numeric log severity levels.
 */
const LEVELS = Object.freeze({
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
});

const LEVEL_NAMES = Object.freeze({
  0: 'debug',
  1: 'info',
  2: 'warn',
  3: 'error',
});

/**
 * Resolve a level name or number into a numeric severity level.
 *
 * @param {string|number} level
 * @returns {number}
 */
function resolveLevel(level) {
  if (typeof level === 'number' && level in LEVEL_NAMES) {
    return level;
  }
  if (typeof level === 'string') {
    const key = level.trim().toUpperCase();
    if (key in LEVELS) {
      return LEVELS[key];
    }
  }
  throw new RangeError(`Unsupported log level: ${String(level)}`);
}

/**
 * Create a structured JSON-lines logger.
 *
 * @param {{ level?: string|number, stream?: NodeJS.WritableStream, name?: string }} [options]
 */
function createLogger(options = {}) {
  const minLevel = options.level !== undefined ? resolveLevel(options.level) : LEVELS.INFO;
  const stream = options.stream || process.stderr;
  const baseFields = options.name ? { logger: options.name } : {};

  function write(level, message, meta) {
    if (level < minLevel) {
      return false;
    }
    const entry = {
      timestamp: new Date().toISOString(),
      level: LEVEL_NAMES[level],
      ...baseFields,
      message: String(message),
    };
    if (meta && typeof meta === 'object') {
      Object.assign(entry, meta);
    }
    stream.write(`${JSON.stringify(entry)}\n`);
    return true;
  }

  return {
    debug: (message, meta) => write(LEVELS.DEBUG, message, meta),
    info: (message, meta) => write(LEVELS.INFO, message, meta),
    warn: (message, meta) => write(LEVELS.WARN, message, meta),
    error: (message, meta) => write(LEVELS.ERROR, message, meta),
  };
}

module.exports = {
  LEVELS,
  createLogger,
};
