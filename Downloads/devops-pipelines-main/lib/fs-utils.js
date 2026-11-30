'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

/**
 * Ensure a directory exists, creating parent directories as needed.
 *
 * @param {string} dirPath
 * @returns {Promise<void>}
 */
async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

/**
 * Check whether a filesystem path is accessible.
 *
 * @param {string} targetPath
 * @returns {Promise<boolean>}
 */
async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read and parse a JSON file.
 *
 * @param {string} filePath
 * @returns {Promise<unknown>}
 */
async function readJson(filePath) {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw);
}

/**
 * Atomically write JSON to a file using a temporary sibling file and rename.
 *
 * @param {string} filePath
 * @param {unknown} data
 * @param {{ spaces?: number }} [options]
 * @returns {Promise<void>}
 */
async function writeJsonAtomic(filePath, data, options = {}) {
  const spaces = options.spaces ?? 2;
  const dir = path.dirname(filePath);
  await ensureDir(dir);

  const tmpPath = path.join(dir, `.${path.basename(filePath)}.${crypto.randomUUID()}.tmp`);
  const payload = `${JSON.stringify(data, null, spaces)}\n`;

  try {
    await fs.writeFile(tmpPath, payload, 'utf8');
    await fs.rename(tmpPath, filePath);
  } catch (err) {
    await fs.rm(tmpPath, { force: true }).catch(() => {});
    throw err;
  }
}

module.exports = {
  ensureDir,
  fileExists,
  readJson,
  writeJsonAtomic,
};
