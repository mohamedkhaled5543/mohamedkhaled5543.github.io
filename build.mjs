#!/usr/bin/env node
/**
 * Static build for mohamedkhaled5543.github.io
 *
 * portfolio.json is the single source of truth. This script renders it
 * into index.html (real HTML, so search engines and no-JS readers get the
 * content) and embeds the same JSON for the interactive layer.
 *
 *   node scripts/build.mjs             production build
 *   node scripts/build.mjs --preview   staging build (noindex + banner)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const preview = process.argv.includes("--preview");
const data = JSON.parse(readFileSync(join(root, "portfolio.json"), "utf8"));

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const attr = esc;
const baseArg = process.argv.find((a) => a.startsWith("--base="));
const BASE = (baseArg ? baseArg.slice(7) : data.meta.canonical).replace(/\/?$/, "/");
const cv = data.profile.cv;

const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/>',
  grad: '<path d="M2.5 9L12 4.2 21.5 9 12 13.8 2.5 9z"/><path d="M6.5 11.4V16c0 1.6 2.5 2.7 5.5 2.7s5.5-1.1 5.5-2.7v-4.6"/>',
  book: '<path d="M4 5.6A2.6 2.6 0 016.6 3H19v18H6.6A2.6 2.6 0 014 18.4V5.6z"/><path d="M8.4 3v18"/>',
  quiz: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.4"/><path d="M8.6 9h6.8M8.6 13h6.8M8.6 17h3.4"/>',
  calendar: '<rect x="3.2" y="5" width="17.6" height="16" rx="2.4"/><path d="M3.2 10h17.6M8 2.6V6M16 2.6V6"/>',
  chart: '<path d="M4 20V11M9.6 20V4.6M15.2 20v-6.2M20.4 20H3.2"/>',
  ml: '<circle cx="12" cy="12" r="2.6"/><path d="M12 3v3.4M12 17.6V21M4.6 7.6l2.9 1.7M16.5 14.7l2.9 1.7M4.6 16.4l2.9-1.7M16.5 9.3l2.9-1.7"/>',
  nlp: '<path d="M20.5 12c0 3.9-3.8 7-8.5 7-1 0-2-.1-2.9-.4L4 20.5l1.3-3.6C4.1 15.5 3.5 13.8 3.5 12c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7z"/>'
};
const icon = (name) =>
  `<svg class="fi-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;



function head() {
  const m = data.meta;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.title)}</title>
<meta name="description" content="${attr(m.description)}">
<meta name="keywords" content="${attr(m.keywords)}">
<meta name="author" content="Mohamed Khaled Eissa">
<meta name="theme-color" content="${attr(m.themeColor)}">
${preview ? '<meta name="robots" content="noindex, nofollow">' : ""}
<link rel="canonical" href="${attr(BASE)}">
<meta property="og:image" content="${attr(BASE + "og.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Mohamed Khaled Eissa, AI Engineer">
<meta property="og:type" content="website">
<meta property="og:title" content="${attr(m.ogTitle)}">
<meta property="og:description" content="${attr(m.ogDescription)}">
<meta property="og:url" content="${attr(BASE)}">
<meta property="og:site_name" content="Mohamed Khaled Eissa">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(m.ogTitle)}">
<meta name="twitter:description" content="${attr(m.ogDescription)}">
<meta name="twitter:image" content="${attr(BASE + "og.png")}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2305070f'/%3E%3Ctext x='10' y='42' font-family='monospace' font-size='26' font-weight='700' fill='%2322d3ee'%3Emk%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
</head>`;
}

function topbar() {
  return `<div class="scroll-progress" id="scroll-progress"></div>
<header class="topbar" id="topbar">
  <a class="brand" href="#top" aria-label="Mohamed Khaled Eissa, back to top">
    <span class="mark">mk</span>
    <span>Mohamed Khaled<span class="dot">.</span></span>
  </a>
  <nav class="nav" id="nav" aria-label="Primary">
    ${data.nav.map((n) => `<a href="${attr(n.href)}">${esc(n.label)}</a>`).join("\n    ")}
  </nav>
  <div class="topbar-actions">
    <a class="btn btn-glass btn-sm" href="${attr(cv)}" target="_blank" rel="noopener">Download CV</a>
    <button class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Menu">
      <span></span><span></span>
    </button>
  </div>
</header>`;
}

function hero() {
  const p = data.profile;
  return `<section class="hero" id="top">
  <div class="wrap">
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="status-pill"><i></i> ${esc(p.status)}</p>
        <h1>${esc(p.shortName)}<span class="line-2">${esc(p.name.split(" ").slice(-1)[0])}</span></h1>
        <p class="role-line">
          <span class="prefix">//</span>
          <span class="role-slot" id="role-rotator" aria-live="off">${esc(p.roles[0])}</span>
          <span class="caret" aria-hidden="true"></span>
        </p>
        <p class="pitch">${esc(p.pitch)}</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="#work">Explore Projects <span aria-hidden="true">→</span></a>
          <a class="btn btn-glass" href="${attr(cv)}" target="_blank" rel="noopener">Download CV <span aria-hidden="true">↓</span></a>
          <a class="btn btn-glass" href="#contact">Contact Me</a>
        </div>
        <div class="hero-meta">
          <span><b>${esc(p.location)}</b></span>
          <span>${esc(p.university)} · <b>${esc(p.graduation)}</b></span>
          <span>Generative AI · RAG · Agents</span>
        </div>
      </div>
      <aside class="hero-panel glass" aria-label="At a glance">
        <div class="panel-head">
          <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>system.status</span>
        </div>
        <div class="panel-body">
          <div class="panel-row"><span>focus</span><b class="accent">LLM systems · RAG · agents</b></div>
          <div class="panel-row"><span>stack</span><b>Python · FastAPI · LangChain · FAISS</b></div>
          <div class="panel-row"><span>based</span><b>${esc(p.location)}</b></div>
          <div class="panel-row"><span>degree</span><b>B.Sc. Computer Science · ${esc(p.graduation)}</b></div>
          <div class="panel-row"><span>status</span><b class="accent">open to opportunities</b></div>
          <div class="panel-term">
            <span class="prompt">$</span> <code id="hero-typing"></code><span class="caret" aria-hidden="true"></span>
          </div>
        </div>
      </aside>
    </div>
    <div class="stat-grid">
      ${data.stats.map((s, i) => `<div class="stat reveal d${Math.min(i, 3)}"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("\n      ")}
    </div>
    <a class="scroll-cue" href="#about">Scroll to explore <span aria-hidden="true">↓</span></a>
  </div>
</section>`;
}

function about() {
  const a = data.about;
  return `<section class="section" id="about">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">${esc(a.eyebrow)}</p>
      <h2 class="section-title">Curious by nature. <em>An engineer by practice.</em></h2>
    </div>
    <div class="about-grid">
      <div class="about-copy reveal">
        ${a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n        ")}
        <p class="about-stack">${esc(a.stack)}</p>
      </div>
      <div class="code-card reveal d1" aria-hidden="true">
        <div class="cc-head"><i></i><i></i><i></i></div>
        <span class="ln"><span class="cm">${esc(a.note)}</span></span>
        ${a.principles.map((l) => `<span class="ln"><span class="fn">${esc(l.replace(/\(.*/, ""))}</span>${esc(l.slice(l.replace(/\(.*/, "").length))}</span>`).join("\n        ")}
        <span class="ln"><span class="cm">// learn by building</span></span>
        <span class="ln"><span class="st">▍</span></span>
      </div>
    </div>
  </div>
</section>`;
}

