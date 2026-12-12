import { hit, unlock, stop, backing, mix, levels } from "./audio";
import { codes, drums, pads, guitar, note, register, fluteKeys } from "./music";
const $ = (id: string) => document.getElementById(id)!;
const dialog = document.querySelector("dialog")!,
  aside = document.querySelector("aside")!,
  canvas = document.querySelector("canvas")!,
  scene = $("scene"),
  keys = $("keys"),
  out = $("note");
const instrument = $("instrument") as HTMLSelectElement,
  track = $("track") as HTMLSelectElement,
  music = $("music") as HTMLButtonElement,
  reduce = $("reduce") as HTMLInputElement;
const mobile = matchMedia("(max-width:960px)"),
  pref = matchMedia("(prefers-reduced-motion: reduce)");
const sections = [...document.querySelectorAll("section")],
  names = ["guitar", "piano", "drums", "flute"];
let k = 0,
  enabled = false,
  running = false,
  pose = 0,
  path = 0,
  held = -1,
  sustain = false,
  base = 60,
  flute = 60,
  reg = 0,
  comb = codes[0],
  openHat = false,
  epoch = 0;
let serial = 0;
const tokens = new Map<string, string>();
const frets = Array(6).fill(0),
  deferred = new Set<string>(),
  pressed = new Map<string, number>();
