/**
 * Static consistency checks that a dry run cannot catch:
 *  1. every locator key used in pages/*.ts exists in locators/<page>.json
 *  2. every scenario in features/*.feature has an entry in testdata/<feature>.json
 * Run: npm run validate
 */
import * as fs from 'fs';
import * as path from 'path';

const root = path.resolve(__dirname, '..');
const errors: string[] = [];
const read = (...p: string[]) => fs.readFileSync(path.join(root, ...p), 'utf-8');
const list = (dir: string, ext: string) =>
  fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(ext)) : [];

// 1. locators
for (const file of list('pages', '.ts')) {
  const source = read('pages', file);
  const used = new Set([...source.matchAll(/\blocators\.(\w+)/g)].map((m) => m[1]));
  for (const [, pageName] of source.matchAll(/loadLocators\(\s*['"](\w+)['"]\s*\)/g)) {
    const jsonFile = path.join('locators', `${pageName}.json`);
    if (!fs.existsSync(path.join(root, jsonFile))) {
      errors.push(`pages/${file}: ${jsonFile} does not exist`);
      continue;
    }
    const defined = Object.keys(JSON.parse(read(jsonFile)));
    for (const key of used) {
      if (!defined.includes(key)) errors.push(`pages/${file}: locator "${key}" is missing from ${jsonFile}`);
    }
    for (const key of defined) {
      if (!used.has(key)) console.warn(`warning: locator "${key}" in ${jsonFile} is not used by pages/${file}`);
    }
  }
}

// 2. test data
for (const file of list('features', '.feature')) {
  const name = file.replace('.feature', '');
  const dataFile = path.join('testdata', `${name}.json`);
  const scenarios = [...read('features', file).matchAll(/^\s*Scenario(?: Outline)?:\s*(.+?)\s*$/gm)].map((m) => m[1]);
  if (!fs.existsSync(path.join(root, dataFile))) {
    errors.push(`features/${file}: ${dataFile} does not exist`);
    continue;
  }
  const data = JSON.parse(read(dataFile));
  for (const s of scenarios) {
    if (!(s in data)) errors.push(`features/${file}: no test data for scenario "${s}" in ${dataFile}`);
  }
}

if (errors.length > 0) {
  console.error(`Validation failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log('Validation passed: locators and test data are consistent.');
