'use strict';

/**
 * Parse CLI argv into flags, key-value options, and positional arguments.
 *
 * @param {string[]} [argv=process.argv.slice(2)]
 * @returns {{ flags: Record<string, string|boolean>, positional: string[] }}
 */
function parseArgs(argv = process.argv.slice(2)) {
  const flags = Object.create(null);
  const positional = [];
  let stopParsing = false;

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];

    if (stopParsing) {
      positional.push(token);
      continue;
    }

    if (token === '--') {
      stopParsing = true;
      continue;
    }

    if (token.startsWith('--')) {
      const body = token.slice(2);
      const eqIdx = body.indexOf('=');
      if (eqIdx !== -1) {
        const key = body.slice(0, eqIdx);
        flags[key] = body.slice(eqIdx + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
        flags[body] = argv[i + 1];
        i += 1;
      } else {
        flags[body] = true;
      }
      continue;
    }

    if (token.startsWith('-') && token.length > 1) {
      const shorts = token.slice(1);
      for (const ch of shorts) {
        flags[ch] = true;
      }
      continue;
    }

    positional.push(token);
  }

  return { flags, positional };
}

module.exports = {
  parseArgs,
};
