import { mkdirSync, writeFileSync } from "node:fs";
import { projects, education, links, sections } from "../profile.ts";
import { readFileSync } from "node:fs";

const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function link(label, url) {
  const parsed = new URL(url);
  if (
    parsed.protocol !== "https:" ||
    !["github.com", "www.linkedin.com", "x.com", "leetcode.com"].includes(
      parsed.hostname,
    )
  )
    throw Error("Unexpected external destination");
  return `<a href="${escape(parsed.href)}" rel="noopener noreferrer">${escape(label)} ↗</a>`;
}
const rows = projects
  .map(
    (p, i) =>
      `<article><small>0${i + 1}</small><div><h3><a href="/projects/${p.slug}/">${escape(p.title)}</a></h3><p>${escape(p.problem)}</p><footer>${escape(p.role)} · ${escape(p.stack.replace("C++20", "C++"))}</footer></div></article>`,
  )
  .join("");
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aryan Singh | AryanOS portfolio</title><meta name="description" content="Aryan Singh's computer science projects, education and public profiles.">
<style>
*{box-sizing:border-box}body{margin:auto;max-width:960px;padding:0 5vw 5rem;background:#070a12;color:#ecf2ff;font:16px/1.55 system-ui}
header,nav{display:flex;flex-wrap:wrap;gap:1rem;align-items:center}header{justify-content:space-between;padding:1.4rem 0;border-bottom:1px solid #273b5e}
strong,small,h2,footer{font: bold 14px/1.6 monospace}strong,a{color:#58b4ff}small,h2{color:#ff8a3d}h2{margin-top:3rem;text-transform:uppercase;letter-spacing:.1em}
h1{font-size:clamp(42px,8vw,84px);letter-spacing:-.065em;line-height:1;margin:3rem 0 1rem}h3,p{margin:0 0 .7rem}p{max-width:66ch}
article{display:flex;gap:1.6rem;padding:1.3rem 0;border-top:1px solid #273b5e}footer{color:#93a7ca}a{text-underline-offset:4px}a:focus-visible{outline:3px solid #ff8a3d}
@media print{header{display:none}body{padding:0;background:white}*{color:black!important}article{break-inside:avoid}}
</style><header><strong>A&gt; AryanOS</strong><nav><a href="/">Desktop</a><a href="/portfolio/">About</a><a href="/projects/">Projects</a><a href="/resume/">Résumé</a><a href="/contact/">Contact</a></nav></header>
<main><h1>Aryan Singh</h1><p>Computer science student interested in AI, low-latency systems and open-source software.</p>
<h2>Education</h2><p>${escape(education)}</p><h2 id="projects">Selected projects / 06</h2>${rows}
<h2 id="contact">Public profiles</h2><nav aria-label="Public profiles">${Object.entries(
  links,
)
  .map(([label, url]) => link(label, url))
  .join("")}</nav></main></html>`;
mkdirSync("aryanos/generated/portfolio", { recursive: true });
writeFileSync("aryanos/generated/portfolio/index.html", page);
const credits = [
  "react",
  "react-dom",
  "scheduler",
  "react-router",
  "lucide-react",
  "zustand",
  "@fontsource/jetbrains-mono",
  "@fontsource/space-grotesk",
].map(
  (name) =>
    name +
    "\n" +
    readFileSync(
      "node_modules/" +
        name +
        "/LICENSE" +
        (name === "react-router" ? ".md" : ""),
      "utf8",
    ),
);
writeFileSync("aryanos/generated/notices.txt", credits.join("\n\n"));
function route(path, title, body) {
  const dir = "aryanos/generated/" + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    dir + "/index.html",
    page
      .replace(
        /<title>.*?<\/title>/,
        () => "<title>" + escape(title) + " · AryanOS</title>",
      )
      .replace(
        /<main>[\s\S]*<\/main>/,
        () => "<main><h1>" + escape(title) + "</h1>" + body + "</main>",
      ),
  );
}
const contact = Object.entries(links)
  .map(([name, url]) => "<p>" + link(name, url) + "</p>")
  .join("");
route("contact", "Contact Aryan", contact);
route("projects", "Selected projects", rows);
const resume = Object.entries(sections)
  .map(
    ([title, items]) =>
      "<h2>" +
      escape(title) +
      "</h2>" +
      items
        .map(
          ([name, detail]) =>
            "<h3>" + escape(name) + "</h3><p>" + escape(detail) + "</p>",
        )
        .join(""),
  )
  .join("");
route(
  "resume",
  "Aryan Singh",
  "<p>" +
    escape(education) +
    "</p>" +
    resume +
    "<h2>Projects</h2>" +
    rows +
    contact,
);
for (const p of projects) {
  const body =
    [
      p.role,
      p.stack.replace("C++20", "C++"),
      p.problem,
      p.body,
      p.evidence,
      p.discussion,
    ]
      .map((v) => "<p>" + escape(v) + "</p>")
      .join("") + link("Repository", "https://github.com/" + p.source);
  route("projects/" + p.slug, p.title, body);
  if (p.slug === "fog-wearable" || p.slug === "local-vcs")
    route(
      "projects/" + (p.slug === "fog-wearable" ? "fog" : "vcs"),
      p.title,
      body,
    );
}

writeFileSync(
  "aryanos/generated/icon.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#070a12"/><rect x="4" y="4" width="56" height="56" rx="9" fill="none" stroke="#ff8a3d" stroke-width="2"/><text x="14" y="42" font-family="monospace" font-size="28" font-weight="bold" fill="#58b4ff">A&gt;</text></svg>',
);

writeFileSync(
  "aryanos/generated/manifest.webmanifest",
  JSON.stringify(
    {
      name: "AryanOS",
      short_name: "AryanOS",
      description: "Browser desktop environment and engineering portfolio for Aryan Singh.",
      start_url: "/",
      display: "standalone",
      background_color: "#070a12",
      theme_color: "#070a12",
      icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    },
    null,
    2,
  ),
);

const BUILD_STAMP = Date.now().toString(36);
writeFileSync(
  "aryanos/generated/sw.js",
  `const CACHE = "aryanos-${BUILD_STAMP}";
self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  // Always network-first for HTML navigations so closing/reopening loads the newest deploy
  const isNav =
    e.request.mode === "navigate" ||
    (e.request.headers.get("accept") || "").includes("text/html") ||
    url.pathname === "/" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".html");

  if (isNav) {
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(e.request)),
    );
    return;
  }

  // Only cache immutable hashed assets; let everything else hit network first
  if (url.pathname.startsWith("/assets/")) {
    e.respondWith(
      caches.match(e.request).then(
        (cached) =>
          cached ||
          fetch(e.request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy));
            }
            return res;
          }),
      ),
    );
  }
});
`,
);
