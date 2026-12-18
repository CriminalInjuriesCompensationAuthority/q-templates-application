# UI tests: why not feature files (yet), and how we could

## Where we are
- **Router suite** (`behaviours/`, Cucumber feature files) stays as the full routing check. Only the browser (`cw`) runs of it are being dropped.
- **UI suite** (`ui-tests/`, `@playwright/test`) is new and small. It covers each rendered component and integration point once.
- Journeys are JS data arrays (e.g. `applicant-adult-email.js`). The same data runs in the browser and, under jest, through q-router.

## Why we didn't start with feature files
1. **The problem wasn't Gherkin.** The old browser runs were slow and fragile because of their volume, chained scenarios and generic steps. A change of syntax doesn't fix any of those.
2. **We already had "Cucumber + Playwright".** That's this repo's current setup (and LAA's). With Cucumber as the runner we lose Playwright's traces, retries, parallel workers and HTML report.
3. **Playwright tooling.** Its planner, generator and healer agents output `@playwright/test` specs, not Cucumber steps.
4. **Getting the suite working came first.** Plain data plus one runner was the quickest way to prove the journeys and the q-router drift check.

## How we could use feature files
Use **playwright-bdd**, already used elsewhere in the MoJ org. It compiles `.feature` files into Playwright specs, so we keep the Playwright runner and its features.

```gherkin
@ui @journey
Feature: J1 Adult applicant, email contact

  Scenario: Complete an application
    Given I start a new application
    When I complete these pages:
      | page                                 | question                             | answer |
      | p-applicant-who-are-you-applying-for | q-applicant-who-are-you-applying-for | myself |
      | p-applicant-are-you-18-or-over       | q-applicant-are-you-18-or-over       | true   |
    Then the task "t-about-application" is completed
```

Rules to keep:
- **One scenario per journey.** No state shared between scenarios.
- **Specific steps for component checks.** For example "the email field is revealed" or "focus moves to the field in error", not "answers X to Y".
- **One source of data, checked twice.** The jest check parses the same `.feature` files (`@cucumber/gherkin`) and walks them through q-router.
- **Placeholders for dynamic values.** For example `{daysAgo:30}`, resolved in the step definitions.

Costs: a `bddgen` step before each run, a layer of step definitions to maintain, and longer journey files than the arrays.

## Proposed next step
Proof of concept: convert J1 to a feature file with playwright-bdd and run it, with its report, alongside the current setup. Then decide as a team.
