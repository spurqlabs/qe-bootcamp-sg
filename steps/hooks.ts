import { Before, After, Status, BeforeAll, AfterAll, setWorldConstructor, setDefaultTimeout, World, IWorldOptions } from '@cucumber/cucumber';
import * as fs from 'fs';
import * as path from 'path';
import { Browser, BrowserContext, Page, chromium, firefox, webkit } from '@playwright/test';
import { config } from '../utils/config';
import { loadTestData } from '../utils/testData';

export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  testData: Record<string, any> = {};
  constructor(options: IWorldOptions) {
    super(options);
  }
}
setWorldConstructor(CustomWorld);
setDefaultTimeout(config.timeouts.test);

const VIDEO_DIR = path.resolve(__dirname, '..', 'cucumber-report', 'videos');
const launchers = { chromium, firefox, webkit };
let browser: Browser;

BeforeAll(async () => {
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
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { result, pickle, willBeRetried }) {
  const video = this.page.video();
  await this.context.close(); // finalizes the video file
  if (!video) return;
  const failed = result?.status === Status.FAILED;
  if (config.video === 'on' || failed) {
    const name = pickle.name.replace(/[^a-z0-9]+/gi, '_');
    const suffix = willBeRetried ? `_retry-pending_${Date.now()}` : failed ? `_${Date.now()}` : '';
    const target = path.join(VIDEO_DIR, `${name}${suffix}.webm`);
    await video.saveAs(target);
    await this.attach(fs.readFileSync(target), 'video/webm');
    console.log(`Video saved: ${target}`);
  }
  await video.delete();
});

AfterAll(async () => {
  await browser.close();
});
