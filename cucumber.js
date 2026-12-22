require('tsx/cjs'); // allow loading the TypeScript config below
const { config } = require('./utils/config');

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['steps/**/*.ts'],
    retry: config.retries,
    format: ['progress', 'html:cucumber-report/report.html'],
  },
};
