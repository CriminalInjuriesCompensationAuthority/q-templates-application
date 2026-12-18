# UI tests (Playwright)

The UI suite runs real browser journeys against a deployed service using [`@playwright/test`](https://playwright.dev/docs/intro). It is small on purpose: it's aim is to eventually cover each rendered component and integration point once (see [the coverage checklist](docs/ui-test-coverage-checklist.md)). The [Cucumber router suite](../behaviours/README.md) remains the full routing check. For why the UI suite doesn't use feature files, see [UI tests: why not feature files](docs/ui-tests-feature-files.md).

## What's in it

Paths in this table are relative to `ui-tests/`.

| Path                         | What it is                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `../playwright.config.js`    | Playwright configuration: base URL, timeouts, workers, reporters.                                                                                |
| `journeys/*.e2e.js`          | The browser tests. One per journey (`applicant-adult-email`, `rep-solicitor-child`).                                                             |
| `journeys/data/*.js`         | Journey data: an ordered array of tasks and sections with the answers to give. Shared by the browser tests and the offline check.                |
| `journeys/journeys.test.js`  | Offline Jest check that walks each journey through q-router (see below).                                                                          |
| `support/`                   | Helpers: `journey.js` runs a journey, `apply.js` drives the service pages, `test-data.js` holds test contact details and relative-date helpers. |
| `reports/`                   | Generated HTML report, traces and screenshots. Not committed.                                                                                    |

Test files are named `*.e2e.js` rather than `*.spec.js` so that Jest (`npm test`) doesn't pick them up.

## Before you start

- Install the browser as described in the [behaviour tests setup](../behaviours/README.md#before-you-start) (`npx playwright install chromium`).
- Run `npm run build` first. The helpers read section and question ids from the built template (`dist/template.json`).
- The tests run unauthenticated, so no `test.secrets.js` is needed.

## Running the UI tests

Run these from the repository root:

```bash
# All journeys, against the dev service
npm run test:ui

# One journey
npx playwright test applicant-adult-email

# Open the HTML report from the last run
npx playwright show-report ui-tests/reports/html
```

The journeys submit real applications to the service they run against, so only run them against an environment where that's acceptable.

## Configuration

Set these as environment variables for a run. They aren't set in a file.

| Variable                | Default                                                                  | What it does                                                                                       |
| ----------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `UI_BASE_URL`           | `https://dev.claim-criminal-injuries-compensation.service.justice.gov.uk` | Base URL of the service under test, with no trailing slash, for example `http://localhost:3000`. |
| `UI_WORKERS`            | `2`                                                                      | Number of parallel workers. The default is low to limit load on shared environments.              |
| `IGNORE_HTTPS_ERRORS`   | off                                                                      | Set to `true` on networks that re-sign TLS traffic. Local use only, as for the Cucumber tests.    |
| `TEST_EMAIL_ADDRESS`    | `simulate-delivered@notifications.service.gov.uk`                        | Email address entered in the journeys. Use a GOV.UK Notify test address, not a personal one.      |
| `TEST_TELEPHONE_NUMBER` | `07700900000`                                                            | Telephone number entered in the journeys. Use a GOV.UK Notify test number.                        |
| `CI`                    | not set                                                                  | When set (GitHub Actions does this), a failed test is retried once, and `test.only` fails the run. |

For example:

```bash
UI_BASE_URL=http://localhost:3000 UI_WORKERS=1 npx playwright test --headed
```

## Running in GitHub Actions

The [UI tests workflow](../.github/workflows/ui-tests.yml) runs the journeys against a deployed environment. It is manual only: start it from the **Actions** tab with **Run workflow**. It never runs on pull requests.

| Input         | What it does                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `environment` | Environment to test. Currently only `dev`.                                                         |
| `tests-ref`   | Branch, tag or SHA of this repo to run the tests from. Blank uses the ref the workflow ran on.     |
| `grep`        | Only run tests whose title matches this pattern. Blank runs all of them.                           |

The target URL comes from a repository variable named `UI_BASE_URL_<ENVIRONMENT>`, for example `UI_BASE_URL_DEV` for `dev`. Set it under **Settings → Secrets and variables → Actions → Variables**, with no trailing slash.

The workflow has no fallback URL. If the variable for the chosen environment is not set, the "Check the target environment is configured" step fails the run before anything contacts an environment. The `UI_BASE_URL` default in the table above applies to local runs only.

To add an environment, add it to the `environment` options in the workflow and create the matching `UI_BASE_URL_<ENVIRONMENT>` variable.

The test step is non-blocking. The run summary shows the result, and a failure uploads the report and traces as an artifact kept for 7 days.

## Reports and failures

- The console shows each journey page by page, because every section and task runs as its own step. A failure names the page that broke.
- On failure, a screenshot and a trace are kept under `ui-tests/reports/results/`. Open a trace with `npx playwright show-trace <path-to-trace.zip>`.
- A passing run records the case reference of the submitted application as a `case-reference` annotation in the HTML report.

## Debugging the UI tests

Use Playwright's own tools for stepping through and investigating tests. The Cucumber options `PAUSE_ON_FAILURE` and `PAUSE_ON_FAILURE_MINUTES` don't apply to the UI suite.

| Command                                             | Use it to                                                                                                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx playwright test --ui`                          | Run tests in UI mode: pick a test, watch it run, and step back and forth through each action with the DOM, network and console at that point. |
| `npx playwright test applicant-adult-email --debug` | Open the Playwright Inspector and step through the test action by action, from the start.                                                     |
| `npx playwright test --headed`                      | Watch the browser while the test runs at full speed.                                                                                          |
| `npx playwright show-trace <trace.zip>`             | Replay a failed run after the fact. Traces are kept under `ui-tests/reports/results/` for failed tests.                                       |

The browser closes when the test ends. To stop at a particular point, add `await page.pause()` to the test temporarily and run it with `--headed` or `--debug`. Don't commit it. `--ui`, `--debug` and `--headed` need a display, which on WSL means [WSLg](https://github.com/microsoft/wslg).

### Attaching the Playwright MCP or `inspect-browser.js` to a running test

Set `DEBUG_PORT` to expose the test browser over the Chrome DevTools Protocol. The run then uses a single worker, because only one browser can listen on the port. The same local-only rules apply as for the [Cucumber suite](../behaviours/README.md#debugging-browser-tests): in CI the run fails immediately if `DEBUG_PORT` or `IGNORE_HTTPS_ERRORS=true` is set.

```bash
DEBUG_PORT=9222 npx playwright test applicant-adult-email
```

While it runs, attach from a second terminal:

```bash
# Read-only snapshot of each open page: URL, title, accessibility tree and a screenshot
node behaviours/tests/utils/inspect-browser.js 9222 /tmp/inspect-browser
```

Or point the Playwright MCP server at it with `--cdp-endpoint http://localhost:9222`. Add `--output-dir /tmp/playwright-mcp` so its snapshots don't end up in a repository. The MCP can click and navigate, so anything it does changes what the test sees. Use it to look, not to drive, while a test is running.

### Checking the debug setup works

Run these from the repository root to confirm `DEBUG_PORT` and the CI guard behave as described.

1. Start a journey with the debug port open:

    ```bash
    DEBUG_PORT=9222 npx playwright test applicant-adult-email --reporter=line
    ```

    The output should include `Chromium DevTools available on http://localhost:9222` and `Running 1 test using 1 worker`.

2. While it runs, in a second terminal:

    ```bash
    curl -s http://localhost:9222/json/version
    node behaviours/tests/utils/inspect-browser.js 9222 /tmp/inspect-browser
    ```

    `curl` should return JSON with a `webSocketDebuggerUrl`. `inspect-browser.js` should print a `/apply/...` URL for the current page and save `/tmp/inspect-browser/page-0.png`. The test should carry on and pass.

3. Optionally, connect the Playwright MCP with `--cdp-endpoint http://localhost:9222` during a run and ask it for a snapshot of the current page.

4. Check the CI guard refuses the option:

    ```bash
    CI=true DEBUG_PORT=9222 npx playwright test --list
    ```

    This should fail with `Refusing to run in CI with local-only debugging option(s) set: DEBUG_PORT`.

5. Check a normal run is unchanged: `npx playwright test --list` should list both journeys, with no DevTools message.

Playwright's test agents (planner, generator, healer) are a possible future addition. See [UI tests: Playwright test agents](docs/ui-tests-playwright-agents.md).

## The offline journey check

`ui-tests/journeys/journeys.test.js` runs with `npm test` and needs no browser or network. It walks each journey's data through q-router using the built template, and fails if a template change breaks a section id, question id, task id or route in a journey. It checks routing and task statuses only, so schema validation and the page itself are covered by the browser run. If this check fails after a template change, update the journey data to match.

## Adding or changing a journey

1. Add or edit a data file in `ui-tests/journeys/data/`. Each entry is either `{task: '<task id>'}` to open a task from the task list, or `{section: '<section id>', answers: {'<question id>': '<value>'}}` to answer a page and continue.
2. Use `expectTaskCompleted: '<task id>'` on the last section of a task to check the task list then shows it as Completed.
3. Use `postcodeLookup: {postcode, address}` on a section to search by postcode and pick an address.
4. Answer radios and checkboxes with the option's value, not its label. Dates are `DD MM YYYY`, or `MM YYYY` for month and year questions.
5. For dates that depend on today, use the helpers in `support/test-data.js` (`dateDaysAgo`, `dateOfBirthForAge`, `monthYearMonthsAgo`, `dayInMonthMonthsAgo`) so the journey stays on the same route as time passes.
6. For a new journey, add a `*.e2e.js` file that calls `startApplication`, `runJourney` and `expectSubmittedWithCaseReference` (copy `applicant-adult-email.e2e.js`), and add the data file to the `journeys` list in `journeys.test.js`.
