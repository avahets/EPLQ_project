// Logger utility for EPLQ system
// Provides standardized logging across the application

export enum LogLevel {
  ERROR = 'ERROR',
  WARN = 'WARN',
  INFO = 'INFO',
  DEBUG = 'DEBUG',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  data?: unknown;
}

class Logger {
  private module: string;
  private static logHistory: LogEntry[] = [];
  private static MAX_HISTORY = 1000;

  constructor(moduleName: string) {
    this.module = moduleName;
  }

  private log(level: LogLevel, message: string, data?: unknown): void {
    const timestamp = new Date().toISOString();
    
    const logEntry: LogEntry = {
      timestamp,
      level,
      module: this.module,
      message,
      data: data ? data : undefined
    };

    // Add to log history (with limit)
    Logger.logHistory.push(logEntry);
    if (Logger.logHistory.length > Logger.MAX_HISTORY) {
      Logger.logHistory.shift();
    }

    // Format for console
    const formattedMessage = `[${timestamp}] [${level}] [${this.module}]: ${message}`;
    
    // Output to console with appropriate styling
    switch (level) {
      case LogLevel.ERROR:
        console.error(formattedMessage, data || '');
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage, data || '');
        break;
      case LogLevel.INFO:
        console.info(formattedMessage, data || '');
        break;
      case LogLevel.DEBUG:
        console.debug(formattedMessage, data || '');
        break;
    }
  }

  public error(message: string, data?: unknown): void {
    this.log(LogLevel.ERROR, message, data);
  }

  public warn(message: string, data?: unknown): void {
    this.log(LogLevel.WARN, message, data);
  }

  public info(message: string, data?: unknown): void {
    this.log(LogLevel.INFO, message, data);
  }

  public debug(message: string, data?: unknown): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  public static getLogHistory(): LogEntry[] {
    return [...this.logHistory];
  }
  
  public static clearLogHistory(): void {
    this.logHistory = [];
  }
}

export function getLogger(moduleName: string): Logger {
  return new Logger(moduleName);
}