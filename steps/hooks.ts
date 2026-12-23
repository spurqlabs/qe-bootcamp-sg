import {
  Before,
  After,
  Status,
  BeforeAll,
  AfterAll,
  setWorldConstructor,
  setDefaultTimeout,
  World,
  IWorldOptions,
} from '@cucumber/cucumber';
import * as fs from 'fs';
import * as path from 'path';
import { Browser, BrowserContext, Page, chromium, firefox, webkit } from '@playwright/test';
import { config } from '../utils/config';
import { loadTestData } from '../utils/testData';

export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  testData: Record<string, any> = {};
  alertText = '';
  constructor(options: IWorldOptions) {
    super(options);
  }
}
setWorldConstructor(CustomWorld);
setDefaultTimeout(config.timeouts.test);

const REPORT_DIR = config.reportDir;
const VIDEO_DIR = path.join(REPORT_DIR, 'videos');
const TRACE_DIR = path.join(REPORT_DIR, 'traces');
const SCREENSHOT_DIR = path.join(REPORT_DIR, 'screenshots');
const launchers = { chromium, firefox, webkit };
let browser: Browser;

const fileSafe = (text: string) => text.replace(/[^a-z0-9]+/gi, '_');

BeforeAll(async () => {
  if (config.browsers.length > 1) {
    console.warn(
      `Multiple browsers configured (${config.browsers.join(', ')}) but this process runs only ${config.browser}. ` +
        'Use "npm run test:bdd" to run all of them.',
    );
  }
  console.log(`Running on ENV=${config.env} BROWSER=${config.browser} URL=${config.baseUrl}`);
  browser = await launchers[config.browser].launch({ headless: config.headless });
});

Before(async function (this: CustomWorld, { pickle }) {
  const featureName = path.basename(pickle.uri, '.feature');
  this.testData = loadTestData(featureName, pickle.name);
  this.context = await browser.newContext({
    baseURL: config.baseUrl,
    ...(config.video !== 'off' && { recordVideo: { dir: VIDEO_DIR } }),
  });
  this.context.setDefaultTimeout(config.timeouts.action);
  this.context.setDefaultNavigationTimeout(config.timeouts.navigation);
  if (config.trace !== 'off') {
    await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  }
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { result, pickle, willBeRetried }) {
  const failed = result?.status === Status.FAILED;
  // unique per attempt so retries never overwrite each other
  const id = `${fileSafe(pickle.name)}${failed ? `_${willBeRetried ? 'retry-pending_' : ''}${Date.now()}` : ''}`;

  if (failed) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const png = await this.page.screenshot({ path: path.join(SCREENSHOT_DIR, `${id}.png`), fullPage: true });
    await this.attach(png, 'image/png');
  }

  if (config.trace !== 'off') {
    const keep = config.trace === 'on' || failed;
    await this.context.tracing.stop(keep ? { path: path.join(TRACE_DIR, `${id}.zip`) } : undefined);
    if (keep) console.log(`Trace saved: ${path.join(TRACE_DIR, `${id}.zip`)} (npx playwright show-trace <file>)`);
  }

  const video = this.page.video();
  await this.context.close(); // finalizes the video file
  if (video) {
    if (config.video === 'on' || failed) {
      const target = path.join(VIDEO_DIR, `${id}.webm`);
      await video.saveAs(target);
      await this.attach(fs.readFileSync(target), 'video/webm');
      console.log(`Video saved: ${target}`);
    }
    await video.delete();
  }
});

AfterAll(async () => {
  await browser.close();
});
