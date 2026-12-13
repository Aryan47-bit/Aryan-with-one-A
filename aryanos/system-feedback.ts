let context: AudioContext | undefined;
let lastSound = 0;
const tones: Record<string, number[]> = {
  open: [392, 587], close: [494, 330], min: [440, 349],
  mode: [440, 523], space: [330, 440], menu: [523], notice: [523, 659, 784], move: [349, 440],
};

export function systemSound(action: string) {
  const notes = tones[action];
  if (!notes || performance.now() - lastSound < 70) return;
  lastSound = performance.now();
  try {
    context ??= new AudioContext();
    const audio = context;
    void audio.resume().then(() => {
      if (audio.state !== "running" || document.hidden) return;
      notes.forEach((frequency, i) => {
        const at = audio.currentTime + i * 0.045;
        const voice = audio.createOscillator();
        const envelope = audio.createGain();
        voice.frequency.value = frequency;
        envelope.gain.setValueAtTime(0, at)
          .linearRampToValueAtTime(0.035, at + 0.012)
          .exponentialRampToValueAtTime(0.0001, at + 0.105);
        voice.connect(envelope).connect(audio.destination);
        voice.onended = () => { voice.disconnect(); envelope.disconnect(); };
        voice.start(at);
        voice.stop(at + 0.12);
      });
    }).catch(() => {});
  } catch { /* Browsers without Web Audio still animate. */ }
}

export function animateExit(frame: HTMLElement, minimize: boolean) {
  const rect = frame.getBoundingClientRect();
  if (!rect.width || !rect.height || !frame.animate) return;
  const shell = document.createElement("div");
  shell.className = "window-exit";
  shell.setAttribute("aria-hidden", "true");
  Object.assign(shell.style, {
    left: rect.left + "px", top: rect.top + "px",
    width: rect.width + "px", height: rect.height + "px",
  });
  shell.textContent = frame.getAttribute("aria-label");
  frame.closest(".os")?.append(shell);
  shell.animate([
    { opacity: 0.85, transform: "none" },
    { opacity: 0, transform: minimize ? "translateY(32px) scale(.92)" : "translateY(5px) scale(.97)" },
  ], { duration: 145, easing: "ease-in" }).finished.then(() => shell.remove(), () => shell.remove());
}
