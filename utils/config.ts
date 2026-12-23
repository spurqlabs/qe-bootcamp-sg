import * as fs from 'fs';
import * as path from 'path';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';
const BROWSERS: BrowserName[] = ['chromium', 'firefox', 'webkit'];

export type CaptureMode = 'off' | 'on' | 'retain-on-failure';
const CAPTURE_MODES: CaptureMode[] = ['off', 'on', 'retain-on-failure'];

export interface EnvConfig {
  baseUrl: string;
  /** Browser(s) to run on: a single name or a comma-separated list, e.g. "chromium,firefox". */
  browser: string;
  headless: boolean;
  video: CaptureMode;
  trace: CaptureMode;
  workers: number;
  retries: number;
  timeouts: { test: number; action: number; navigation: number; expect: number };
}

/**
 * Loads config/<ENV>.json (ENV defaults to "qa").
 * "browser" may list several browsers ("chromium,firefox"); run them all with utils/runBrowsers.ts (npm run test:bdd).
 * Overrides: BROWSER=chromium|firefox|webkit (comma-separated for several), HEADED=1 (visible browser), BASE_URL=<url>, VIDEO / TRACE=off|on|retain-on-failure, RETRIES=<n>, WORKERS=<n>.
 */
function parseBrowsers(value: string): BrowserName[] {
  const list = [
    ...new Set(
      value
        .split(',')
        .map((b) => b.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const bad = list.filter((b) => !BROWSERS.includes(b as BrowserName));
  if (list.length === 0 || bad.length > 0) {
    throw new Error(`Unsupported browser "${bad.join(', ') || value}". Use one or more of: ${BROWSERS.join(', ')}`);
  }
  return list as BrowserName[];
}

function loadConfig() {
  const env = (process.env.ENV || 'qa').toLowerCase();
  const file = path.resolve(__dirname, '..', 'config', `${env}.json`);
  if (!fs.existsSync(file)) {
    const available = fs.readdirSync(path.dirname(file)).map((f) => f.replace('.json', ''));
    throw new Error(`Unknown ENV "${env}". Available: ${available.join(', ')}`);
  }
  const cfg: EnvConfig = JSON.parse(fs.readFileSync(file, 'utf-8'));

  const browsers = parseBrowsers(process.env.BROWSER || cfg.browser);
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

  // Reports of a multi-browser run are split per browser: cucumber-report/<browser>/
  const reportRoot = path.resolve(__dirname, '..', 'cucumber-report');
  // REPORT_DIR is set by utils/runBrowsers.ts for each browser it launches
  const reportDir = process.env.REPORT_DIR
    ? path.resolve(process.env.REPORT_DIR)
    : browsers.length > 1
      ? path.join(reportRoot, browsers[0])
      : reportRoot;

  return { env, ...cfg, browsers, browser: browsers[0], reportRoot, reportDir };
}

export const config = loadConfig();
