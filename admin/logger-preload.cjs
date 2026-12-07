const pino = require('pino');
const util = require('node:util');

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
});

const stripAnsi = (str) => str.replace(/\x1B\[[0-9;]*[mK]/g, '').trim();

const forward =
  (level) =>
  (...args) => {
    const message = stripAnsi(util.format(...args));
    if (!message) return; // Drops blank newlines around the banner
    logger[level](message);
  };

console.log = forward('info');
console.info = forward('info');
console.warn = forward('warn');
console.error = forward('error');
console.debug = forward('debug');
