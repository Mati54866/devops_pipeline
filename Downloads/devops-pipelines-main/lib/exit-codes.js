'use strict';

/**
 * Standardized process exit codes for CLI and pipeline scripts.
 */
const EXIT_CODES = Object.freeze({
  SUCCESS: 0,
  RUNTIME_ERROR: 1,
  USAGE_ERROR: 2,
  DEPENDENCY_UNAVAILABLE: 3,
  TIMEOUT: 4,
});

module.exports = {
  EXIT_CODES,
};
