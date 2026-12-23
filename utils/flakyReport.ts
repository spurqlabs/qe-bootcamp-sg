/**
 * Finds scenarios that failed and then passed on retry ("flaky") using the Cucumber
 * message stream (cucumber-report/messages.ndjson). Run after a test run:  npm run report:flaky
 * Writes cucumber-report/flaky.json and, in GitHub Actions, adds a section to the job summary.
 */
import * as fs from 'fs';
import * as path from 'path';

const reportRoot = path.resolve(__dirname, '..', 'cucumber-report');
// single-browser run: cucumber-report/   multi-browser run: cucumber-report/<browser>/
const reportDirs = [
  reportRoot,
  ...fs
    .readdirSync(reportRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(reportRoot, d.name)),
].filter((d) => fs.existsSync(path.join(d, 'messages.ndjson')));

if (reportDirs.length === 0) {
  console.log('No messages.ndjson found, nothing to analyse.');
  process.exit(0);
}

function analyse(reportDir: string) {
  const label = path.relative(reportRoot, reportDir);
  const messagesFile = path.join(reportDir, 'messages.ndjson');

  const pickleNames = new Map<string, string>(); // pickleId -> scenario name
  const testCasePickle = new Map<string, string>(); // testCaseId -> pickleId
  const attemptInfo = new Map<string, { testCaseId: string; attempt: number }>(); // testCaseStartedId
  const stepFailed = new Map<string, boolean>(); // testCaseStartedId -> any step failed
  const outcomes = new Map<string, { attempt: number; failed: boolean }[]>(); // testCaseId

  const BAD = new Set(['FAILED', 'AMBIGUOUS', 'UNDEFINED']);

  for (const line of fs.readFileSync(messagesFile, 'utf-8').split('\n')) {
    if (!line.trim()) continue;
    const m = JSON.parse(line);
    if (m.pickle) pickleNames.set(m.pickle.id, m.pickle.name);
    if (m.testCase) testCasePickle.set(m.testCase.id, m.testCase.pickleId);
    if (m.testCaseStarted) {
      attemptInfo.set(m.testCaseStarted.id, {
        testCaseId: m.testCaseStarted.testCaseId,
        attempt: m.testCaseStarted.attempt,
      });
    }
    if (m.testStepFinished && BAD.has(m.testStepFinished.testStepResult.status)) {
      stepFailed.set(m.testStepFinished.testCaseStartedId, true);
    }
    if (m.testCaseFinished) {
      const info = attemptInfo.get(m.testCaseFinished.testCaseStartedId);
      if (!info) continue;
      const list = outcomes.get(info.testCaseId) ?? [];
      list.push({ attempt: info.attempt, failed: stepFailed.get(m.testCaseFinished.testCaseStartedId) === true });
      outcomes.set(info.testCaseId, list);
    }
  }

  const flaky: { scenario: string; failedAttempts: number; passedOnAttempt: number }[] = [];
  for (const [testCaseId, list] of outcomes) {
    list.sort((a, b) => a.attempt - b.attempt);
    const last = list[list.length - 1];
    const failures = list.filter((o) => o.failed).length;
    if (!last.failed && failures > 0) {
      flaky.push({
        scenario: pickleNames.get(testCasePickle.get(testCaseId) ?? '') ?? testCaseId,
        failedAttempts: failures,
        passedOnAttempt: last.attempt + 1,
      });
    }
  }

  fs.writeFileSync(path.join(reportDir, 'flaky.json'), JSON.stringify(flaky, null, 2));

  if (flaky.length === 0) {
    console.log(`No flaky scenarios detected${label ? ` [${label}]` : ''}.`);
  } else {
    console.warn(`\nFLAKY${label ? ` [${label}]` : ''}: ${flaky.length} scenario(s) passed only after retrying:`);
    for (const f of flaky)
      console.warn(`  - ${f.scenario} (failed ${f.failedAttempts}x, passed on attempt ${f.passedOnAttempt})`);
  }

  if (process.env.GITHUB_STEP_SUMMARY && flaky.length > 0) {
    const rows = flaky.map((f) => `| ${f.scenario} | ${f.failedAttempts} | ${f.passedOnAttempt} |`).join('\n');
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### :warning: Flaky scenarios${label ? ` (${label})` : ''}\nThese passed only after a retry and should be investigated.\n\n| Scenario | Failed attempts | Passed on attempt |\n|---|---|---|\n${rows}\n`,
    );
  }
}

reportDirs.forEach(analyse);
