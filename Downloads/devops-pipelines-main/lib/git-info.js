'use strict';

const { runCommand } = require('./exec');

/**
 * Collect basic Git metadata (branch, short commit SHA, dirty flag) for a directory.
 *
 * @param {string} [cwd=process.cwd()]
 * @returns {Promise<{ branch: string|null, sha: string|null, dirty: boolean }>}
 */
async function getGitInfo(cwd = process.cwd()) {
  const [branchRes, shaRes, statusRes] = await Promise.all([
    runCommand('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd }),
    runCommand('git', ['rev-parse', '--short', 'HEAD'], { cwd }),
    runCommand('git', ['status', '--porcelain'], { cwd }),
  ]);

  return {
    branch: branchRes.code === 0 ? branchRes.stdout.trim() : null,
    sha: shaRes.code === 0 ? shaRes.stdout.trim() : null,
    dirty: statusRes.code === 0 ? statusRes.stdout.trim().length > 0 : false,
  };
}

module.exports = {
  getGitInfo,
};
