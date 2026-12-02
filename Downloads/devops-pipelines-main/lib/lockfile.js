'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

/**
 * Acquire an exclusive lockfile, throwing if it already exists.
 *
 * @param {string} lockPath
 * @returns {Promise<() => Promise<void>>} Release function.
 */
async function acquireLock(lockPath) {
  await fs.mkdir(path.dirname(lockPath), { recursive: true });
  const handle = await fs.open(lockPath, 'wx');
  try {
    await handle.writeFile(`${process.pid}\n`, 'utf8');
  } finally {
    await handle.close();
  }

  let released = false;
  return async function releaseLock() {
    if (released) {
      return;
    }
    released = true;
    await fs.rm(lockPath, { force: true });
  };
}

/**
 * Run an async callback while holding a filesystem lockfile.
 *
 * @template T
 * @param {string} lockPath
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
async function withLock(lockPath, fn) {
  const release = await acquireLock(lockPath);
  try {
    return await fn();
  } finally {
    await release();
  }
}

module.exports = {
  acquireLock,
  withLock,
};
