/* =============================================================================
   Portfolio interaction layer. No dependencies, ES module.
   Everything reads from the JSON that scripts/build.mjs embedded in the page.
   ========================================================================== */

const DATA = JSON.parse(document.getElementById("pf-data").textContent);
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ helpers */

const PROJECTS = new Map(DATA.projects.map((p) => [p.id, p]));

function libraryIndex() {
  const map = new Map();
  for (const g of DATA.library.groups) for (const it of g.items) map.set(it.name, it);
  return map;
}
const LIB = libraryIndex();

function resolveRef(id) {
  if (PROJECTS.has(id)) return { label: PROJECTS.get(id).name, project: id };
  if (id === "edupilot") return { label: "EduPilot AI", href: "#edupilot" };
  if (id === "portfolio") return { label: "This portfolio", href: "#top" };
  if (LIB.has(id)) return { label: id, href: LIB.get(id).repo, external: true };
  return { label: id, href: null };
}

function relTime(iso) {
  if (!iso) return "unknown";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "unknown";
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return days + " days ago";
  const months = Math.floor(days / 30);
  if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
  const years = Math.floor(months / 12);
  return years + (years === 1 ? " year ago" : " years ago");
}

/* ------------------------------------------------------------------ topbar */

const topbar = $("#topbar");
const progress = $("#scroll-progress");
const nav = $("#nav");
const menuBtn = $("#menu-btn");

menuBtn?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
nav?.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

function onScroll() {
  const y = window.scrollY;
  topbar.classList.toggle("stuck", y > 24);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const sectionLinks = $$("#nav a");
const spy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const id = "#" + entry.target.id;
      sectionLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
    }
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
$$("main section[id]").forEach((s) => spy.observe(s));

/* ------------------------------------------------------------------ reveal */

const revealer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealer.unobserve(entry.target);
      }
    }
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
);
$$(".reveal").forEach((el) => (reduceMotion ? el.classList.add("in") : revealer.observe(el)));

/* ------------------------------------------------------------------ hero */

function initRoles() {
  const slot = $("#role-rotator");
  if (!slot || reduceMotion) return;
  let i = 0;
  const roles = DATA.profile.roles;
  setInterval(() => {
    i = (i + 1) % roles.length;
    const next = document.createElement("span");
    next.textContent = roles[i];
    next.className = "in";
    slot.replaceChildren(next);
  }, 2600);
}

function initTyping() {
  const el = $("#hero-typing");
  if (!el) return;
  const lines = DATA.profile.terminalLines;
  if (reduceMotion) {
    el.textContent = lines[0];
    return;
  }
  let li = 0;
  let ci = 0;
  let deleting = false;
  const tick = () => {
    const line = lines[li];
    ci += deleting ? -1 : 1;
    el.textContent = line.slice(0, ci);
    let delay = deleting ? 22 : 42;
    if (!deleting && ci === line.length) {
      deleting = true;
      delay = 1900;
    } else if (deleting && ci === 0) {
      deleting = false;
      li = (li + 1) % lines.length;
      delay = 320;
    }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 700);
}

