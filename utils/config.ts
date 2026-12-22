import * as fs from 'fs';
import * as path from 'path';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';
const BROWSERS: BrowserName[] = ['chromium', 'firefox', 'webkit'];

export type CaptureMode = 'off' | 'on' | 'retain-on-failure';
const CAPTURE_MODES: CaptureMode[] = ['off', 'on', 'retain-on-failure'];

export interface EnvConfig {
  baseUrl: string;
  browser: BrowserName;
  headless: boolean;
  video: CaptureMode;
  trace: CaptureMode;
  workers: number;
  retries: number;
  timeouts: { test: number; action: number; navigation: number; expect: number };
}

/**
 * Loads config/<ENV>.json (ENV defaults to "qa").
 * Overrides: BROWSER=chromium|firefox|webkit, HEADED=1 (visible browser), BASE_URL=<url>, VIDEO / TRACE=off|on|retain-on-failure, RETRIES=<n>, WORKERS=<n>.
 */
function loadConfig(): EnvConfig & { env: string } {
  const env = (process.env.ENV || 'qa').toLowerCase();
  const file = path.resolve(__dirname, '..', 'config', `${env}.json`);
  if (!fs.existsSync(file)) {
    const available = fs.readdirSync(path.dirname(file)).map((f) => f.replace('.json', ''));
    throw new Error(`Unknown ENV "${env}". Available: ${available.join(', ')}`);
  }
  const cfg: EnvConfig = JSON.parse(fs.readFileSync(file, 'utf-8'));

  if (process.env.BROWSER) cfg.browser = process.env.BROWSER.toLowerCase() as BrowserName;
  if (!BROWSERS.includes(cfg.browser)) {
    throw new Error(`Unsupported browser "${cfg.browser}". Use one of: ${BROWSERS.join(', ')}`);
  }
  if (process.env.HEADED === '1') cfg.headless = false;
  if (process.env.VIDEO) cfg.video = process.env.VIDEO as CaptureMode;
  if (process.env.TRACE) cfg.trace = process.env.TRACE as CaptureMode;
  for (const key of ['video', 'trace'] as const) {
    if (!CAPTURE_MODES.includes(cfg[key])) {
      throw new Error(`Unsupported ${key} mode "${cfg[key]}". Use: ${CAPTURE_MODES.join(', ')}`);
    }
  }
  if (process.env.WORKERS) cfg.workers = Number(process.env.WORKERS);
  if (!Number.isInteger(cfg.workers) || cfg.workers < 1) {
    throw new Error(`Invalid workers "${cfg.workers}". Use an integer >= 1`);
  }
  if (process.env.RETRIES) cfg.retries = Number(process.env.RETRIES);
  if (!Number.isInteger(cfg.retries) || cfg.retries < 0) {
    throw new Error(`Invalid retries "${cfg.retries}". Use a non-negative integer`);
  }
  if (process.env.BASE_URL) cfg.baseUrl = process.env.BASE_URL;

  return { env, ...cfg };
}

export const config = loadConfig();
