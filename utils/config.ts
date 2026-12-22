import * as fs from 'fs';
import * as path from 'path';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';
const BROWSERS: BrowserName[] = ['chromium', 'firefox', 'webkit'];

export type VideoMode = 'off' | 'on' | 'retain-on-failure';

export interface EnvConfig {
  baseUrl: string;
  browser: BrowserName;
  headless: boolean;
  video: VideoMode;
  retries: number;
  timeouts: { test: number; action: number; navigation: number; expect: number };
}

/**
 * Loads config/<ENV>.json (ENV defaults to "qa").
 * Overrides: BROWSER=chromium|firefox|webkit, HEADED=1 (visible browser), BASE_URL=<url>, VIDEO=off|on|retain-on-failure, RETRIES=<n>.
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
  if (process.env.VIDEO) cfg.video = process.env.VIDEO as VideoMode;
  if (!['off', 'on', 'retain-on-failure'].includes(cfg.video)) {
    throw new Error(`Unsupported video mode "${cfg.video}". Use: off, on, retain-on-failure`);
  }
  if (process.env.RETRIES) cfg.retries = Number(process.env.RETRIES);
  if (!Number.isInteger(cfg.retries) || cfg.retries < 0) {
    throw new Error(`Invalid retries "${cfg.retries}". Use a non-negative integer`);
  }
  if (process.env.BASE_URL) cfg.baseUrl = process.env.BASE_URL;

  return { env, ...cfg };
}

export const config = loadConfig();