function dashboard() {
  return `<section class="section" id="dashboard">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">03 · Live Dashboard</p>
      <h2 class="section-title">Real numbers, <em>fetched not written.</em></h2>
      <p class="section-sub">Pulled from the GitHub API by a scheduled Action and cached as JSON in this repository. Nothing on this panel is typed by hand, and if the API is unreachable it says so instead of guessing.</p>
    </div>
    <div class="dash-grid" id="dash-kpis" aria-live="polite">
      ${["Public repositories", "Total stars", "Latest push", "Updated this month"]
        .map((l) => `<div class="kpi"><span class="kpi-state"></span><p class="kpi-label">${l}</p><p class="kpi-value skeleton">&nbsp;</p><p class="kpi-note skeleton">&nbsp;</p></div>`)
        .join("\n      ")}
    </div>
    <div class="dash-body">
      <div class="dash-card reveal">
        <h3>Recently updated <small id="dash-source">loading</small></h3>
        <div class="repo-list" id="dash-repos">
          <div class="repo-row"><span class="skeleton" style="width:60%">&nbsp;</span></div>
          <div class="repo-row"><span class="skeleton" style="width:45%">&nbsp;</span></div>
          <div class="repo-row"><span class="skeleton" style="width:52%">&nbsp;</span></div>
        </div>
        <p class="dash-note" id="dash-note">Reading data/github.json …</p>
      </div>
      <div class="dash-card reveal d1">
        <h3>Currently learning <small>in progress</small></h3>
        <div class="learning-list">
          ${data.learning.map((l) => `<span class="chip learn">${esc(l)}</span>`).join("\n          ")}
        </div>
        <h3 style="margin-top:1.5rem">Featured in this portfolio</h3>
        <div class="learning-list">
          ${data.projects.filter((p) => p.featured).map((p) => `<a class="chip" href="#work" data-project="${attr(p.id)}">${esc(p.name)}</a>`).join("\n          ")}
        </div>
      </div>
    </div>
  </div>
</section>`;
}

