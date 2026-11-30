'use strict';

/**
 * Register a one-time graceful shutdown handler for SIGINT and SIGTERM.
 *
 * @param {(signal: string) => void|Promise<void>} handler
 * @param {{ signals?: string[] }} [options]
 * @returns {() => void} Unregister function.
 */
function onShutdown(handler, options = {}) {
  const signals = options.signals || ['SIGINT', 'SIGTERM'];
  let invoked = false;

  const listener = async (signal) => {
    if (invoked) {
      return;
    }
    invoked = true;
    await handler(signal);
  };

  for (const sig of signals) {
    process.on(sig, listener);
  }

  return function unregister() {
    for (const sig of signals) {
      process.off(sig, listener);
    }
  };
}

module.exports = {
  onShutdown,
};
