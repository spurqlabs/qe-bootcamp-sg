import * as fs from 'fs';
import * as path from 'path';

/** Loads testdata/<featureName>.json and returns the entry for the given scenario name. */
export function loadTestData<T = Record<string, any>>(featureName: string, scenarioName: string): T {
  const file = path.resolve(__dirname, '..', 'testdata', `${featureName}.json`);
  const all = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (!(scenarioName in all)) {
    throw new Error(`No test data for scenario "${scenarioName}" in ${file}`);
  }
  return all[scenarioName];
}
