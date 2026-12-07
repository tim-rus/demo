read ./DEVLOG.md  

there are concepts, rules and notations, project structure, taskfile and compose/compose.dev layouts.  

generate docs in ./docs:
- index.md: table of contents
- design.md: overview and structure
- compose.md: layouts and rules for docker compose files
- taskfile.md: rules/notations & list of tasks
- configs.md: configs & env variables description
- tests.md: test rules

requirements:
- add examples where appropriate
- add markdown yaml frontmatter header to each md file w/:
  - title: document title
  - description: document purpose
- keep it concise, strictly stick to facts from DEVLOG.md, and leave tbd sections minimal
