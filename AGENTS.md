# Agent notes

- The plan lives in `docs/plan/`. Start with `00-context.md`, then do your step's file. Vocabulary is in `docs/GLOSSARY.md`; use its terms in code names and docs.
- One userscript file, `overleaf-vim.user.js`. No dependencies and no build step.
- **TDD:** write a failing `node --test` test, make it pass, then refactor. Logic goes in pure functions. DOM glue stays thin and is checked by hand against the step's checklist. Run the tests with `node --test`.
- When you change the Keymap, update `README.md` in the same commit. A test enforces that the two match.
- At the end of a step, fill in its `## Outcome` section: facts you found on live Overleaf, deviations from the plan, and unchecked checklist items.
- Commits use Conventional Commits and end with this trailer (put your own model ID in the parentheses):

  ```
  Co-authored-by: opencode (claude-opus-5-5) <opencode-agent[bot]@users.noreply.github.com>
  ```