function initCanvas() {
  const canvas = $("#hero-canvas");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let nodes = [];
  let raf = null;
  let active = true;
  const pointer = { x: -999, y: -999 };

  const build = () => {
    const count = Math.max(26, Math.min(84, Math.round((W * H) / 30000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.6 + 0.7,
    }));
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  };

  const frame = () => {
    if (!active) return;
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -20) n.x = W + 20;
      if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20;
      if (n.y > H + 20) n.y = -20;
      const dx = n.x - pointer.x;
      const dy = n.y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 26000) {
        n.x += dx * 0.0016;
        n.y += dy * 0.0016;
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 138) {
          const alpha = (1 - dist / 138) * 0.32;
          ctx.strokeStyle = `rgba(96,165,250,${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(103,232,249,0.65)";
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (raf || !active) return;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    ctx.clearRect(0, 0, W, H);
  };

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true }
  );
  document.addEventListener("visibilitychange", () => {
    active = !document.hidden && window.scrollY < window.innerHeight * 2.2;
    if (active) start();
    else stop();
  });
  window.addEventListener(
    "scroll",
    () => {
      const near = window.scrollY < window.innerHeight * 2.2;
      if (near && !active) {
        active = true;
        start();
      } else if (!near && active) {
        active = false;
        stop();
      }
    },
    { passive: true }
  );

  resize();
  start();
}

initRoles();
initTyping();
initCanvas();

/* ------------------------------------------------------------------ diagrams */

function layoutDiagram(d) {
  const levels = new Map();
  const incoming = new Map(d.nodes.map((n) => [n.id, []]));
  for (const [from, to] of d.edges) incoming.get(to)?.push(from);
  const visit = (id, seen = new Set()) => {
    if (levels.has(id)) return levels.get(id);
    if (seen.has(id)) return 0;
    seen.add(id);
    const parents = incoming.get(id) || [];
    const lvl = parents.length ? Math.max(...parents.map((p) => visit(p, seen))) + 1 : 0;
    levels.set(id, lvl);
    return lvl;
  };
  for (const n of d.nodes) visit(n.id);

  const NW = 212;
  const NH = 42;
  const GX = 24;
  const GY = 22;
  const rows = Math.max(...levels.values()) + 1;
  const byRow = Array.from({ length: rows }, () => []);
  for (const n of d.nodes) byRow[levels.get(n.id)].push(n);
  const widest = Math.max(...byRow.map((r) => r.length));
  const width = widest * NW + (widest - 1) * GX + 24;
  const height = rows * NH + (rows - 1) * GY + 24;

  const pos = new Map();
  byRow.forEach((row, ri) => {
    const rowWidth = row.length * NW + (row.length - 1) * GX;
    const startX = 12 + (width - 24 - rowWidth) / 2;
    row.forEach((n, ci) => {
      pos.set(n.id, { x: startX + ci * (NW + GX), y: 12 + ri * (NH + GY) });
    });
  });
  return { width, height, pos, NW, NH, rows };
}

const NS = "http://www.w3.org/2000/svg";
function svgEl(name, attrs = {}) {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function renderDiagram(host, key) {
  const d = DATA.diagrams[key];
  if (!d || !host) return;
  const { width, height, pos, NW, NH } = layoutDiagram(d);
  const svg = svgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    role: "img",
    "aria-label": d.title + " architecture diagram",
  });

  const defs = svgEl("defs");
  const marker = svgEl("marker", {
    id: "arrow-" + key,
    viewBox: "0 0 10 10",
    refX: "9",
    refY: "5",
    markerWidth: "6",
    markerHeight: "6",
    orient: "auto-start-reverse",
  });
  marker.appendChild(svgEl("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "rgba(103,232,249,.6)" }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  for (const [from, to] of d.edges) {
    const a = pos.get(from);
    const b = pos.get(to);
    if (!a || !b) continue;
    const x1 = a.x + NW / 2;
    const y1 = a.y + NH;
    const x2 = b.x + NW / 2;
    const y2 = b.y;
    const gap = Math.max(16, (y2 - y1) / 2);
    const path =
      y2 > y1
        ? `M ${x1} ${y1} C ${x1} ${y1 + gap}, ${x2} ${y2 - gap}, ${x2} ${y2}`
        : `M ${x1} ${y1} C ${x1 + 70} ${y1 + 40}, ${x2 + 70} ${y2 - 40}, ${x2} ${y2}`;
    svg.appendChild(
      svgEl("path", { d: path, class: "dg-edge", "marker-end": `url(#arrow-${key})`, opacity: y2 > y1 ? "1" : "0.4" })
    );
  }

  for (const n of d.nodes) {
    const p = pos.get(n.id);
    const g = svgEl("g", { class: `dg-node ${n.kind || ""}`, transform: `translate(${p.x} ${p.y})` });
    g.appendChild(svgEl("rect", { width: NW, height: NH, rx: 11 }));
    const t = svgEl("text", { x: 14, y: 22 });
    t.textContent = n.label.length > 30 ? n.label.slice(0, 29) + "…" : n.label;
    g.appendChild(t);
    const k = svgEl("text", { x: 14, y: 36, class: "kind" });
    k.textContent = (n.kind || "step").toUpperCase();
    g.appendChild(k);
    const title = svgEl("title");
    title.textContent = n.label;
    g.appendChild(title);
    svg.appendChild(g);
  }

  host.replaceChildren(svg);
  if (d.note) {
    const note = document.createElement("p");
    note.className = "diagram-note";
    note.textContent = d.note;
    host.appendChild(note);
  }
}

