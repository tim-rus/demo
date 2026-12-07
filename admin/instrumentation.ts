export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { logger } = await import('./lib/logger');
    const util = await import('node:util');

    // Strip ANSI color codes Next.js injects into its startup banner
    const stripAnsi = (str: string) =>
      str.replace(/\x1B\[[0-9;]*[mK]/g, '').trim();

    const forward =
      (level: 'info' | 'warn' | 'error' | 'debug') =>
      (...args: unknown[]) => {
        const message = stripAnsi(util.format(...args));
        if (!message) return; // Skip blank newlines Next.js prints around its banner
        logger[level](message);
      };

    console.log = forward('info');
    console.info = forward('info');
    console.warn = forward('warn');
    console.error = forward('error');
    console.debug = forward('debug');
  }
}
