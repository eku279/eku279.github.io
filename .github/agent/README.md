# The mistake-report agent

When someone taps "Write on GitHub" under "Found a mistake?" and sends a report, Claude reads it, looks at the page and prepares a correction. **Nothing goes on the site until Edison approves it** with *Merge pull request*. Reports sent on Instagram don't come here; to pass one on, open an issue with the same words.

It isn't running all the time: a new report wakes it, on GitHub's computers. The workflow is `.github/workflows/mistakes.yml`.

| Step | What happens | What it can do |
|---|---|---|
| look | Claude reads the report and edits a copy of the page | Read and edit files. No commands, no internet, no right to publish |
| check | `agent.py` refuses code, new links, new files and large changes; the copied files are rebuilt; links are checked | Nothing to publish with, no key |
| tell | Opens a pull request and answers the report | Write to GitHub, but runs nothing that the change touched |

- **What Claude is told:** `rules.md`. Teaching, phone numbers, laws, payments, medical advice and wishes always go to Edison.
- **The public answer** to a visitor is a fixed text in Ukrainian, English or Chinese that says an AI read the report. The note for Edison is Claude's own words, without links.
- **Limits:** 8 reports a day, 3 from one person (`A_DAY`, `EACH` in `agent.py`); Edison's own don't count. A report over the limit stays open for him.
- **Key:** the secret `CLAUDE_CODE_OAUTH_TOKEN` (Settings, Secrets and variables, Actions). `claude setup-token` makes it, and it lasts one year. It uses Edison's Claude plan. Without it the agent sleeps.
- **Start it again or by hand:** Actions, Mistake reports, Run workflow, with the number of the report.
- **Switch it off:** Actions, Mistake reports, the ··· menu, Disable workflow.
- **After changing `agent.py`:** `python3 .github/agent/test_agent.py`