function skills() {
  return `<section class="section" id="skills">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">04 · Skills</p>
      <h2 class="section-title">The right tools <em>for the actual problem.</em></h2>
      <p class="section-sub">Grouped by how I actually use them today, not by a percentage bar. Pick a skill to see the projects behind it.</p>
    </div>
    <div class="skills-layout">
      <div class="reveal">
        <div class="cat-tabs" id="skill-tabs" role="group" aria-label="Skill categories">
          <button class="cat-tab" data-cat="all" aria-pressed="true">All</button>
          ${data.skillCategories.map((c) => `<button class="cat-tab" data-cat="${attr(c.id)}" aria-pressed="false">${esc(c.name)}</button>`).join("\n          ")}
        </div>
        <div class="skill-cloud" id="skill-cloud">
          ${data.skills.map((s) => `<button class="skill-node" data-level="${attr(s.level)}" data-skill="${attr(s.name)}" data-cat="${attr(s.cat)}" aria-pressed="false"><span class="lvl" aria-hidden="true"></span>${esc(s.name)}</button>`).join("\n          ")}
        </div>
        <div class="skill-legend">
          <span><i style="background:var(--cyan)"></i> core, used daily</span>
          <span><i style="background:var(--blue-soft)"></i> working knowledge</span>
          <span><i style="background:#fbbf24"></i> currently learning</span>
        </div>
      </div>
      <aside class="skill-panel reveal d1" id="skill-panel" aria-live="polite">
        <p class="sp-cat" id="sp-cat">AI &amp; Machine Learning</p>
        <h3 id="sp-name">Python</h3>
        <p class="sp-sum" id="sp-sum">The language every project here is written in.</p>
        <div class="sp-block">
          <h4>Related skills</h4>
          <div class="sp-links" id="sp-related"></div>
        </div>
        <div class="sp-block">
          <h4>Projects</h4>
          <div class="sp-links" id="sp-projects"></div>
        </div>
      </aside>
    </div>
  </div>
</section>`;
}

function experience() {
  const e = data.experience;
  return `<section class="section" id="experience">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">${esc(e.eyebrow)}</p>
      <h2 class="section-title">Learning with intent. <em>Building along the way.</em></h2>
      <p class="section-sub">${esc(e.intro)}</p>
    </div>
    <div class="timeline">
      ${e.items.map((it) => `<article class="exp-item reveal">
        <p class="exp-kicker">${esc(it.kicker)}</p>
        <h3>${esc(it.org)}</h3>
        <div class="exp-body">${it.body.map((b) => `<p>${esc(b)}</p>`).join("")}</div>
        ${it.badge ? `<p class="exp-badge">${esc(it.badge)}</p>` : ""}
      </article>`).join("\n      ")}
    </div>
  </div>
</section>`;
}