$$("[data-diagram]").forEach((host) => renderDiagram(host, host.dataset.diagram));

/* ------------------------------------------------------------------ projects */

const grid = $("#project-grid");
const emptyState = $("#project-empty");

$$("#project-filters .filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.filter;
    $$("#project-filters .filter").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    let shown = 0;
    for (const card of $$(".pcard", grid)) {
      const p = PROJECTS.get(card.dataset.project);
      const match = cat === "all" || p.categories.includes(cat);
      card.hidden = !match;
      if (match) shown++;
    }
    emptyState.hidden = shown > 0;
  });
});

const dialog = $("#project-dialog");
const pdBody = $("#pd-body");

function section(title, content) {
  const wrap = document.createElement("div");
  wrap.className = "pd-sec";
  const h = document.createElement("h3");
  h.textContent = title;
  wrap.appendChild(h);
  if (typeof content === "string") {
    const p = document.createElement("p");
    p.textContent = content;
    wrap.appendChild(p);
  } else if (Array.isArray(content)) {
    const ul = document.createElement("ul");
    for (const item of content) {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    }
    wrap.appendChild(ul);
  } else if (content) {
    wrap.appendChild(content);
  }
  return wrap;
}

function openProject(id) {
  const p = PROJECTS.get(id);
  if (!p) return;
  $("#pd-title").textContent = p.name;
  $("#pd-tagline").textContent = p.tagline;
  pdBody.replaceChildren();

  const meta = document.createElement("div");
  meta.className = "pd-meta";
  for (const label of [...p.labels, p.status]) {
    const chip = document.createElement("span");
    chip.className = "tech";
    chip.textContent = label;
    meta.appendChild(chip);
  }
  pdBody.appendChild(meta);

  if (p.summary) pdBody.appendChild(section("Overview", p.summary));
  if (p.problem) pdBody.appendChild(section("Problem statement", p.problem));
  if (p.solution) pdBody.appendChild(section("Solution", p.solution));

  if (p.diagram && DATA.diagrams[p.diagram]) {
    const host = document.createElement("div");
    host.className = "diagram";
    renderDiagram(host, p.diagram);
    pdBody.appendChild(section("System architecture", host));
  }

  const tech = document.createElement("div");
  tech.className = "tech-row";
  for (const t of p.tech) {
    const s = document.createElement("span");
    s.className = "tech";
    s.textContent = t;
    tech.appendChild(s);
  }
  pdBody.appendChild(section("Technologies used", tech));

  if (p.implementation) pdBody.appendChild(section("Implementation details", p.implementation));
  if (p.challenges?.length) pdBody.appendChild(section("Challenges", p.challenges));
  if (p.results?.length) pdBody.appendChild(section("Results and evaluation", p.results));

  const actions = document.createElement("div");
  actions.className = "pd-actions";
  const repo = document.createElement("a");
  repo.className = "btn btn-primary btn-sm";
  repo.href = p.repo;
  repo.target = "_blank";
  repo.rel = "noopener";
  repo.textContent = "View repository ↗";
  actions.appendChild(repo);
  const close = document.createElement("button");
  close.className = "btn btn-glass btn-sm";
  close.type = "button";
  close.textContent = "Close";
  close.addEventListener("click", () => dialog.close());
  actions.appendChild(close);
  pdBody.appendChild(actions);

  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  dialog.querySelector(".pdialog-scroll").scrollTop = 0;
}

grid.addEventListener("click", (e) => {
  const card = e.target.closest("[data-project]");
  if (card) openProject(card.dataset.project);
});
$$("[data-project]", document).forEach((el) => {
  if (el.closest("#project-grid")) return;
  el.addEventListener("click", (e) => {
    e.preventDefault();
    openProject(el.dataset.project);
  });
});

$("#pd-close")?.addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});

