/**
 * ============================================================
 * STRUCTURED LOGGER — src/utils/logger.ts
 * ============================================================
 * Provides contextual, level-filtered console logging for all
 * framework components (BasePage, BaseApiClient, WaitHelper).
 *
 * Usage:
 *   const log = new Logger('LoginPage');
 *   log.info('Navigating to login URL');    // [LoginPage] ℹ INFO: Navigating...
 *   log.warn('Element not found, retrying');
 *   log.error('Click failed', error);
 *   log.step('Login: admin@example.com');   // ▸ Step: Login: admin@example.com
 * ============================================================
 */

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

const LOG_LEVELS: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

export class Logger {
  private readonly prefix: string;
  private readonly minLevel: LogLevel;

  /**
   * @param prefix  Component name shown in log output, e.g. 'LoginPage' or 'AuthApi'
   * @param minLevel Minimum log severity to output (defaults to INFO)
   */
  constructor(prefix: string, minLevel: LogLevel = 'INFO') {
    this.prefix = prefix;
    this.minLevel = minLevel;
  }

  // ─── Log Level Methods ──────────────────────────────────────────────────────

  debug(message: string, ...args: unknown[]): void {
    this.write('DEBUG', message, ...args);
  }

  info(message: string, ...args: unknown[]): void {
    this.write('INFO', message, ...args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.write('WARN', message, ...args);
  }

  error(message: string, ...args: unknown[]): void {
    this.write('ERROR', message, ...args);
  }

  /**
   * Outputs a clearly formatted "step" line for readability in test reports.
   * Uses Playwright's `console.log` which gets captured in the HTML report.
   *
   * @example  log.step('Register: user@example.com')
   * Output:   ▸ Step: [AuthApi] Register: user@example.com
   */
  step(stepName: string): void {
    console.log(`  ▸ Step: [${this.prefix}] ${stepName}`);
  }

  // ─── Internal ───────────────────────────────────────────────────────────────

  private write(level: LogLevel, message: string, ...args: unknown[]): void {
    if (LOG_LEVELS[level] < LOG_LEVELS[this.minLevel]) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 23);
    const icons: Record<LogLevel, string> = {
      DEBUG: '🔍 DEBUG',
      INFO: 'ℹ INFO',
      WARN: '⚠ WARN',
      ERROR: '✖ ERROR',
    };

    const formatted = `${timestamp} [${this.prefix}] ${icons[level]}: ${message}`;

    switch (level) {
      case 'ERROR':
        console.error(formatted, ...args);
        break;
      case 'WARN':
        console.warn(formatted, ...args);
        break;
      default:
        console.log(formatted, ...args);
    }
  }
}