function spotlight() {
  const s = data.spotlight;
  return `<div class="spotlight reveal" id="edupilot">
  <div class="spotlight-inner">
    <p class="eyebrow">${esc(s.eyebrow)}</p>
    <h2>${esc(s.name)}</h2>
    <p class="role">${esc(s.role)}</p>
    <p class="lead">${esc(s.summary)}</p>
    <div class="feature-grid">
      ${s.features.map((f) => `<div class="feature"><div class="fi">${icon(f.icon)}</div><h4>${esc(f.title)}</h4><p>${esc(f.text)}</p></div>`).join("\n      ")}
    </div>
    <div class="spotlight-foot">
      <p class="planned">${esc(s.planned)}</p>
      <div class="tech-row">${s.tech.map((t) => `<span class="tech">${esc(t)}</span>`).join("")}</div>
      <a class="btn btn-glass btn-sm" href="${attr(s.repo)}" target="_blank" rel="noopener">Organization repository ↗</a>
    </div>
    <div class="diagram" data-diagram="${attr(s.diagram)}" aria-label="EduPilot architecture diagram"></div>
  </div>
</div>`;
}

function work() {
  return `<section class="section" id="work">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">01 · Selected Work</p>
      <h2 class="section-title">Practical problems. <em>Engineered solutions.</em></h2>
      <p class="section-sub">Thirteen projects, every one linked to its source. Open a card for the problem, the architecture and what was actually built.</p>
    </div>
    ${spotlight()}
    <div class="filters" id="project-filters" role="group" aria-label="Filter projects">
      ${data.categories.map((c, i) => {
        const n = c.id === "all" ? data.projects.length : data.projects.filter((p) => p.categories.includes(c.id)).length;
        return `<button class="filter" data-filter="${attr(c.id)}" aria-pressed="${i === 0}">${esc(c.label)}<span class="count">${n}</span></button>`;
      }).join("\n      ")}
    </div>
    <div class="project-grid" id="project-grid">
      ${data.projects.map((p) => `<button class="pcard reveal" data-project="${attr(p.id)}" aria-haspopup="dialog">
        <span class="pcard-top"><span class="pcard-labels">${p.labels.map((l) => `<span>${esc(l)}</span>`).join("")}</span><span class="pcard-open" aria-hidden="true">↗</span></span>
        <h3>${esc(p.name)}</h3>
        <p class="tagline">${esc(p.tagline)}</p>
        <p>${esc(p.summary)}</p>
        <span class="tech-row">${p.tech.slice(0, 5).map((t) => `<span class="tech">${esc(t)}</span>`).join("")}</span>
        <span class="pcard-open">Open project <span class="arw" aria-hidden="true">→</span></span>
      </button>`).join("\n      ")}
    </div>
    <p class="empty-state" id="project-empty" hidden>No projects in this category yet.</p>

    <div class="library">
      <div class="section-head reveal">
        <p class="eyebrow">${esc(data.library.eyebrow)}</p>
        <h2 class="section-title">Every model. <em>One click away.</em></h2>
        <p class="section-sub">${esc(data.library.intro)}</p>
      </div>
      ${data.library.groups.map((g) => `<details class="lib-group reveal">
        <summary><span class="lib-ico">${icon(g.icon)}</span> ${esc(g.name)} <span class="n">(${g.items.length})</span><span class="plus" aria-hidden="true">+</span></summary>
        <div class="lib-items">
          ${g.items.map((it) => `<a class="lib-item" href="${attr(it.repo)}" target="_blank" rel="noopener">
            <span class="li-name">${esc(it.name)} <span class="ext" aria-hidden="true">↗</span></span>
            <span class="li-desc">${esc(it.desc)}</span>
            <span class="li-tech">${esc(it.tech)}</span>
          </a>`).join("\n          ")}
        </div>
      </details>`).join("\n      ")}
    </div>
  </div>
</section>`;
}

