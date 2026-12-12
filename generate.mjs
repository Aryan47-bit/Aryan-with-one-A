import { projects, bio, education, sections, links } from "./profile.ts";
import { mkdirSync, writeFileSync } from "node:fs";
const rows = (items) =>
  items.map(([a, b]) => `<article><h3>${a}</h3>${b}</article>`).join("");
const anchors = ["About", "Work", ...Object.keys(sections), "Contact"];
const nav = anchors
  .map(
    (a, i) =>
      `<a href="/#${a.toLowerCase()}"><small>0${i + 2}</small> ${a}</a>`,
  )
  .join("");
function page(path, title, html) {
  mkdirSync("./" + path, { recursive: true });
  writeFileSync(
    "./" + path + "/index.html",
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>${title} · Aryan Singh / Side A</title><meta name="description" content="Aryan Singh’s playable engineering portfolio. Explore systems, AI and web projects."><link rel="stylesheet" href="/style.css"><body><a class="skip" href="#content">Skip navigation</a><header><a class="logo" href="/#home"><i></i> SIDE A</a><nav>${nav}</nav><a href="/resume/">Résumé ↗</a></header><main id="content" class="${path ? "reader" : ""}">${html}</main></body></html>`,
  );
}
const bench = `<figure><figcaption>100k batched lookups · ms from zero</figcaption><b style="width:7%"></b>pystl 0.38<b></b>Python dict 5.46<br><br>Peak memory · 500k pairs · MB from zero<b style="width:49%"></b>pystl 9.72<b></b>Python dict 20.01</figure>`;
const cards = projects
  .map((p, i) => {
    const src = `<a href="https://github.com/${p.source}">Repository ↗</a>${i === 3 ? ' · <a href="https://raunakmsit.vercel.app/">Festival site ↗</a>' : ""}${!i ? ' · <a href="https://pypi.org/project/pystl-cpp/">PyPI ↗</a>' : ""}`;
    const path = "projects/" + p.slug;
    page(
      path,
      p.title,
      `<a href="/#work">← Selected works</a><p class="tag">${p.role} · ${p.stack}</p><h1>${p.title}</h1><h3>${p.problem}</h3><p>${p.body}</p><h2>Evidence</h2>${p.evidence}${i ? "" : bench}<h2>Trade-offs & next steps</h2><p>${p.discussion}</p>${src}`,
    );
    return `<article><div class="tag">A.0${i + 1} / ${p.role}</div><h3><a href="/${path}/">${p.title} ↗</a></h3>${p.body}<p>${p.evidence}</p><div class="tag">${p.stack}</div><a href="/${path}/">Case study →</a>　${src}</article>`;
  })
  .join("");
const more = Object.entries(sections)
  .map(
    ([name, data], i) =>
      `<section id="${name.toLowerCase()}"><div class="tag">0${i + 4} / ${["In harmony", "On the beat", "Air & motion"][i]}</div><h2>${name}</h2>${rows(data)}</section>`,
  )
  .join("");
page(
  "resume",
  "Résumé",
  `<h1>Aryan Singh</h1>${bio}<p>${education}</p><h2>Projects</h2>${cards}${more}`,
);
page(
  "credits",
  "Credits",
  `<h1>Session notes</h1><p>Native scrolling drives a Three.js scene built from procedural parts. Web Audio synthesizes each note and the original backing loop “Copper”. Three.js uses the MIT license. System typefaces. No commercial recordings.</p><p>Use Play to open keyboard and touch controls. Tab to a note and use Enter or Space. Escape exits. Motion follows your device setting until changed in the mixer. The same controls work without 3D.</p><a href="https://www.wfg.woodwind.org/flute/">Flute fingering reference · Woodwind Fingering Guide ↗</a>`,
);
page(
  "",
  "Engineering in a different key",
  `<div class="copy"><section id="home"><div class="tag"><span>●</span>　01 / A developer portfolio</div><h1>ARYAN <br>SINGH<span>.</span></h1><em>Engineering in a different key.</em><p>Computer science student building software across systems, AI and the web, with a creative streak in music and visual media.</p><div><a class="primary" href="#work">Explore my work ↓</a> <button hidden id="start">▷　Play guitar</button></div></section>
<section id="about"><div class="tag">02 / Foundations</div><h2>About me</h2>${bio}<p>${education}</p><a href="/resume/">Read résumé ↗</a></section>
<section id="work"><div class="tag">03 / Portfolio</div><h2>Selected works</h2>${cards}</section>${more}
<section id="contact"><div class="tag">07 / Encore</div><h2>That’s the last track.</h2><em>Let’s build something.</em><p>${Object.entries(
    links,
  )
    .map(([a, b]) => `<a href="${b}">${a} ↗</a>　`)
    .join(
      "",
    )}</p><a href="/credits/">Credits & accessibility</a> · <a href="#home">Replay ↑</a></section></div>
<aside hidden><div id="scene"><div class="disc"></div><canvas aria-hidden="true"></canvas><div id="caption"></div></div><button id="play">Play guitar</button></aside>
<dialog aria-label="Instrument studio"><button id="exit">Close ×</button><select id="instrument" aria-label="Instrument"><option>Guitar</option><option>Piano</option><option>Drums</option><option>Flute</option></select><button id="sound">Enable sound</button><div id="mount"></div><output id="note">Synth sound</output><div id="keys"></div></dialog>
<footer hidden><button id="master">Sound off</button><select aria-label="Backing track" id="track"><option>Ob-La-Di, Ob-La-Da · The Beatles</option><option>Copper · Original synth</option></select><button id="music" disabled>License/source required</button><details><summary>Mixer</summary><div>${["Master", "Instrument", "Music", "Velocity"].map((a) => `<label>${a}<input id="${a}" type="range" value="70"></label>`).join("")}<label>Reduce motion<input id="reduce" type="checkbox"></label></div></details></footer><script type="module" src="/main.ts"></script>`,
);
