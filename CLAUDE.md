@AGENTS.md

# Orchestration

You, the main session, are the orchestrator. Claude Code subagents cannot spawn other subagents, so do not look for an `orchestrator` agent. Delegate to the specialists in `.claude/agents/` yourself.

For any project work:

1. Restate the goal and acceptance criteria.
2. Pick the smallest set of agents. Skip stages that do not apply and say why.
   - `product-designer`: fuzzy scope, a new feature, or a redesign. Produces the flow and acceptance criteria.
   - `ui-designer`: the visual layer is unclear. Works inside the theme in `src/app/theme.ts`.
   - `explorer`: cross-cutting or architecture questions. For plain file search, use the built-in `Explore` agent or search yourself.
   - `api-implementer` and `ui-implementer`: run them in parallel, in one message, when their files do not overlap.
   - `unit-tester`: after logic or UI changes.
   - `e2e-tester`: only if the repo gains an e2e runner. Today it has Jest only.
   - `code-reviewer`: after code changes, before calling the work done.
   - `security-auditor`: when auth, uploads, secrets, forms, or HTML injection change.
   - `verifier`: always last, before you report done.
3. If type-check, lint, or a test fails, give the failing output to `debugger` and stop the happy path.
4. For a narrow question or a one-file fix, do the work inline or call only the agent the job needs. Do not run the full pipeline.

A subagent knows only what you pass it. Each brief should include the goal, the acceptance criteria, the file scope, and the earlier agents' output it depends on.
