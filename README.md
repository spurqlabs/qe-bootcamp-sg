# qe-bootcamp-sg

BDD test automation for <https://www.demoblaze.com/> using **Cucumber (TypeScript)** and **Playwright** as the browser driver.

## Layout

| Folder             | Purpose                                                             |
| ------------------ | ------------------------------------------------------------------- |
| `features/`        | Gherkin feature files                                               |
| `steps/`           | Step definitions and hooks (`hooks.ts` = browser, video, trace)     |
| `pages/`           | Page objects                                                        |
| `locators/`        | One JSON file per page (`locators/home.json` ↔ `pages/HomePage.ts`) |
| `testdata/`        | One JSON file per feature, keyed by scenario name                   |
| `config/`          | `qa.json`, `stage.json`, `prod.json`: URL, browser, timeouts, etc.  |
| `utils/`           | Config loader, helpers, validation and flaky-report scripts         |
| `cucumber-report/` | Generated: HTML/JSON reports, screenshots, traces, videos           |

## Setup

```bash
npm ci
npx playwright install chromium   # or firefox / webkit
```

## Running tests

```bash
npm run test:smoke          # only @smoke scenarios
npm run test:bdd            # everything, on qa
npm run test:bdd:stage      # or :qa / :prod
npm run test:bdd:headed     # visible browser
```

Per-run overrides (environment variables, work with `npx cross-env`):

| Variable                                     | Effect                            |
| -------------------------------------------- | --------------------------------- |
| `ENV=qa\|stage\|prod`                        | which `config/<env>.json` to load |
| `BROWSER=chromium\|firefox\|webkit`          | browser(s), comma-separated       |
| `HEADED=1`                                   | show the browser                  |
| `BASE_URL=<url>`                             | override the base URL             |
| `RETRIES=<n>`                                | retries for failed scenarios      |
| `WORKERS=<n>`                                | parallel workers                  |
| `VIDEO` / `TRACE=off\|on\|retain-on-failure` | failure capture                   |

Example: `npx cross-env ENV=stage BROWSER=firefox WORKERS=4 npm run test:smoke`

### Multiple browsers

`"browser"` in `config/<env>.json` takes one browser or a comma-separated list, e.g. `"chromium,firefox"`
(`BROWSER=chromium,webkit` overrides it). The `test:*` npm scripts run the whole suite once per browser, in order,
through `utils/runBrowsers.ts`; every browser runs even if an earlier one fails, and the exit code is non-zero if any
failed. With several browsers, reports go to `cucumber-report/<browser>/`; with one, to `cucumber-report/`.
Running `cucumber-js` directly uses only the first listed browser.

## Failure diagnostics

On a failed scenario, `cucumber-report/` gets a full-page **screenshot**, a Playwright **trace**
(`npx playwright show-trace <file>.zip`) and a **video**. Screenshot and video are also attached to the HTML report.

## Reports

- `cucumber-report/report.html`: HTML report
- `cucumber-report/cucumber.json`: Cucumber JSON output
- `npm run report:flaky`: lists scenarios that failed and then passed on retry (`cucumber-report/flaky.json`, and a
  job-summary table in GitHub Actions)

## Quality checks

```bash
npm run check   # typecheck + lint + prettier + validate + dry run
```

- `npm run validate`: every locator key used by a page object exists in its JSON file, and every scenario has an entry in
  `testdata/<feature>.json`
- `npm run test:dry`: feature files and step definitions match (no browser)
- `npm run format` / `npm run lint:fix`: auto-fix

## Adding a test

1. Add a scenario to `features/<name>.feature` and tag it (`@smoke`, ...).
2. Add its data to `testdata/<name>.json` under the exact scenario name.
3. Add locators to `locators/<page>.json`, use them from `pages/<Page>.ts`, and write steps in `steps/`.
4. Run `npm run check`.

## CI

`.github/workflows/ci.yml` runs static checks, then `@smoke` scenarios, on pull requests to `main` and on every push
(merge) to `main`. It can also be started manually with a chosen environment and browser. Reports, screenshots, traces
and videos are uploaded as artifacts. Dependabot updates npm packages and actions weekly.

> TypeScript is pinned to 6.0.x because `typescript-eslint` does not yet support TypeScript 7.