if (!reduceMotion && window.matchMedia("(hover:hover)").matches) {
  for (const card of $$(".pcard")) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  }
}

/* ------------------------------------------------------------------ skills */

const skillPanel = {
  cat: $("#sp-cat"),
  name: $("#sp-name"),
  sum: $("#sp-sum"),
  related: $("#sp-related"),
  projects: $("#sp-projects"),
};

function selectSkill(name) {
  const s = DATA.skills.find((x) => x.name === name);
  if (!s) return;
  const cat = DATA.skillCategories.find((c) => c.id === s.cat);
  skillPanel.cat.textContent = cat ? cat.name : "";
  skillPanel.name.textContent = s.name;
  skillPanel.sum.textContent = s.summary;

  skillPanel.related.replaceChildren(
    ...s.related.map((r) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = r;
      b.style.cssText = "font-size:.78rem;padding:.3rem .65rem;border-radius:8px;border:1px solid var(--line);color:var(--muted);background:rgba(255,255,255,.02)";
      b.addEventListener("click", () => {
        if (DATA.skills.some((x) => x.name === r)) selectSkill(r);
      });
      return b;
    })
  );

  const refs = s.projects.map(resolveRef);
  if (!refs.length) {
    const span = document.createElement("span");
    span.className = "sp-empty";
    span.textContent = "No project in this portfolio yet.";
    skillPanel.projects.replaceChildren(span);
  } else {
    skillPanel.projects.replaceChildren(
      ...refs.map((r) => {
        const el = document.createElement(r.project ? "button" : "a");
        el.textContent = r.label;
        if (r.project) {
          el.type = "button";
          el.style.cssText = "font-size:.78rem;padding:.3rem .65rem;border-radius:8px;border:1px solid var(--line);color:var(--cyan-soft);background:rgba(34,211,238,.06)";
          el.addEventListener("click", () => openProject(r.project));
        } else {
          el.href = r.href;
          el.style.cssText = "font-size:.78rem;padding:.3rem .65rem;border-radius:8px;border:1px solid var(--line);color:var(--muted)";
          if (r.external) {
            el.target = "_blank";
            el.rel = "noopener";
          }
        }
        return el;
      })
    );
  }

  $$(".skill-node").forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.skill === name)));
}

$("#skill-cloud")?.addEventListener("click", (e) => {
  const node = e.target.closest(".skill-node");
  if (node) selectSkill(node.dataset.skill);
});

$$("#skill-tabs .cat-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const cat = tab.dataset.cat;
    $$("#skill-tabs .cat-tab").forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    for (const node of $$(".skill-node")) node.hidden = !(cat === "all" || node.dataset.cat === cat);
  });
});

/* ------------------------------------------------------------------ terminal */

const termBody = $("#term-body");
const termInput = $("#term-input");

function termLine(text, cls = "out") {
  const div = document.createElement("div");
  div.className = "term-line " + cls;
  div.textContent = text;
  termBody.appendChild(div);
  termBody.scrollTop = termBody.scrollHeight;
  return div;
}

function termRich(cls, build) {
  const div = document.createElement("div");
  div.className = "term-line " + cls;
  build(div);
  termBody.appendChild(div);
  termBody.scrollTop = termBody.scrollHeight;
}

