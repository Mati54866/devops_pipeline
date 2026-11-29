/**
 * File checksum / hash utility for artifact verification.
 *
 * Computes cryptographic hashes of files so pipeline steps can verify
 * that build artifacts, config bundles, or downloaded dependencies
 * haven't been tampered with in transit.
 */

'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');

/**
 * Compute the hex-encoded hash of a file.
 *
 * @param {string} filePath     Absolute or relative path to the file.
 * @param {string} [algorithm]  Any algorithm supported by OpenSSL (default: sha256).
 * @returns {Promise<string>}   Hex-encoded digest.
 *
 * @example
 * const hash = await hashFile('artifact.tar.gz');
 * // => 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
 */
function hashFile(filePath, algorithm = 'sha256') {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash(algorithm);
    const stream = fs.createReadStream(filePath);

    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', (error) => reject(
      new Error(`Unable to hash "${filePath}": ${error.message}`)
    ));
  });
}

/**
 * Compute the hex-encoded hash of a string or Buffer.
 *
 * @param {string | Buffer} data
 * @param {string} [algorithm]
 * @returns {string}
 */
function hashData(data, algorithm = 'sha256') {
  return crypto.createHash(algorithm).update(data).digest('hex');
}

/**
 * Verify that a file matches an expected hash.
 *
 * @param {string} filePath
 * @param {string} expectedHash   Hex-encoded digest to compare against.
 * @param {string} [algorithm]
 * @returns {Promise<boolean>}
 */
async function verifyFile(filePath, expectedHash, algorithm = 'sha256') {
  const actual = await hashFile(filePath, algorithm);
  return actual === expectedHash.toLowerCase();
}

module.exports = { hashFile, hashData, verifyFile };
