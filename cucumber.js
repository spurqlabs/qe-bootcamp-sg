require('tsx/cjs'); // allow loading the TypeScript config below
const path = require('path');
const { config } = require('./utils/config');

// relative, forward-slash path: Cucumber format descriptors cannot contain a Windows drive colon
const reportDir = path.relative(process.cwd(), config.reportDir).split(path.sep).join('/');

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['steps/**/*.ts'],
    retry: config.retries,
    parallel: config.workers > 1 ? config.workers : 0,
    format: [
      'progress',
      `html:${reportDir}/report.html`,
      `json:${reportDir}/cucumber.json`,
      // raw event stream, used by utils/flakyReport.ts
      `message:${reportDir}/messages.ndjson`,
    ],
  },
};
