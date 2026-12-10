<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project rules

Stack: Next.js 16 App Router, React 19, Chakra UI 3, Jest. Checks: `npm run type-check`, `npm run lint`, `npm test`.

- Before using a Next or Chakra API, read the installed docs (`node_modules/next/dist/docs/`, or the Chakra UI MCP).
- Use camelCase. UI copy is Dutch.
- Do not commit, push, or switch branches unless asked.
- Do not edit translation JSON.
- Leave the Next.js block above unchanged.

Agent workflow (Claude Code): see `CLAUDE.md`. Subagents live in `.claude/agents/`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
