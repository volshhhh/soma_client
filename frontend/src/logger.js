// Logger utility for frontend
const LOG_LEVELS = {
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  DEBUG: 'DEBUG'
};

const styles = {
  INFO: 'color: #1DB954; font-weight: bold;',
  WARN: 'color: #ffc107; font-weight: bold;',
  ERROR: 'color: #ff6b6b; font-weight: bold;',
  DEBUG: 'color: #a78601; font-weight: bold;'
};

class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs in memory
  }

  _log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = { timestamp, level, message, data };
    
    // Add to internal memory
    this.logs.push(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Output to browser console
    const consoleArgs = [`%c[${level}] ${timestamp}: ${message}`, styles[level]];
    if (data) {
        consoleArgs.push(data);
    }

    switch (level) {
      case LOG_LEVELS.ERROR:
        console.error(...consoleArgs);
        break;
      case LOG_LEVELS.WARN:
        console.warn(...consoleArgs);
        break;
      default:
        console.log(...consoleArgs);
    }
  }

  info(message, data) {
    this._log(LOG_LEVELS.INFO, message, data);
  }

  warn(message, data) {
    this._log(LOG_LEVELS.WARN, message, data);
  }

  error(message, data) {
    this._log(LOG_LEVELS.ERROR, message, data);
  }

  debug(message, data) {
    if (import.meta.env.DEV) { // Only log debug in development
      this._log(LOG_LEVELS.DEBUG, message, data);
    }
  }

  // Get all collected logs (useful for debugging sessions)
  getLogs() {
    return this.logs;
  }

  // Download logs as a JSON file
  downloadLogs() {
    const blob = new Blob([JSON.stringify(this.logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soma-frontend-logs-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

export const logger = new Logger();
export default logger;

