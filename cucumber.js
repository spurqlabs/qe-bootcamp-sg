require('tsx/cjs'); // allow loading the TypeScript config below
const { config } = require('./utils/config');

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['steps/**/*.ts'],
    retry: config.retries,
    parallel: config.workers > 1 ? config.workers : 0,
    format: [
      'progress',
      'html:cucumber-report/report.html',
      'json:cucumber-report/cucumber.json',
      // raw event stream, used by utils/flakyReport.ts
      'message:cucumber-report/messages.ndjson',
    ],
  },
};
