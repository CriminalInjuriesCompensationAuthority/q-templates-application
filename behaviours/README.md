# Gherkin-Cucumber-Playwright Journey tests

## Getting started

Read the docs [Cucumber-js](https://github.com/cucumber/cucumber-js/blob/main/docs/installation.md)

Configuration for the cucumber test runner is found in

-   `../cucumber.json`

Secrets for one login authentication tests in the browser must be provided in `./env/default/test.secrets.js`. Use `./env/default/test.secrets.default.js` as the template. The file is gitignored and only the `cw` target loads it, so the `router` and `dcs` targets run without it (this is how the router tests run in CI).

### Before you start

Browser (`cw`) tests need Playwright's browsers, which `npm install` doesn't download. After installing dependencies, and again whenever Playwright is updated, run this from the repository root:

```bash
npx playwright install chromium
```

The same command works on Windows, macOS, Linux and WSL. If it reports missing system libraries on Linux or WSL, run `npx playwright install --with-deps chromium` instead, which needs `sudo`. If a run fails with `Executable doesn't exist` and asks you to run `npx playwright install`, the browsers are missing or out of date, so run the command above.

## Configuration (`cucumber.json`)

`npx cucumber-js` uses the `default` profile in `../cucumber.json`. Its top-level keys are standard [cucumber-js options](https://github.com/cucumber/cucumber-js/blob/main/docs/configuration.md): `paths` lists the feature files and folders to run, `require` loads the step definitions (`steps.js`), and `format` sets the reporters, which write a usage report and an HTML report to `./reports/cucumber/`.

There is also a `ci` profile, used by `npm run test:features:ci` and the CI workflow (see [Running in CI](#running-in-ci)). It's a copy of `default` with `target: router`, `headless: true`, `environment: ci`, and only failure-focused output: the `summary` formatter on the console and the `rerun` formatter writing `./reports/cucumber/rerun.txt`. It writes no HTML report, which is very large for a full run. If you change `paths` or `worldParameters` in `default`, make the same change in `ci`.

The `worldParameters` are specific to this project and are passed to the step definitions. Most of them only apply to one target.

| Name                    | Default                                                                  | Target         | What it does                                                                                                                                                                                                                                                                                        | Values                                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `target`                | `router`                                                                 | all            | Chooses what the tests run against.                                                                                                                                                                                                                                                                 | `router`: the built template in memory, using q-router. Run `npm run build` first. `dcs`: the Data Capture Service API. `cw`: a Playwright browser against `entryPoint`.                                     |
| `emailAddress`          | `""`                                                                     | all            | The answer given to email address questions.                                                                                                                                                                                                                                                        | A GOV.UK Notify test address, for example `simulate-delivered@notifications.service.gov.uk`. Don't commit a personal address.                                                                                |
| `telephoneNumber`       | `""`                                                                     | all            | The answer given to telephone number questions.                                                                                                                                                                                                                                                     | A GOV.UK Notify test number, for example `07700900000`. Don't commit a personal number.                                                                                                                      |
| `entryPoint`            | `https://dev.claim-criminal-injuries-compensation.service.justice.gov.uk` | `cw`           | Base URL of the service the browser opens.                                                                                                                                                                                                                                                          | Any service base URL with no trailing slash, for example `http://localhost:3000`.                                                                                                                            |
| `headless`              | `false`                                                                  | `cw`           | Runs the browser without a window.                                                                                                                                                                                                                                                                  | `true` or `false`. Use `true` on machines without a display.                                                                                                                                                 |
| `environment`           | `local`                                                                  | `cw`           | Describes the environment `entryPoint` points at. It selects the One Login credentials from `test.secrets.js` (`prod` uses the `prod` set, anything else uses `integration`). Anything other than `prod` signs in through `ONE_LOGIN_BASIC_AUTH_URL` first. `local` skips the confirmation page and reference number checks. | `local`, `integration` or `prod`.                                                                                                                                                                            |
| `templateVersion`       | `latest`                                                                 | `cw`           | `latest` uses whichever template the service serves. Any other value sets a `featureFlags` cookie that asks the service for that version of the `sexual-assault` template, authorised with `FEATURE_FLAGS_TOKEN` from `test.secrets.js`.                                                            | `latest`, or a published template version.                                                                                                                                                                   |
| `one_login_environment` | `prod`                                                                   | none           | Not currently read by the tests. One Login credentials are chosen by `environment`.                                                                                                                                                                                                                | `prod` or `integration`.                                                                                                                                                                                     |
| `window_size_width`     | `1440`                                                                   | none           | Not currently applied. The browser uses Playwright's default viewport.                                                                                                                                                                                                                              | Width in pixels.                                                                                                                                                                                             |
| `window_size_height`    | `1920`                                                                   | none           | Not currently applied. The browser uses Playwright's default viewport.                                                                                                                                                                                                                              | Height in pixels.                                                                                                                                                                                            |
| `DCS_URL`               | `http:localhost:3100`                                                    | `dcs`          | Base URL of the Data Capture Service API. A submission request is sent even if the URL contains `localhost`, but its response status is not checked. Request errors can still fail the test.                                                                                                         | A URL, for example `http://localhost:3100`.                                                                                                                                                                  |
| `DCS_JWT`               | `""`                                                                     | `dcs`          | Bearer token sent to the Data Capture Service API.                                                                                                                                                                                                                                                  | A JWT. Pass it with `--world-parameters` rather than committing it.                                                                                                                                          |
| `compareFixtures`       | `false`                                                                  | `router`       | At the end of the run, writes the questionnaire output and compares it with the fixture in `./reports/fixtures/`. The run fails if they differ. See [Reports](#reports).                                                                                                                            | `true` or `false`.                                                                                                                                                                                           |
| `fullFixtureComparison` | `true`                                                                   | `router`       | Chooses which fixture `compareFixtures` uses.                                                                                                                                                                                                                                                       | `true` for `fullFixture.json`, `false` for `partialFixture.json`.                                                                                                                                            |
| `saveFixtures`          | `false`                                                                  | `router`       | Keeps the newly generated fixture in `./reports/fixtures/temp/` instead of deleting it. Only has an effect when `compareFixtures` is `true`.                                                                                                                                                        | `true` or `false`.                                                                                                                                                                                           |

### Overriding values for a single run

Rather than editing `cucumber.json`, pass the values you want to change with `--world-parameters`. They're merged with the profile, so you only need to list the ones that differ:

```bash
npx cucumber-js --world-parameters '{"target":"cw","headless":true}' --tags="@applicant:adult:self.deceased"
```

Use this for anything that shouldn't be committed, such as `DCS_JWT`.

## Run the scripts

The scripts will run against the target specified in `../cucumber.json`: `router`, `dcs` or `cw`. When running against the browser screenshots can be saved to `./reports/cucumber` by modifying the `screenshotRegistry` array in `./tests/features/step_definitions/cwStepFunctions`. When running against the router ensure `npm run build` has been run first so the tests use the up to date version of the template. An email address and phone number for receiving confirmation messages should be provided in `../cucumber.json`. `cucumber.json` is committed, so use GOV.UK Notify test addresses and numbers rather than personal ones.

### Legacy tests

To run all tests that represent a full journey use `npx cucumber-js --tags="@legacy"`. Further tests for authentication and postcode lookup can be run using `npx cucumber-js --tags="@postcode-lookup or @authentication"`. Coverage of all template sections can be reached by running `npx cucumber-js --tags="@legacy or @coverage or @injury"`.

### WIP: New test format

Scenarios use tags to plot their journey. Each tag is either a role (which will take a happy path through the app),
a specific section of the application or a cucumber hook reference.

To run the `applicant:adult:self.deceased` journey, run the following command:

`npx cucumber-js --tags="@applicant:adult:self.deceased"`

To run the `applicant:adult:self.deceased` journey and also test the residency and nationality flow, run the following command:

`npx cucumber-js --tags="@applicant:adult:self.deceased or @residency or @back"`

### Reports

Coverage reports can be found under `reports/templateCoverage/`. A separate folder will be generated for each target the tests are run against.
To verify the output datasets are unchanged set the `compareFixtures` variable to `true` in `cucumber.json` and run `npm run test:features:full` against the router.
To update the fixtures (when there is a required change in the data output), first delete `reports/fixtures/fullFixture.json` and then repeat the above with the `saveFixtures` variable set to `true` in `cucumber.json`. Once the tests have been run move the new `fullFixture.json` from `reports/fixtures/temp` into `reports/fixtures`.
To run a check against a subset of the tests' outputs set the `saveFixtures` variable to `true` and the `fullFixtureComparison` variable to `false`. This will generate a `partialFixture.json` file in `reports/fixtures/temp`. Move this file into `reports/fixtures` before running the test again to compare the outputs.

### Running in CI

The router tests run on every pull request and on pushes to `master`, in [`.github/workflows/behaviours-router.yml`](../.github/workflows/behaviours-router.yml). The workflow builds the template and runs:

```bash
npm run test:features:ci
```

This uses the `ci` profile with the full tag set (`@coverage or @legacy or @injury`) against the router, in-process. It needs no deployed environment, no browser and no secrets, so it's safe to run on pull requests from forks. It's separate from `ui-tests.yml`, which runs the Playwright UI tests against a deployed environment and is started manually.

Only failures are reported:

- **Job summary**: the scenario and step counts and the template coverage figures on every run. On a failure, it also lists the failed scenarios as `file.feature:line`.
- **Job log**: the `summary` formatter prints each failed scenario with its failing step and error.
- **Artifact**: on a failure only, `rerun.txt` and the unvisited source/target pairs from `reports/templateCoverage/router/`, kept for 7 days.

Each feature file is a journey, and its scenarios build on the state left by earlier ones. Once a scenario fails, the rest of that file is skipped. So to reproduce a failure locally, run the whole feature file rather than the single scenario line:

```bash
npm run build
npx cucumber-js --profile ci behaviours/tests/features/feature_files/<folder>/<file>.feature
```

To run exactly what CI runs, use `CI=true npm run test:features:ci`.

## UI tests (Playwright)

The separate [Playwright UI suite](../ui-tests/README.md) runs browser journeys against a deployed service. The Cucumber router suite remains the full routing check.

## Debugging browser tests

These options apply when the target is `cw`. They are set as environment variables for a single run, not in `cucumber.json`, so they can't be committed by accident. All of them are off by default. Run the commands from the repository root.

| Variable                   | Default | What it does                                                                                                                                                 |
| -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PAUSE_ON_FAILURE`         | off     | Set to `true` to keep the browser open after the first failed scenario so you can inspect it. Ignored in CI (see below).                                       |
| `PAUSE_ON_FAILURE_MINUTES` | `10`    | How long to pause before the run continues. Press Ctrl+C to end the run sooner.                                                                              |
| `DEBUG_PORT`               | not set | Exposes the test browser over the Chrome DevTools Protocol on this port, for example `9222`.                                                                 |
| `IGNORE_HTTPS_ERRORS`      | off     | Set to `true` on networks that re-sign TLS traffic, such as a corporate firewall. Don't use it otherwise.                                                    |

The start of each `cw` run logs whether pause on failure is on, and its timeout.
The failure hook allows 60 seconds for its normal work, plus the configured pause when enabled locally. Excessively large pause durations that exceed Node's timer limit are rejected. A screenshot error is still reported after the inspection pause.

These options are for local use only. A run counts as CI when `CI=true` (any case) or `GITHUB_ACTIONS=true`, both of which GitHub Actions sets automatically. In CI, a `cw` run fails immediately if `DEBUG_PORT` or `IGNORE_HTTPS_ERRORS=true` is set, and `debug-browser.js` and `inspect-browser.js` refuse to start. The check lives in `tests/utils/ci-guard.js`.

Pause on the first failure for up to 5 minutes:

```bash
PAUSE_ON_FAILURE=true PAUSE_ON_FAILURE_MINUTES=5 npx cucumber-js --tags="@applicant:adult:self.deceased"
```

The pause holds the test terminal, so inspect the browser some other way: watch it directly with `headless` set to `false`, or set `DEBUG_PORT` as well and run `inspect-browser.js` from a second terminal (see [Inspecting a running test browser](#inspecting-a-running-test-browser)).

If the tests fail with certificate errors such as `net::ERR_CERT_AUTHORITY_INVALID`, you're probably behind a network that re-signs TLS traffic. Ignore HTTPS errors for that run only:

```bash
IGNORE_HTTPS_ERRORS=true npx cucumber-js --tags="@applicant:adult:self.deceased"
```

This turns off certificate checking for the whole browser session, so only use it locally on a network you trust, and never set it in a CI workflow. It can be combined with the other options, for example `IGNORE_HTTPS_ERRORS=true PAUSE_ON_FAILURE=true npx cucumber-js ...`.

To watch the browser, set `headless` to `false` in `cucumber.json` for your local run and don't commit that change. In headless mode, use `DEBUG_PORT` with `inspect-browser.js` instead.

### Inspecting a running test browser

Start the tests with `DEBUG_PORT` set, then run `inspect-browser.js` from a second terminal:

```bash
DEBUG_PORT=9222 PAUSE_ON_FAILURE=true npx cucumber-js --tags="@applicant:adult:self.deceased"
node behaviours/tests/utils/inspect-browser.js 9222 /tmp/inspect-browser
```

For each open page it prints the URL, title and an accessibility snapshot, and saves a full-page screenshot. It doesn't navigate or click, and it leaves the test browser running.

When the UI tests run in CI on pull requests, use dedicated test-only accounts and data, and don't check out and run untrusted pull-request code in a privileged `pull_request_target` workflow, because it could read CI secrets.

### Exploring the service outside a test run

`debug-browser.js` starts a standalone browser exposed over the DevTools Protocol. It's useful for attaching a tool such as the Playwright MCP server (`--cdp-endpoint http://localhost:9222`):

```bash
node behaviours/tests/utils/debug-browser.js [port] [startUrl]
```

For example, on a network that re-signs TLS traffic:

```bash
IGNORE_HTTPS_ERRORS=true node behaviours/tests/utils/debug-browser.js 9222
```

The port defaults to `9222` and the start URL defaults to the dev service's `/apply/start-or-resume` page. It runs headless by default. Set `HEADLESS=false` to show the window, which on WSL needs [WSLg](https://github.com/microsoft/wslg). Press Ctrl+C to close it. `IGNORE_HTTPS_ERRORS` works here too.

Only use the debugging port locally. Anything that can connect to it has full control of the browser, including any signed-in session, and that includes other users and processes on the same machine, so don't use it on shared hosts. Only one browser can listen on a port at a time: if the port is already in use, for example because `debug-browser.js` is still running, close the other browser or choose a different port.

## Editing feature files using VS Code and Git

### Local VS Code setup

We recommend using the [Cucumber (Gherkin) Full Support extension for VS Code](https://marketplace.visualstudio.com/items?itemName=alexkrechik.cucumberautocomplete). Upon downloading the repository and opening it for the first time in VS code a prompt should appear to install recommended extensions in the bottom right of the screen:

![An image of an install button for the cucumber extension](./images/install-recommended.PNG)

Alternatively, open the extensions panel, search for Cucumber and install 'Cucumber (Gherkin) Full Support':

![An image of the cucumber extension in the VS code extension panel](./images/cucumber-extension.PNG)

This extension highlights mistyped steps and provides auto-complete when writing new steps.

### Editing files and committing changes to Github

If editing locally, first open the git folder in VS Code. This can be done by opening VS Code and selecting "File > Open Folder..."

Before making any changes make sure you have the latest version of everything. To do this open the source control panel, click the three dots in the top right and select "Checkout to...". Select "Main" from the list that appears.

![An image of the VS Code source control checkout option](./images/checkout.PNG)

Then, click the same three dots and select "Pull".

![An image of the VS Code source control pull option](./images/pull.PNG)

These two steps ensure you have the latest versions of all the files. Once this has been done you can create a new branch. This allows you to edit the files without changing their main version. To do this, click the three dots in the source control panel and select "Branch > Create Branch...".

![An image of the VS Code source control create branch option](./images/create-branch.PNG)

A textbox will appear where you can name your branch. Branch names should be all lower case with no spaces in them, e.g. example-branch. Once your branch has been created you can edit any files.

After editing and saving the desired files open the source control panel in VS code. A list of edited files will appear. Click the + icon next to the files you want to commit and they will be marked as staged changes. Add a message to the textbox at the top and click the drop down arrow next to the commit button. Select "Commit & Create Pull Request" and the branch will be pushed up to github where it can be reviewed and merged.

![An image of the VS Code source control commit and create pull request option](./images/pr.PNG)

If you wish to make any more changes after creating the pull request, repeat the above to add the changes but select "Commit & Push" instead. This will push the new changes to the existing pull request.

![An image of the VS Code source control commit and push option](./images/push.PNG)