const COMMANDS = {
  help() {
    termLine("Available commands:", "hint");
    termLine("  about        who this is, in one paragraph");
    termLine("  projects     list every project, with its id");
    termLine("  project <id> open a project's detail view");
    termLine("  skills       skills by category");
    termLine("  experience   training and education");
    termLine("  github       repositories and profile");
    termLine("  contact      how to reach him");
    termLine("  cv           open the two-page CV");
    termLine("  whoami       the short version");
    termLine("  clear        wipe the screen");
    termLine("Tab completes a command. Arrow up repeats the last one.", "hint");
  },
  about() {
    termLine(DATA.profile.name + " — " + DATA.profile.role);
    DATA.about.paragraphs.forEach((p) => termLine(p));
    termLine(DATA.about.stack, "hint");
  },
  whoami() {
    termLine(DATA.profile.role + " · " + DATA.profile.location + " · " + DATA.profile.university);
    termLine(DATA.profile.tagline, "hint");
  },
  projects() {
    termLine("13 projects. Use: project <id>", "hint");
    for (const p of DATA.projects) {
      termRich("out", (d) => {
        d.append(p.id.padEnd(18, " "));
        const b = document.createElement("b");
        b.textContent = p.name;
        d.appendChild(b);
        d.append("  · " + p.categories.join(", "));
      });
    }
    termLine("EduPilot AI is the graduation project: project edupilot", "hint");
  },
  project(arg) {
    const key = (arg || "").trim().toLowerCase();
    if (!key) return termLine("Usage: project <id>. Run projects for the list.", "err");
    if (key === "edupilot") {
      termLine("EduPilot AI — " + DATA.spotlight.role);
      termLine(DATA.spotlight.summary);
      termLine(DATA.spotlight.repo);
      return;
    }
    const p = PROJECTS.get(key);
    if (!p) return termLine("No project with that id. Run projects.", "err");
    termLine(p.name + " — " + p.tagline);
    termLine(p.summary);
    termLine("Stack: " + p.tech.join(" · "), "hint");
    termLine("Repo: " + p.repo);
    openProject(p.id);
  },
  skills() {
    for (const c of DATA.skillCategories) {
      const items = DATA.skills.filter((s) => s.cat === c.id);
      termLine(c.name + " (" + items.length + ")", "hint");
      termLine("  " + items.map((s) => s.name).join(" · "));
    }
  },
  experience() {
    for (const it of DATA.experience.items) {
      termLine(it.kicker, "hint");
      termLine("  " + it.org);
    }
  },
  github() {
    termLine("Profile: " + DATA.profile.github);
    termLine("Repositories: " + DATA.profile.github + "?tab=repositories");
    const stats = window.__ghStats;
    if (stats) termLine(`Live: ${stats.repos} public repos · ${stats.stars} stars · latest push ${stats.latest}`, "hint");
    else termLine("The dashboard above holds the live numbers.", "hint");
  },
  contact() {
    termLine("Email     " + DATA.profile.email);
    termLine("GitHub    " + DATA.profile.github);
    termLine("LinkedIn  " + DATA.profile.linkedin);
  },
  cv() {
    termLine("Two pages, PDF: " + DATA.profile.cv);
    termRich("out", (d) => {
      const a = document.createElement("a");
      a.href = DATA.profile.cv;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Download " + DATA.profile.cv;
      d.appendChild(a);
    });
  },
  clear() {
    termBody.replaceChildren();
  },
};

function runCommand(raw) {
  const input = raw.trim();
  if (!input) return;
  termLine(input, "cmd");
  const [cmd, ...rest] = input.split(/\s+/);
  const fn = COMMANDS[cmd.toLowerCase()];
  if (!fn) {
    termLine(`command not found: ${cmd}. Try help.`, "err");
    return;
  }
  fn(rest.join(" "));
}

let history = [];
let histIndex = -1;

termInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const value = termInput.value;
    termInput.value = "";
    if (value.trim()) {
      history.push(value.trim());
      histIndex = history.length;
    }
    runCommand(value);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (!history.length) return;
    histIndex = Math.max(0, histIndex - 1);
    termInput.value = history[histIndex] || "";
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (!history.length) return;
    histIndex = Math.min(history.length, histIndex + 1);
    termInput.value = history[histIndex] || "";
  } else if (e.key === "Tab") {
    e.preventDefault();
    const partial = termInput.value.trim().toLowerCase();
    const hit = Object.keys(COMMANDS).find((c) => c.startsWith(partial) && partial);
    if (hit) termInput.value = hit;
  }
});

$$(".term-suggest button").forEach((b) => {
  b.addEventListener("click", () => {
    termInput.focus();
    runCommand(b.dataset.cmd);
  });
});

if (termBody) {
  termLine("mohamed@portfolio — interactive shell", "hint");
  termLine("Type help for commands, or click one below.", "hint");
  termLine("");
}

/* ------------------------------------------------------------------ dashboard */

