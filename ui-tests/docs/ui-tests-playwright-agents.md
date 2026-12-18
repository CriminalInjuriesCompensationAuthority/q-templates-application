# UI tests: Playwright test agents (future enhancement)

Status: deferred. Not part of the current UI test work.

## What they are
Playwright (v1.56 and later) ships three test agents, set up with `npx playwright init-agents`:
- **Planner** explores the service and writes a test plan in Markdown.
- **Generator** turns a plan into `@playwright/test` specs, checking selectors against the live page as it goes.
- **Healer** runs a failing test, works out why it failed, and proposes a fix.

They drive their own browser through the Playwright MCP server. `@playwright/test` is already a dependency here, so nothing new needs installing.

## Setting up the Playwright MCP
The MCP is configured per developer in the editor. Nothing in the repositories installs or configures it. It is only needed for the agents above, or to attach to a running test (see [Attaching the Playwright MCP](../README.md#attaching-the-playwright-mcp-or-inspect-browserjs-to-a-running-test)).

Add a `playwright` server to your MCP config:
- **VS Code:** `.vscode/mcp.json` in a workspace, or the user-level file opened by the **MCP: Open User Configuration** command.
- **Kiro:** `.kiro/settings/mcp.json` in a workspace, or `~/.kiro/settings/mcp.json` for all workspaces.

VS Code uses a `servers` key:

```json
{
  "servers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--output-dir", "/tmp/playwright-mcp"]
    }
  }
}
```

Kiro uses the same entry under `mcpServers` instead of `servers`.

Options worth knowing:
- `--output-dir /tmp/playwright-mcp` keeps snapshots out of your repositories. Without it the MCP writes `.playwright-mcp/` in the first workspace folder, and none of our repositories ignore that folder. This only affects your machine.
- `--cdp-endpoint http://localhost:9222` attaches the MCP to a browser you've already started with `DEBUG_PORT` or `debug-browser.js`, instead of launching its own. Use it for debugging only, not for agent runs. The CI guard refuses `DEBUG_PORT` in CI.

Restart or reconnect the server after changing the config, then check that the `playwright` tools appear in the editor's tool list.

## Why we're deferring them
1. **The suite is new.** We want the journeys, helpers and conventions to settle before generating tests on top of them.
2. **Coverage gaps come first.** One Login (J3), the validation sweep (J4) and the cross-cutting checks (J5) are the priority. See the [coverage checklist](./ui-test-coverage-checklist.md).
3. **We have a working debugging setup.** `DEBUG_PORT` lets the MCP (`--cdp-endpoint`) or `inspect-browser.js` attach to a running test. Playwright's `--ui`, `--debug` and trace viewer cover stepping through tests. See [Debugging the UI tests](../README.md#debugging-the-ui-tests).
4. **Unproven on our journeys.** We don't yet know how the healer copes with a journey that is around two minutes long and runs against a shared dev environment.

## What we'd want from them
- **Planner:** turn the open checklist rows into draft plans, using the checklist as its seed.
- **Generator:** draft new journeys in our existing format (data file plus `*.e2e.js`), not free-form specs. This probably needs a prompt or seed test that shows the format.
- **Healer:** triage selector or wording breaks after a cica-apply-web change. Its fixes would be reviewed as pull requests, never applied automatically.

## Things to settle before adopting
- Where the agent definitions live, and whether they're committed.
- Which environment the agents may run against, and how often, since every completed journey submits an application to dev.
- Whether to commit a shared MCP config. For now each developer sets `--output-dir` themselves (see [Setting up the Playwright MCP](#setting-up-the-playwright-mcp)).
- Whether the healer may run with the CI guard's local-only options (`DEBUG_PORT`, `IGNORE_HTTPS_ERRORS`). It shouldn't in CI.

## Proposed next step
Once J3 to J5 exist, run a time-boxed trial: let the healer fix a deliberately broken selector in J1, and let the generator draft one checklist row. Then decide as a team.
