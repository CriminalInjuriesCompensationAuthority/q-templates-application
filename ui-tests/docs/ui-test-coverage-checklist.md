# CW (UI) test coverage checklist

Goal: a small, fast UI suite that gives confidence the web app works end to end. Routing correctness is already proven by the router suite (22,552 scenarios, 89% source/target pair coverage, all passing).

Sources inventoried: `q-templates-application/dist/template.json` (v12.4.11, 213 sections) and `cica-apply-web` (`questionnaire/questionnaireUISchema.js`, `src/modules`, route files).

## 1. UI components (cover each at least once)

| Component | Template usage | Example section | Notes |
|---|---|---|---|
| Radios, string options | 18 sections | `p-applicant-who-are-you-applying-for` | |
| Radios, yes/no (boolean `oneOf`) | 57 sections | `p-applicant-are-you-18-or-over` | |
| Conditional reveal (radio shows nested field) | 43 `conditionalComponentMap` entries | `p-applicant-contact-preference` (email/phone) | Assert the nested field appears and is submitted |
| Checkboxes (array) | 43 sections | `p-applicant-physical-injury` | Multi-select, including the injury picker hierarchy |
| Text input | 86 fields | `p-applicant-enter-your-name` | |
| Textarea (long string) | 9 fields | `p-applicant-affect-on-daily-life-dmi` | Check the character count if rendered |
| Email input (`format=email`) | 6 | `p-applicant-enter-your-email-address` | |
| Phone input (`mobile-uk` / `global-mobile`) | 6 | `p-applicant-enter-your-telephone-number` | |
| Full date (day/month/year) | 7 date fields total | `p--when-was-the-crime-reported-to-police` | |
| Partial date (month/year, `dateParts.day=false`) | at least 2 | `p-applicant-when-did-the-crime-start` | |
| Autocomplete (police force, long `oneOf`) | 1 | `p--which-police-force-is-investigating-the-crime` | JS-enhanced `src/modules/autocomplete` |
| Postcode lookup and address select | 12 postcode refs | `p-applicant-enter-your-address` | `/address-finder/postcode` integration, plus manual entry fallback |
| Content-only / information pages | 78 sections | `p--context-*` pages | One is enough |
| Details component | various | | Already opened by `openDetailsComponent` |
| Task list and task statuses | 1 | `p-task-list` | Status changes after a task is completed |
| Check your answers, including "change" links | 1 | `p--check-your-answers` | Change an answer, then return |
| Declaration | 12 variants | `p-applicant-declaration` | One variant is enough for the UI |
| Confirmation | 1 | `p--confirmation` | Renders `/answers/system/case-reference` |

## 2. Integration points

| Flow | Route(s) | Assert |
|---|---|---|
| Start a new application | `/apply/start-or-resume`, then `/apply/landing-page`, then `/apply/start` | DCS creates the questionnaire and you land on the first section |
| Resume | `/apply/start-or-resume` (resume), `/apply/resume/:id` | Returns to the last section with answers kept |
| Back navigation | `/apply/previous/:section` | Previous page with answers prefilled |
| Postcode lookup | `/address-finder/postcode` | Addresses returned and fields populated |
| Submit | declaration, then `onSubmit` (`generateReferenceNumber`, `transformAndUpload`, ...) | Confirmation page shows a case reference matching the expected format |
| Application summary download | `/apply/application-summary`, `/download` | Response returned (PDF/HTML) |
| Session keep-alive / timeout modal | `/session/keep-alive`, `src/modules/modal-timeout` | Modal appears and extending the session works |
| Feature-flag template versions | `featureFlags` cookie | Only if non-latest versions need covering |

## 3. GOV.UK One Login

| Flow | Existing coverage | Assert |
|---|---|---|
| Sign in (email, password, TOTP) | `cwStepFunctions` (`signIn`, `enterOneLogin*`, `enterSecurityCode`) | Returns to the service signed in |
| Signed-in start, then sign out, then resume from the dashboard | `feature_files/authentication/authenticated/*` | Dashboard lists the in-progress application |
| Sign-in prompts and redirects (referrer, context page, hyperlink) | `feature_files/authentication/unauthenticated/*` (7 files) | Pick 1 or 2. The rest are routing variations |

