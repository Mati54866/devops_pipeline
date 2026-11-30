'use strict';

/**
 * Create a simple async concurrency limiter.
 *
 * @param {number} concurrency Maximum number of simultaneous tasks.
 * @returns {<T>(fn: () => Promise<T>) => Promise<T>}
 */
function createLimiter(concurrency) {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('concurrency must be a positive integer');
  }

  let active = 0;
  const queue = [];

  function next() {
    if (active >= concurrency || queue.length === 0) {
      return;
    }
    active += 1;
    const { fn, resolve, reject } = queue.shift();
    Promise.resolve()
      .then(fn)
      .then(resolve, reject)
      .finally(() => {
        active -= 1;
        next();
      });
  }

  return function run(fn) {
    return new Promise((resolve, reject) => {
      queue.push({ fn, resolve, reject });
      next();
    });
  };
}

module.exports = {
  createLimiter,
};
