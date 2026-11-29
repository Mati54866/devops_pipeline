/**
 * Async retry with exponential backoff.
 *
 * Wraps any async operation so transient failures (e.g. flaky network,
 * API rate-limits) are retried automatically before surfacing the error.
 */

'use strict';

/**
 * @typedef {object} RetryOptions
 * @property {number}  [retries=3]       Maximum number of retry attempts.
 * @property {number}  [baseDelay=200]   Initial delay in milliseconds.
 * @property {number}  [maxDelay=5000]   Cap on computed delay.
 * @property {number}  [factor=2]        Multiplier applied to the delay after each attempt.
 * @property {boolean} [jitter=true]     Add random jitter to prevent thundering-herd.
 * @property {(error: Error, attempt: number) => boolean} [shouldRetry]
 *   Predicate; return false to abort retries early (e.g. on 4xx errors).
 */

const DEFAULT_OPTIONS = Object.freeze({
  retries: 3,
  baseDelay: 200,
  maxDelay: 5000,
  factor: 2,
  jitter: true,
  shouldRetry: () => true,
});

/**
 * Execute `fn` and retry on failure with exponential backoff.
 *
 * @template T
 * @param {() => Promise<T>} fn         The async operation to attempt.
 * @param {RetryOptions}     [options]  Retry configuration.
 * @returns {Promise<T>}
 *
 * @example
 * const data = await retry(() => fetch('https://api.example.com/health'), {
 *   retries: 5,
 *   baseDelay: 500,
 * });
 */
async function retry(fn, options = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError;

  for (let attempt = 0; attempt <= opts.retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      const isLastAttempt = attempt >= opts.retries;
      if (isLastAttempt || !opts.shouldRetry(error, attempt)) {
        break;
      }

      const exponentialDelay = opts.baseDelay * Math.pow(opts.factor, attempt);
      const cappedDelay = Math.min(exponentialDelay, opts.maxDelay);
      const delay = opts.jitter
        ? cappedDelay * (0.5 + Math.random() * 0.5)
        : cappedDelay;

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

module.exports = { retry };
