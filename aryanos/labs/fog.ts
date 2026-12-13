export interface FogSample {
  t: number; // seconds
  accel: number; // synthetic vertical/forward magnitude
  rawScore: number; // 0..1 illustrative CNN output
}

export function generateSyntheticFogTrace(): FogSample[] {
  const samples: FogSample[] = [];
  for (let i = 0; i < 80; i++) {
    const t = Number((i * 0.1).toFixed(1));
    const isFogSegment = i >= 32 && i <= 52;
    const isSpike = i === 15; // isolated false spike
    const base = isFogSegment
      ? 0.25 + 0.15 * Math.sin(i * 1.9)
      : 0.95 + 0.35 * Math.sin(i * 0.55);
    const rawScore = isFogSegment
      ? Math.min(0.96, 0.72 + 0.18 * Math.sin(i * 0.7))
      : isSpike
        ? 0.78
        : Math.max(0.05, 0.15 + 0.08 * Math.cos(i * 0.6));
    samples.push({
      t,
      accel: Number(base.toFixed(3)),
      rawScore: Number(rawScore.toFixed(3)),
    });
  }
  return samples;
}

export function evaluateFogAlerts(
  samples: FogSample[],
  threshold: number,
  useSmoothing: boolean,
): { rawAlerts: boolean[]; filteredAlerts: boolean[] } {
  const rawAlerts = samples.map((s) => s.rawScore >= threshold);
  if (!useSmoothing) {
    return { rawAlerts, filteredAlerts: rawAlerts };
  }

  // 3-sample moving average + hysteresis (enter >= threshold, exit < threshold * 0.8)
  const filteredAlerts: boolean[] = [];
  let active = false;
  for (let i = 0; i < samples.length; i++) {
    const a = samples[Math.max(0, i - 1)].rawScore;
    const b = samples[i].rawScore;
    const c = samples[Math.min(samples.length - 1, i + 1)].rawScore;
    const avg = (a + b + c) / 3;
    if (!active && avg >= threshold) active = true;
    else if (active && avg < threshold * 0.8) active = false;
    filteredAlerts.push(active);
  }
  return { rawAlerts, filteredAlerts };
}