## 4. Validation (light)

182 sections define `errorMessage`s. The rules are schema-driven and the same engine applies them everywhere, so one case per component type is enough:

- Required radio left empty
- Invalid email, invalid phone
- Invalid or future date, and an invalid partial date
- Required checkbox group left empty

For each, assert the GOV.UK error summary is shown, the inline message is correct, the error link focuses the field, and the page title gets the "Error:" prefix.

## 5. Cross-cutting

- Cookie banner: accept, reject, and the preference persisting (`cookie-banner`, `cookie-preference`, `/cookies`)
- Analytics only loads after consent (GA modules)
- One Login service header (`govuk-one-login-service-header`)
- Links that open in a new window (`new-window-anchors`)
- Static pages render: `/contact-us`, `/accessibility-statement`, `/police-forces`
- Optional: an accessibility scan (`@axe-core/playwright`) on each page visited. This is cheap once the journeys exist. It doesn't replace manual a11y testing.

## 6. Proposed journeys (draft)

| # | Journey | Covers |
|---|---|---|
| J1 | Applicant, adult, myself, unauthenticated, full submit | Most components, postcode lookup, check your answers and change link, declaration, confirmation with case reference, summary download |
| J2 | Rep (solicitor), child applicant | Rep-specific pages, conditional reveals, partial dates, autocomplete |
| J3 | Signed in via One Login: start, sign out, resume from dashboard, submit | One Login, resume, dashboard |
| J4 | Validation sweep | One invalid submission per component type |
| J5 | Cross-cutting | Cookies, back navigation, keep-alive modal, static pages |

The aim is to cover every row in sections 1 to 3. The exact journey split doesn't matter.

## 7. Measuring coverage

Add a UI coverage tracker: during the run, record each component type and section ID rendered. At the end, compare against the inventory above, in the same way as the router `stateTracker`. This makes "do we cover every component" measurable, not something we have to trust.

## 8. Tooling

- `@playwright/test` is already a dependency (`^1.51.1`, installed 1.64.1), so Playwright's test agents (v1.56+) are available through `npx playwright init-agents`.
- Suggested workflow: point the planner at dev with this checklist as the seed, review the plan, generate `@playwright/test` specs into a new `ui-tests/` folder, and review healer fixes as PRs.
- Keep the Cucumber router suite as the exhaustive routing check, and retire the cw target from the large feature-file runs.

## Open questions

1. Is submitting real applications to dev acceptable? Are they cleaned up or flagged as test data?
2. Should the suite cover only the latest template, or also non-latest versions via feature flags?
3. Where should it run: dev only, or also against a locally run stack in CI (the `behaviour-tests-in-ci-plan.md` plan)?
4. Is there a dedicated One Login test account for CI? The current one comes from `test.secrets.js`.
5. Is there an expected case reference format to assert against, beyond "present"?

## 9. Planner findings: dev, 2 December 2026

I explored dev through the Playwright MCP (`--cdp-endpoint`), unauthenticated, as far as the "Your details" task. I didn't submit anything.

### Confirmed against the checklist