function kpiSet(index, value, note, state) {
  const cards = $$("#dash-kpis .kpi");
  const card = cards[index];
  if (!card) return;
  card.querySelector(".kpi-value").textContent = value;
  card.querySelector(".kpi-note").textContent = note;
  card.querySelector(".kpi-value").classList.remove("skeleton");
  card.querySelector(".kpi-note").classList.remove("skeleton");
  card.classList.toggle("live", state === "live");
  card.classList.toggle("error", state === "error");
}

function renderDash(payload, source) {
  const repos = payload.repos || [];
  const stars = payload.totals?.stars ?? repos.reduce((n, r) => n + (r.stars || 0), 0);
  const total = payload.totals?.repos ?? payload.user?.public_repos ?? repos.length;
  const latest = repos.reduce((a, r) => (!a || new Date(r.pushed_at) > new Date(a) ? r.pushed_at : a), null);
  const month = repos.filter((r) => r.pushed_at && Date.now() - new Date(r.pushed_at).getTime() < 30 * 86400000).length;

  kpiSet(0, String(total), "public repositories", "live");
  kpiSet(1, String(stars), "across every public repository", "live");
  kpiSet(2, relTime(latest), latest ? new Date(latest).toISOString().slice(0, 10) : "", "live");
  kpiSet(3, String(month), "pushed in the last 30 days", "live");

  const list = $("#dash-repos");
  const recent = [...repos].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 6);
  list.replaceChildren(
    ...recent.map((r) => {
      const row = document.createElement("div");
      row.className = "repo-row";
      const a = document.createElement("a");
      a.href = r.html_url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = r.name;
      const meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = [r.language, relTime(r.pushed_at)].filter(Boolean).join(" · ");
      row.append(a, meta);
      return row;
    })
  );
  $("#dash-source").textContent = source;
  const when = payload.generated_at ? new Date(payload.generated_at) : null;
  $("#dash-note").textContent = when
    ? `Snapshot generated ${when.toISOString().slice(0, 16).replace("T", " ")} UTC by a scheduled GitHub Action. Source: GitHub REST API.`
    : "Fetched live from the GitHub REST API.";

  window.__ghStats = { repos: total, stars, latest: relTime(latest) };
}

function dashError(message) {
  for (let i = 0; i < 4; i++) kpiSet(i, "—", "not available right now", "error");
  $("#dash-repos").replaceChildren();
  const row = document.createElement("div");
  row.className = "repo-row";
  row.textContent = "Live data could not be loaded. The profile is still on GitHub.";
  $("#dash-repos").appendChild(row);
  $("#dash-source").textContent = "offline";
  $("#dash-note").textContent = message + " Everything else on this page is unaffected.";
}

async function initDashboard() {
  let payload = null;
  let source = "";
  try {
    const res = await fetch("github.json", { cache: "no-store" });
    if (res.ok) {
      payload = await res.json();
      source = "cached snapshot";
    }
  } catch (err) {
    /* fall through to the live API */
  }

  if (!payload) {
    try {
      const user = DATA.profile.githubUser;
      const [u, r] = await Promise.all([
        fetch(`https://api.github.com/users/${user}`).then((x) => (x.ok ? x.json() : null)),
        fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`).then((x) => (x.ok ? x.json() : null)),
      ]);
      if (Array.isArray(r)) {
        payload = {
          user: u || {},
          totals: {
            repos: u?.public_repos ?? r.length,
            stars: r.reduce((n, x) => n + (x.stargazers_count || 0), 0),
          },
          repos: r.map((x) => ({
            name: x.name,
            html_url: x.html_url,
            language: x.language,
            stars: x.stargazers_count,
            pushed_at: x.pushed_at,
          })),
        };
        source = "live API";
      }
    } catch (err) {
      /* reported below */
    }
  }

  if (payload) renderDash(payload, source);
  else dashError("The GitHub API did not answer and no cached snapshot was found.");
}

initDashboard();

/* ------------------------------------------------------------------ misc */

$("#copy-email")?.addEventListener("click", async (e) => {
  const email = e.currentTarget.dataset.email;
  const note = $("#copy-note");
  try {
    await navigator.clipboard.writeText(email);
    note.textContent = "Copied " + email + " to the clipboard.";
  } catch (err) {
    note.textContent = "Copy failed. The address is " + email;
  }
});

selectSkill("Python");