let render: ReturnType<typeof import("./scene").studio> | undefined;
let encore = 0;
function paint() {
  render?.(
    dialog.open ? k : pose,
    path,
    dialog.open,
    reduce.checked,
    held,
    [...pressed.values()],
    comb,
    dialog.open ? 0 : encore,
  );
}
function layout() {
  if (dialog.open) return;
  const tops = sections.map((s) => s.getBoundingClientRect().top),
    line = innerHeight * 0.46;
  const index = Math.max(
    0,
    tops.findLastIndex((y) => y <= line),
  );
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  encore = clamp((innerHeight * 0.86 - tops[6]) / (innerHeight * 0.5));
  pose = [3, 4, 5].reduce(
    (p, i) => p + clamp((innerHeight * 0.94 - tops[i]) / (innerHeight * 0.5)),
    0,
  );
  path = clamp((90 - tops[0]) / (tops[2] - tops[0] + innerHeight * 0.25));
  if (reduce.checked) {
    pose = Math.round(pose);
    encore = Math.round(encore);
    path = 0;
  }
  document.querySelectorAll("nav a").forEach((a, i) => {
    if (i + 1 === index) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  k = Math.round(pose);
  $("play").textContent = "▷　Play " + names[k];
  $("caption").textContent =
    "0" +
    (index + 1) +
    " / " +
    (encore > 0.5 ? "Encore" : names[k]) +
    "　·　" +
    (render ? "3D" : "Controls available");
  paint();
}
function place() {
  if (!dialog.open) {
    if (mobile.matches) $("home").append(scene);
    else aside.prepend(scene);
    layout();
  }
}
function fallback() {
  render = undefined;
  canvas.hidden = true;
  $("caption").textContent = "2D controls available";
  layout();
}
canvas.addEventListener("webglcontextlost", fallback);
reduce.checked = pref.matches;
reduce.onchange = layout;
pref.onchange = () => {
  reduce.checked = pref.matches;
  layout();
};
aside.hidden =
  $("start").hidden =
  document.querySelector("footer")!.hidden =
    false;
place();
mobile.onchange = place;
addEventListener("resize", layout);
addEventListener("scroll", layout, { passive: true });
import("./scene")
  .then((m) => {
    render = m.studio(canvas, (n, e) => {
      if (n >= 200) n = (n - 200) * 23 + frets[n - 200];
      else if (k === 0) {
        frets[Math.floor(n / 23)] = n % 23;
        panel();
      }
      if (k === 3 && n >= 100) toggle(n - 100);
      else
        play(
          n === -2 ? flute : k === 2 && openHat && n === 3 ? 4 : n,
          String(e.pointerId),
        );
    });
    layout();
    if (dialog.open) paint();
  })
  .catch(fallback);
let breath: string | undefined;
function reset() {
  breath = undefined;
  stop("instruments");
  tokens.clear();
  deferred.clear();
  pressed.clear();
  held = -1;
  sustain = false;
  paint();
  keys.querySelectorAll(".active").forEach((b) => b.classList.remove("active"));
  $("sustain")?.setAttribute("aria-pressed", "false");
}
keys.tabIndex = 0;
keys.setAttribute("role", "group");
keys.setAttribute("aria-label", "Instrument keyboard");
function backingState(on: boolean) {
  running = on;
  backing(on);
  music.disabled = !track.selectedIndex;
  music.textContent = music.disabled
    ? "License/source required"
    : on
      ? "Pause"
      : "Play music";
}
function state(on: boolean) {
  enabled = on;
  $("master").textContent = on ? "Sound on" : "Sound off";
  $("sound").textContent = on ? "Mute all" : "Enable sound";
  if (!on) {
    epoch++;
    reset();
    backingState(false);
  }
}
async function enable() {
  const token = ++epoch;
  try {
    await unlock();
    if (token !== epoch) return false;
    state(true);
    return true;
  } catch {
    state(false);
    const message =
      typeof AudioContext === "undefined" ? "Audio unavailable" : "Retry sound";
    $("master").textContent = message;
    $("sound").textContent = message;
    return false;
  }
}
$("sound").onclick = $("master").onclick = () => {
  if (enabled) state(false);
  else void enable();
};
track.onchange = () => backingState(false);
music.onclick = async () => {
  if (running) backingState(false);
  else if ((await enable()) && track.selectedIndex) backingState(true);
};
["Master", "Instrument", "Music", "Velocity"].forEach(
  (id, i) =>
    ($(id).oninput = () => {
      mix[i] = Number(($(id) as HTMLInputElement).value) / 100;
      levels();
    }),
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) state(false);
});
addEventListener("pagehide", () => state(false));
addEventListener("blur", () => {
  reset();
  backingState(false);
});
function release(id: string) {
  if (breath === id) breath = undefined;
  const n = pressed.get(id);
  if (n === undefined) return;
  pressed.delete(id);
  const token = tokens.get(id)!;
  tokens.delete(id);
  if (k === 1 && sustain) {
    deferred.add(token);
    if (deferred.size > 64) deferred.delete([...deferred][0]);
  } else if (k === 1 || k === 3) stop(token);
  keys.querySelector('[data-n="' + n + '"]')?.classList.remove("active");
  if (held === n) {
    held = [...pressed.values()].at(-1) ?? -1;
  }
  paint();
}
function play(n: number, id: string, delay = 0) {
  if (n < 0) {
    out.textContent = "No mapped note";
    return;
  }
  release(id);
  const token = String(++serial);
  tokens.set(id, token);
  pressed.set(id, n);
  const s = Math.floor(n / 23),
    m = k === 0 ? guitar(s, n % 23) : n;
  if (k === 3) {
    flute = n;
    comb = codes[n - 60];
    reg = register(n - 60);
    sync();
  }
  if (k === 2 && (n === 3 || n === 5)) stop("hat");
  if (enabled)
    hit(k, m, k === 2 && n === 4 ? "hat" : token, k === 0 ? s : k + 6, delay);
  held = n;
  paint();
  out.textContent =
    (k === 2 ? drums[n] : note(m)) +
    (enabled ? " · Synth sound" : " · Sound off");
  keys.querySelector('[data-n="' + n + '"]')?.classList.add("active");
}
function tap(n: number, delay = 0) {
  const id = "tap" + ++serial;
  play(n, id, delay);
  setTimeout(() => release(id), 350 + 1000 * delay);
}
function sync() {
  flute = codes.findIndex((c, i) => c === comb && register(i) === reg);
  if (flute >= 0) flute += 60;
  fluteKeys.forEach((_, i) =>
    $("fk" + i)?.setAttribute(
      "aria-pressed",
      String(comb.includes(i.toString(16))),
    ),
  );
  if ($("reg")) ($("reg") as HTMLSelectElement).selectedIndex = reg;
  if ($("blow"))
    $("blow").textContent =
      "Blow · " + (flute < 0 ? "No mapped note" : note(flute));
}
function toggle(i: number) {
  const c = i.toString(16);
  comb = comb.includes(c) ? comb.replace(c, "") : [...comb, c].sort().join("");
  change();
}
function change() {
  const blowing = breath;
  reset();
  sync();
  held = flute;
  out.textContent = flute < 0 ? "No mapped note" : note(flute);
  paint();
  if (blowing) {
    play(flute, blowing);
    breath = blowing;
  }
}
function btn(n: number, title: string) {
  return (
    '<button data-n="' +
    n +
    '" class="' +
    (title.includes("♯") ? "black" : "") +
    '">' +
    title +
    "</button>"
  );
}
function panel() {
  if (k === 0) {
    keys.innerHTML =
      '<p>Set frets, then pluck with keys 6–1 or tap a string. Fret 0 is open.</p><div class="bank">' +
      frets
        .map(
          (f, i) =>
            '<div><select aria-label="String ' +
            (6 - i) +
            ' fret">' +
            Array.from(
              { length: 23 },
              (_, j) =>
                "<option " +
                (j === f ? "selected" : "") +
                ">" +
                j +
                "</option>",
            ).join("") +
            "</select><br>" +
            btn(i * 23 + f, 6 - i + " · " + note(guitar(i, f))) +
            "</div>",
        )
        .join("") +
      '</div><button id="down">↓ Strum</button><button id="up">↑ Strum</button>';
    keys.querySelectorAll("select").forEach(
      (el, i) =>
        (el.onchange = () => {
          frets[i] = el.selectedIndex;
          panel();
          keys.querySelectorAll("select")[i].focus();
        }),
    );
    ["down", "up"].forEach(
      (id, d) =>
        ($(id).onclick = () =>
          frets.forEach((f, i) => tap(i * 23 + f, 0.035 * (d ? 5 - i : i)))),
    );
  } else if (k === 2) {
    keys.innerHTML =
      drums
        .map((d, i) =>
          btn(i, d + " · " + (i ? pads[i].toUpperCase() : "Space")),
        )
        .join("") +
      '<button id="hat">3D hat · ' +
      (openHat ? "Open" : "Closed") +
      "</button>";
    $("hat").onclick = () => {
      openHat = !openHat;
      if (!openHat) stop("hat");
      panel();
      $("hat").focus();
    };
  } else {
    const low = k === 1 ? 21 : 60,
      high = k === 1 ? 108 : 96;
    keys.innerHTML =
      '<button id="minus">Octave −</button><button id="plus">Octave +</button> A W S E D F T G Y H U J K<div class="bank">' +
      Array.from({ length: 13 }, (_, i) => base + i)
        .filter((n) => n >= low && n <= high)
        .map((n) => btn(n, note(n)))
        .join("") +
      "</div>";
    for (const [i, id] of ["minus", "plus"].entries()) {
      const b = $(id) as HTMLButtonElement;
      b.disabled = i ? base + 12 >= high : base <= low;
      b.onclick = () => {
        reset();
        base += i ? 12 : -12;
        panel();
        $(id).focus();
      };
    }
    if (k === 1) {
      const b = document.createElement("button");
      b.id = "sustain";
      b.textContent = "Sustain";
      b.setAttribute("aria-pressed", String(sustain));
      keys.append(b);
      b.onclick = () => {
        sustain = !sustain;
        b.setAttribute("aria-pressed", String(sustain));
        if (!sustain) {
          deferred.forEach((id) => stop(id));
          deferred.clear();
        }
      };
    } else {
      keys.insertAdjacentHTML(
        "beforeend",
        '<select id="reg" aria-label="Air register"><option>Low</option><option>Middle</option><option>High</option></select>' +
          fluteKeys
            .map((a, i) => '<button id="fk' + i + '">' + a + "</button>")
            .join("") +
          '<button id="blow"></button>',
      );
      fluteKeys.forEach((_, i) => ($("fk" + i).onclick = () => toggle(i)));
      $("reg").onchange = () => {
        reg = ($("reg") as HTMLSelectElement).selectedIndex;
        change();
      };
      sync();
    }
  }
  keys.querySelectorAll<HTMLButtonElement>("[data-n],#blow").forEach((b) => {
    const value = () => (b.id === "blow" ? flute : Number(b.dataset.n));
    b.onpointerdown = (e) => {
      if (e.isTrusted) b.setPointerCapture(e.pointerId);
      play(value(), String(e.pointerId));
      if (b.id === "blow") breath = String(e.pointerId);
    };
    b.onclick = (e) => {
      if (!e.detail) tap(value());
    };
  });
}
for (const type of ["pointerup", "pointercancel"] as const)
  window.addEventListener(type, (e) => release(String(e.pointerId)));
