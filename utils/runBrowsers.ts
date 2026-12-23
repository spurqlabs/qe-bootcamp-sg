/**
 * Runs the Cucumber suite once per browser listed in config/<ENV>.json ("browser": "chromium,firefox"),
 * or in the BROWSER env var. Extra arguments go to cucumber-js:  tsx utils/runBrowsers.ts --tags @smoke
 *
 * - One browser: reports in cucumber-report/ (same as running cucumber-js directly).
 * - Several:     reports in cucumber-report/<browser>/. Every browser runs even if an earlier one fails;
 *                the exit code is non-zero if any browser failed.
 * --list prints the resolved browsers (used by CI to install them).
 */
import { spawnSync } from 'child_process';
import * as path from 'path';
import { config } from './config';

const args = process.argv.slice(2);

if (args[0] === '--list') {
  console.log(config.browsers.join(' '));
  process.exit(0);
}

const cucumberBin = path.resolve(__dirname, '..', 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
const results: { browser: string; code: number }[] = [];

for (const browser of config.browsers) {
  const reportDir = config.browsers.length > 1 ? path.join(config.reportRoot, browser) : config.reportRoot;
  console.log(`\n=== ${browser} (${config.browsers.indexOf(browser) + 1}/${config.browsers.length}) ===`);
  const run = spawnSync(process.execPath, [cucumberBin, ...args], {
    stdio: 'inherit',
    env: { ...process.env, BROWSER: browser, REPORT_DIR: reportDir },
  });
  results.push({ browser, code: run.status ?? 1 });
}

if (results.length > 1) {
  console.log('\nBrowser summary:');
  for (const r of results) console.log(`  ${r.code === 0 ? 'PASS' : 'FAIL'}  ${r.browser}`);
}
process.exit(results.some((r) => r.code !== 0) ? 1 : 0);
