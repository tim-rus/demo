**skills:**
- use `caveman`
- use `caveman-commit` for git messages
- use `ponytail` for code

use widget for questions

**git:**
- commit small, commit often: try to commit every step of the way, for the rollback's simplicity; each commit should be as atomic as possible
- message format: `[ai] <type><optional (scope)><"!" for breaking changes>: <description>` (example: `[ai] feat(core)!: auth middleware`)

**docs:**
- ./README.md is for humans
- ./docs/* is primarily for ai-agents

**tools**
- when using shadcn via cli - use "ipv4 first" setting

**restrictions:**
- do not scan (you can read when asked) and do not edit ./prompts/*
- do not scan and do not edit ./NOTES.md
- do not edit ./AGENTS.md
- do not delete branches unless asked

**read in order**:
- DEVLOG.md
- docs/ starting w/ index.md