dialog.onkeydown = (e) => {
  if (
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target instanceof HTMLSelectElement
  )
    return;
  const id = e.key.toLowerCase();
  if (
    id === " " &&
    e.target instanceof HTMLButtonElement &&
    e.target !== $("blow")
  )
    return;
  if (e.target === $("blow") && id === " ") {
    e.preventDefault();
    if (!e.repeat) {
      play(flute, id);
      breath = id;
    }
    return;
  }
  const i = (k === 2 ? pads : k === 0 ? "654321" : "awsedftgyhujk").indexOf(id);
  if (i < 0 && !(k === 3 && id === " ")) return;
  e.preventDefault();
  if (e.repeat) return;
  const n =
    k === 0 ? i * 23 + frets[i] : k === 2 ? i : id === " " ? flute : base + i;
  if ((k === 1 && (n < 21 || n > 108)) || (k === 3 && n > 96)) return;
  play(n, id);
  if (k === 3 && id === " ") breath = id;
};
window.addEventListener("keyup", (e) => release(e.key.toLowerCase()));
function switchTo() {
  reset();
  dialog.scrollTop = 0;
  k = instrument.selectedIndex;
  base = 60;
  out.textContent = "Synth sound";
  $("caption").textContent = names[k];
  panel();
  paint();
  keys.focus({ preventScroll: true });
}
instrument.onchange = switchTo;
function open(i: number) {
  instrument.selectedIndex = i;
  $("mount").append(scene);
  dialog.showModal();
  switchTo();
}
$("start").onclick = () => open(0);
const lineup = document.createElement("div");
lineup.className = "lineup";
names.forEach((name, i) => {
  const b = document.createElement("button");
  b.textContent = "Play " + name;
  b.onclick = () => open(i);
  lineup.append(b);
});
$("contact").append(lineup);
$("play").onclick = () => open(k);
$("exit").onclick = () => dialog.close();
dialog.onclose = () => {
  reset();
  place();
};