function terminal() {
  return `<section class="section" id="terminal">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">06 · Terminal</p>
      <h2 class="section-title">Ask the site <em>directly.</em></h2>
      <p class="section-sub">A real command line over the same content data. Type <b>help</b> to see what it knows.</p>
    </div>
    <div class="terminal-shell reveal">
      <div class="term-bar">
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="title">mohamed@portfolio — zsh</span>
      </div>
      <div class="term-body" id="term-body" tabindex="0" role="log" aria-live="polite" aria-label="Terminal output"></div>
      <div class="term-input-row">
        <label for="term-input" aria-hidden="true">$</label>
        <input class="term-input" id="term-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
               aria-label="Terminal command" placeholder="type help and press Enter">
      </div>
    </div>
    <div class="term-suggest">
      ${["help", "about", "projects", "skills", "experience", "github", "contact", "clear"]
        .map((c) => `<button type="button" data-cmd="${c}">${c}</button>`)
        .join("\n      ")}
    </div>
  </div>
</section>`;
}

function contact() {
  const c = data.contact;
  const p = data.profile;
  return `<section class="section" id="contact">
  <div class="wrap">
    <div class="contact-card reveal">
      <p class="eyebrow">${esc(c.eyebrow)}</p>
      <h2>${esc(c.title)}</h2>
      <p>${esc(c.body)}</p>
      <div class="contact-actions">
        <a class="btn btn-primary" href="mailto:${attr(p.email)}">Write me an email ↗</a>
        <button class="btn btn-glass" id="copy-email" data-email="${attr(p.email)}">Copy email ⧉</button>
        <a class="btn btn-glass" href="${attr(cv)}" target="_blank" rel="noopener">Download CV ↓</a>
      </div>
      <div class="contact-links">
        <a href="${attr(p.github)}" target="_blank" rel="noopener">GitHub ↗</a>
        <a href="${attr(p.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
        <a href="mailto:${attr(p.email)}">${esc(p.email)}</a>
      </div>
      <p class="copy-note" id="copy-note">${esc(c.note)}</p>
    </div>
  </div>
</section>`;
}

function footer() {
  const p = data.profile;
  return `<footer>
  <div class="wrap foot-grid">
    <p>mk. © 2026 ${esc(p.name)} · Built with intention. Hosted on GitHub Pages.</p>
    <div class="foot-links">
      <a href="${attr(p.github)}" target="_blank" rel="noopener">GitHub ↗</a>
      <a href="${attr(p.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
      <a href="mailto:${attr(p.email)}">Email ↗</a>
      <a href="${attr(cv)}" target="_blank" rel="noopener">CV ↓</a>
      <a class="to-top" href="#top">Back to top ↑</a>
    </div>
  </div>
</footer>`;
}

function dialog() {
  return `<dialog class="pdialog" id="project-dialog" aria-labelledby="pd-title">
  <div class="pdialog-scroll">
    <div class="pdialog-head">
      <div>
        <h2 id="pd-title">Project</h2>
        <p class="tagline" id="pd-tagline"></p>
      </div>
      <button class="pdialog-close" id="pd-close" aria-label="Close project">✕</button>
    </div>
    <div class="pdialog-body" id="pd-body"></div>
  </div>
</dialog>`;
}

const json = JSON.stringify(data).replace(/</g, "\\u003c");

const html = `${head()}
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="bg-layer" aria-hidden="true"></div>
<div class="bg-grid" aria-hidden="true"></div>
<canvas id="hero-canvas" aria-hidden="true"></canvas>
${preview ? '<div class="preview-banner">Staging preview · not the live site</div>' : ""}
${topbar()}
<main id="main">
${hero()}
${about()}
${work()}
${dashboard()}
${skills()}
${experience()}
${terminal()}
${contact()}
</main>
${footer()}
${dialog()}
<script id="pf-data" type="application/json">${json}</script>
<script type="module" src="app.js"></script>
</body>
</html>
`;

writeFileSync(join(root, "index.html"), html);
writeFileSync(
  join(root, "robots.txt"),
  preview ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`
);
writeFileSync(
  join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${BASE}</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`
);
console.log(`built index.html ${(html.length / 1024).toFixed(1)} KB ${preview ? "(preview)" : "(production)"}`);
