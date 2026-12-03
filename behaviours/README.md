# Gherkin-Cucumber-Playwright Journey tests

## Getting started

Read the docs [Cucumber-js](https://github.com/cucumber/cucumber-js/blob/main/docs/installation.md)

Configuration for the cucumber test runner is found in

-   `../cucumber.json`

Secrets for one login authentication tests in the browser must be provided in `./env/default/test.secrets.js`. Use `./env/default/test.secrets.default.js` as the template.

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

## Debugging browser tests

These options apply when the target is `cw`. They are set as environment variables for a single run, not in `cucumber.json`, so they can't be committed by accident. All of them are off by default. Run the commands from the repository root.

| Variable                   | Default | What it does                                                                                                                                                 |
| -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PAUSE_ON_FAILURE`         | off     | Set to `true` to keep the browser open after the first failed scenario so you can inspect it. Ignored when `CI=true`, which GitHub Actions sets automatically. |
| `PAUSE_ON_FAILURE_MINUTES` | `10`    | How long to pause before the run continues. Press Ctrl+C to end the run sooner.                                                                              |
| `DEBUG_PORT`               | not set | Exposes the test browser over the Chrome DevTools Protocol on this port, for example `9222`.                                                                 |
| `IGNORE_HTTPS_ERRORS`      | off     | Set to `true` on networks that re-sign TLS traffic, such as a corporate firewall. Don't use it otherwise.                                                    |

The start of each `cw` run logs whether pause on failure is on, and its timeout.

Pause on the first failure for up to 5 minutes:

```bash
PAUSE_ON_FAILURE=true PAUSE_ON_FAILURE_MINUTES=5 npx cucumber-js --tags="@applicant:adult:self.deceased"
```

To watch the browser, set `headless` to `false` in `cucumber.json` for your local run and don't commit that change. In headless mode, use `DEBUG_PORT` with `inspect-browser.js` instead.

### Inspecting a running test browser

Start the tests with `DEBUG_PORT` set, then run `inspect-browser.js` from a second terminal:

```bash
DEBUG_PORT=9222 PAUSE_ON_FAILURE=true npx cucumber-js --tags="@applicant:adult:self.deceased"
node behaviours/tests/utils/inspect-browser.js 9222 /tmp/inspect-browser
```

For each open page it prints the URL, title and an accessibility snapshot, and saves a full-page screenshot. It doesn't navigate or click, and it leaves the test browser running.

### Exploring the service outside a test run

`debug-browser.js` starts a standalone browser exposed over the DevTools Protocol. It's useful for attaching a tool such as the Playwright MCP server (`--cdp-endpoint http://localhost:9222`):

```bash
node behaviours/tests/utils/debug-browser.js [port] [startUrl]
```

The port defaults to `9222` and the start URL defaults to the dev service's `/apply/start-or-resume` page. It runs headless by default. Set `HEADLESS=false` to show the window, which on WSL needs WSLg. Press Ctrl+C to close it. `IGNORE_HTTPS_ERRORS` works here too.

Only use the debugging port locally. Anything that can connect to it has full control of the browser, including any signed-in session.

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
