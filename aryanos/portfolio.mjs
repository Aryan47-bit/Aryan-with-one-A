import { mkdirSync, writeFileSync } from "node:fs";
import { projects, education, links } from "../profile.ts";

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
      `<article><small>0${i + 1}</small><div><h3>${link(p.title, "https://github.com/" + p.source)}</h3><p>${escape(p.problem)}</p><footer>${escape(p.role)} · ${escape(p.stack.replace("C++20", "C++"))}</footer></div></article>`,
  )
  .join("");
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aryan Singh | AryanOS portfolio</title><meta name="description" content="Aryan Singh's computer science projects, education and public profiles.">
<style>
*{box-sizing:border-box}body{margin:auto;max-width:960px;padding:0 5vw 5rem;background:#101512;color:#e3e9da;font:16px/1.55 system-ui}
header,nav{display:flex;flex-wrap:wrap;gap:1rem;align-items:center}header{justify-content:space-between;padding:1.4rem 0;border-bottom:1px solid #384a3d}
strong,small,h2,footer{font: bold 14px/1.6 monospace}strong,a{color:#9be8a6}small,h2{color:#e6b56c}h2{margin-top:3rem;text-transform:uppercase;letter-spacing:.1em}
h1{font-size:clamp(42px,8vw,84px);letter-spacing:-.065em;line-height:1;margin:3rem 0 1rem}h3,p{margin:0 0 .7rem}p{max-width:66ch}
article{display:flex;gap:1.6rem;padding:1.3rem 0;border-top:1px solid #384a3d}footer{color:#b6c6b8}a{text-underline-offset:4px}a:focus-visible{outline:3px solid #e6b56c}
@media print{body{padding:0;background:white}*{color:black!important}article{break-inside:avoid}}
</style><header><strong>A&gt; AryanOS</strong><nav><a href="#projects">Projects</a><a href="#contact">Contact</a></nav></header>
<main><h1>Aryan Singh</h1><p>Computer science student interested in AI, low-latency systems and open-source software.</p>
<h2>Education</h2><p>${escape(education)}</p><h2 id="projects">Selected projects / 06</h2>${rows}
<h2 id="contact">Public profiles</h2><nav aria-label="Public profiles">${Object.entries(
  links,
)
  .map(([label, url]) => link(label, url))
  .join("")}</nav></main></html>`;
mkdirSync("aryanos-dist/portfolio", { recursive: true });
writeFileSync("aryanos-dist/portfolio/index.html", page);
