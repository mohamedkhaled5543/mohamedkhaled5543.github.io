# Mohamed Khaled Eissa | AI Engineer

Portfolio for Mohamed Khaled Eissa: <https://mohamedkhaled5543.github.io/>

A static site with an interactive layer on top: an animated hero, a project explorer with per-project detail views and architecture diagrams, a skills map, a working terminal, and a dashboard fed by the GitHub API. No frameworks, no runtime dependencies, no build server. GitHub Pages serves the repository root.

## How it is built

```
portfolio.json             single source of truth: every word, project, skill and number
build.mjs                  renders portfolio.json into index.html (Node, no dependencies)
fetch-github.mjs           refreshes github.json from the GitHub REST API
styles.css                 design system
app.js                     hero canvas, project explorer, diagrams, terminal, skills, dashboard
github.json                generated snapshot read by the dashboard
index.html                 generated. Do not hand-edit; edit the JSON and rebuild.
.github/workflows/update-github-data.yml   scheduled data refresh
```

Build:

```bash
node build.mjs              # production
node build.mjs --preview    # staging: adds noindex and a preview banner
```

The same build works at the domain root and under a subpath, because every asset path is relative.

## Editing content

Everything a visitor reads comes from `portfolio.json`:

- `profile`, `stats`, `about`, `contact` for the identity blocks.
- `projects` for the explorer. Each entry has `categories` (used by the filters), `tech`, `repo`, and the detail fields `problem`, `solution`, `implementation`, `challenges`, `results`. Sections with no content are not rendered, so an unverified field stays empty instead of being invented.
- `diagrams` for the architecture views. Nodes and edges only; layout is computed in the browser.
- `skills`, `skillCategories` for the skills map. `level` is one of `core`, `working`, `learning`.
- `experience`, `library`, `learning` for the timeline, the ML/NLP library and the dashboard.

After editing, run `node build.mjs` and commit both the JSON and the regenerated `index.html`.

## Automation

`.github/workflows/update-github-data.yml` runs daily at 04:17 UTC, and whenever `fetch-github.mjs` or the workflow itself changes. It fetches the public repositories, validates the result, writes `github.json`, rebuilds the page and commits as `github-actions[bot]` when anything changed. GitHub Pages then republishes automatically. The workflow also declares `workflow_dispatch` and a `repository_dispatch` hook.

To trigger it the moment a repository changes, add a webhook on the source repository pointing at:

```
https://api.github.com/repos/mohamedkhaled5543/mohamedkhaled5543.github.io/dispatches
```

with the payload `{"event_type":"repo-updated"}` and a token that has access to this repository.

The dashboard reads `github.json` first, falls back to the live GitHub API, and shows an explicit error state if both fail. It never displays a number that was not fetched.

## Content boundaries

- No invented metrics. Numbers on this page come from the owner's own project records, his CV, or the GitHub API.
- The E-Commerce API is a four-member team project and is labelled as such.
- Hotel operations is deterministic business-rule automation, not an AI payment system.
- Only completed projects are listed.
- Skill levels are `core`, `working` and `learning`, not percentage scores.

## Local preview

```bash
python3 -m http.server 8000
```

then open <http://localhost:8000>.

## Contact

- Email: mohamedeissa651@gmail.com
- GitHub: <https://github.com/mohamedkhaled5543>
- LinkedIn: <https://www.linkedin.com/in/mkhaled-ai>
