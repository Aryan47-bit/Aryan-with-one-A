import { pitch } from "./music";
type Voice = { end: () => void; channel: number; id: string };
const voices = new Set<Voice>();
let ctx: AudioContext,
  master: GainNode,
  inst: GainNode,
  bed: GainNode,
  noise: AudioBuffer,
  timer = 0;
export const mix = [0.7, 0.7, 0.7, 0.7];
export function levels() {
  if (ctx)
    [master, inst, bed].forEach((g, i) =>
      g.gain.setTargetAtTime(mix[i], ctx.currentTime, 0.012),
    );
}
export function unlock() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    const limiter = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    inst = ctx.createGain();
    bed = ctx.createGain();
    inst.connect(master);
    bed.connect(master);
    master.connect(limiter).connect(ctx.destination);
    noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    levels();
  }
  return ctx.resume();
}
export function stop(id?: string) {
  for (const v of voices)
    if (
      id === undefined ||
      v.id === id ||
      (id === "instruments" && v.id !== "bed")
    )
      v.end();
}
export function hit(
  k: number,
  n: number,
  id: string,
  channel: number,
  delay = 0,
) {
  if (!ctx) return;
  const group = [...voices].filter((v) => v.channel === channel);
  if (
    group.length >=
    (k === 2 ? 24 : k === 1 ? 64 : k === 0 ? 1 : k === 3 ? 1 : 12)
  )
    group[0].end();
  const time = ctx.currentTime + delay,
    drum = k === 2;
  const f = drum
    ? [53, 185, 640, 7300, 6400, 8600, 172, 129, 90, 3500, 4900, 920][n]
    : pitch(n);
  const life = drum
    ? [0.53, 0.25, 0.09, 0.08, 1.2, 0.14, 0.37, 0.45, 0.6, 1.9, 1.1, 0.85][n]
    : [3, 6, 0, 90, 1.8][k];
  const out = ctx.createGain(),
    env = ctx.createGain();
  env.connect(out).connect(k === 4 ? bed : inst);
  const sources: AudioScheduledSourceNode[] = [];
  function tone(
    freq: number,
    level: number,
    type: OscillatorType | "noise" = "sine",
  ) {
    const gain = ctx.createGain();
    gain.gain.value = level;
    gain.connect(env);
    if (type === "noise") {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      src.buffer = noise;
      src.loop = true;
      filter.type = "highpass";
      filter.frequency.value = freq;
      src.connect(filter).connect(gain);
      sources.push(src);
    } else {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      if (drum && n !== 11)
        osc.frequency
          .setValueAtTime(freq * (n === 0 ? 3 : 1.25), time)
          .exponentialRampToValueAtTime(freq, time + 0.06);
      osc.connect(gain);
      sources.push(osc);
    }
  }
  if (drum) {
    if (n < 3 || (n >= 6 && n <= 8) || n === 11)
      tone(f, 1, n === 2 ? "triangle" : "sine");
    if (n === 1 || n === 2)
      tone(n === 1 ? 1200 : 3200, n === 1 ? 1.4 : 0.45, "noise");
    if ((n >= 3 && n <= 5) || n >= 9) {
      tone(f, 1.2, "noise");
      tone(f * 0.68, 0.2, "triangle");
      tone(f * 0.97, 0.14);
    }
  } else {
    tone(f, 1, k === 0 ? "triangle" : "sine");
    if (f * 2 < ctx.sampleRate / 2) tone(f * 2, k === 3 ? 0.09 : 0.28);
    if (k === 3) tone(3800, 0.035, "noise");
    if (k === 1 || k === 0) tone(f * 3, k === 1 ? 0.11 : 0.2);
  }
  env.gain
    .setValueAtTime(0, time)
    .linearRampToValueAtTime(
      k === 4 ? 0.056 : 0.22 * mix[3],
      time + (k === 3 ? 0.045 : 0.004),
    );
  if (k !== 3) env.gain.exponentialRampToValueAtTime(0.0001, time + life);
  const voice = {
    channel,
    id,
    end() {
      voices.delete(voice);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.016);
      for (const s of sources) s.stop(ctx.currentTime + 0.09);
    },
  };
  voices.add(voice);
  sources[0].onended = () => voices.delete(voice);
  for (const s of sources) {
    s.start(time);
    s.stop(time + life + 0.02);
  }
}
export function backing(on: boolean) {
  clearInterval(timer);
  stop("bed");
  if (!on) return;
  let i = 0,
    next = ctx.currentTime;
  const phrase = [
    45, 64, 71, 60, 41, 60, 67, 69, 48, 67, 74, 64, 43, 62, 69, 59,
  ];
  function fill() {
    next = Math.max(next, ctx.currentTime);
    while (next < ctx.currentTime + 0.14) {
      hit(4, phrase[i++ % 16], "bed", 9, next - ctx.currentTime);
      next += 0.32;
    }
  }
  fill();
  timer = window.setInterval(fill, 50);
}