| Checklist item | Result | Notes for test authors |
|---|---|---|
| Start, landing page, `/apply/start` | Works | Landing page Continue creates the questionnaire and redirects to `applicant-who-are-you-applying-for` |
| Radios, string and yes/no | Works | Stable ids: `#q-<question>`, `#q-<question>-2` and so on. Labels are unique within `main` |
| Details component | Present | e.g. "I do not know if the crime was reported to the police" |
| Information-only page | Works | `info-context-crime-ref-no` shows "This page is for information and requires no action" |
| Text inputs with `autocomplete` | Works | Name page: `honorific-prefix`, `given-name`, `family-name` |
| Conditional reveal | Works | "Known by other names", Yes reveals a text box. Contact preference, Email reveals `#q-applicant-enter-your-email-address` |
| Validation pattern | Works | "There is a problem" summary, inline "Error:" message, "Error:" title prefix, summary link moves focus to the field, invalid value kept |
| Validation inside a conditional reveal | Works | Empty revealed field is flagged inside the reveal |
| Email format | Works | "Enter an email address in the correct format, like name@example.com" |
| Phone format | Works | "Enter a mobile phone number between 8 and 20 digits long" |
| Postcode lookup | Works | `GET /address-finder/postcode?postcode=…` returns 200. A "Select an address" combobox fills the address fields |
| Back navigation | Works | "Previous page" goes to `/apply/previous/<section>` with answers prefilled |
| Task list | Works | Statuses are "Completed", "Incomplete" and "Cannot start yet". Crime, injuries and check-your-answers tasks are locked at first |
| Session timeout modal | In the DOM | `#govuk-modal-session-timing-out` with "Continue application". Not triggered, since that needs about 30 minutes or a clock override |
| Cookie banner and analytics | Works | Before consent, `gtag/js` loads but sends no `g/collect` hits. After "Accept all cookies", `page_view` hits are sent. The banner uses a custom `cookie-banner__message` class, so target it by role or text |
| Static pages | 200 | `/cookies`, `/police-forces`, `/accessibility-statement`. `/contact-us` redirects off-site. An unknown `/apply/*` path returns the 404 page |
| `/account/dashboard` unauthenticated | Redirects | To sign-in, as expected |

### Not in the checklist (added)

- **In-journey One Login prompt** (`info-new-application`): choose between "Create or sign in to a One Login account" and "Continue an application without creating an account". Every journey passes through it.
- **Task list sign-in link**: "create a GOV.UK One Login" goes to `/account/sign-in`.
- **Owner origin** (`questionnaire/utils/getOwnerOrigin`): requests from `CW_INTERNAL_IP` are tagged `telephone`, everything else `web` or `dashboard`. Runs from the CICA network create telephone-origin applications. CI runners would create web-origin ones, and the confirmation content may differ between them.

### Issues found (to raise)

1. **Postcode lookup can fill an invalid address.** For `SW1A 2AA` the lookup puts "PRIME MINISTER & FIRST LORD OF THE TREASURY" (43 characters) in address line 1. The schema then rejects it with "First line of address must be 32 characters or less". A user who picks a looked-up address can be blocked by data the service filled in. The lookup should put organisation names elsewhere or shorten them, or the limit should be raised.
2. **Future date of birth accepted.** `01/01/2099` passed on `applicant-enter-your-date-of-birth`, after "Are you 18 or over?" was answered Yes. Check whether this is validated later or is a missing schema rule.
3. **Generic page titles on static pages.** `/cookies`, `/police-forces` and `/accessibility-statement` all have the title "Claim criminal injuries compensation - GOV.UK". Titles should identify the page (WCAG 2.4.2).
4. **`/apply/application-summary` returns 404** when there's no submitted application. This is probably expected, but confirm the intended behaviour before writing the summary-download test.

### Not yet explored

These were behind locked tasks, or need sign-in or submission:

- Police-force autocomplete, crime location, partial (month/year) dates: "About the crime" task
- Injury checkbox hierarchy and textareas: injury tasks
- Check your answers and change links, declaration, confirmation with case reference
- Resume, dashboard and One Login sign-in (the Cucumber authentication journey now passes these, including the passkey and terms interstitials)

### Tooling notes

- The MCP writes snapshots to `.playwright-mcp/` in the first workspace folder, which is currently `cica-devsecops-workflows`. Add `--output-dir /tmp/playwright-mcp` to the MCP args to keep repos clean.
- `behaviours/tests/utils/debug-browser.js` starts a standalone CDP browser for exploration (headless by default, `HEADLESS=false` to show the window). `inspect-browser.js` gives a read-only snapshot.
