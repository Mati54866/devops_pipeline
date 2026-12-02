'use strict';

/**
 * Perform a single HTTP/HTTPS health check against a URL.
 *
 * @param {string} url
 * @param {{ timeoutMs?: number, expectedStatus?: number }} [options]
 * @returns {Promise<{ ok: boolean, status: number|null, error?: string }>}
 */
async function checkEndpoint(url, options = {}) {
  const timeoutMs = options.timeoutMs ?? 5000;
  const expectedStatus = options.expectedStatus ?? 200;

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(timeoutMs),
    });
    return {
      ok: response.status === expectedStatus,
      status: response.status,
    };
  } catch (err) {
    return {
      ok: false,
      status: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Poll an endpoint until it succeeds or `maxAttempts` is exhausted.
 *
 * @param {string} url
 * @param {{ maxAttempts?: number, intervalMs?: number, timeoutMs?: number, expectedStatus?: number }} [options]
 * @returns {Promise<{ ok: boolean, attempts: number, lastStatus: number|null }>}
 */
async function waitForEndpoint(url, options = {}) {
  const maxAttempts = options.maxAttempts ?? 10;
  const intervalMs = options.intervalMs ?? 1000;
  let lastStatus = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await checkEndpoint(url, options);
    lastStatus = result.status;
    if (result.ok) {
      return { ok: true, attempts: attempt, lastStatus };
    }
    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  return { ok: false, attempts: maxAttempts, lastStatus };
}

module.exports = {
  checkEndpoint,
  waitForEndpoint,
};
