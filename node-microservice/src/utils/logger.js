const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../../logs');

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const getTimestamp = () => new Date().toISOString();

const logToFile = (level, message, data = {}) => {
  const logFile = path.join(logsDir, `${level.toLowerCase()}.log`);
  const logEntry = JSON.stringify({
    timestamp: getTimestamp(),
    level,
    message,
    ...data,
  });

  fs.appendFileSync(logFile, logEntry + '\n');
};

const logger = {
  info: (message, data) => {
    console.log(`[INFO] ${getTimestamp()} - ${message}`);
    logToFile('INFO', message, data);
  },

  warn: (message, data) => {
    console.warn(`[WARN] ${getTimestamp()} - ${message}`);
    logToFile('WARN', message, data);
  },

  error: (message, error, data) => {
    console.error(`[ERROR] ${getTimestamp()} - ${message}`);
    logToFile('ERROR', message, { error: error?.message, stack: error?.stack, ...data });
  },

  debug: (message, data) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEBUG] ${getTimestamp()} - ${message}`);
      logToFile('DEBUG', message, data);
    }
  },
};

module.exports = logger;
