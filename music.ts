export const tuning = [40, 45, 50, 55, 59, 64];
export const pitch = (n: number) => 440 * 2 ** ((n - 69) / 12);
export const note = (n: number) =>
  "C C♯ D D♯ E F F♯ G G♯ A A♯ B".split(" ")[n % 12] + (Math.floor(n / 12) - 1);
export function guitar(s: number, f: number) {
  if (
    !Number.isInteger(s) ||
    s < 0 ||
    s > 5 ||
    !Number.isInteger(f) ||
    f < 0 ||
    f > 22
  )
    throw RangeError();
  return tuning[s] + f;
}
export const wire = (f: number) => 1 - 2 ** (-f / 12);
export const drums = [
  "Kick",
  "Snare",
  "Rim",
  "Closed hat",
  "Open hat",
  "Pedal hat",
  "High tom",
  "Mid tom",
  "Floor tom",
  "Crash",
  "Ride",
  "Ride bell",
];
export const pads = " fgjuhryteio";
export const fluteKeys = [
  "Thumb",
  "L1",
  "L2",
  "L3",
  "G♯",
  "R1",
  "R2",
  "R3",
  "E♭",
  "C♯",
  "C",
  "D trill",
  "D♯ trill",
];
export const codes =
  "0123567a 01235679 0123567 01235678 0123568 012358 012378 01238 012348 0128 0158 018 18 8 023567 0235678 0123568 012358 012378 01238 012348 0128 0158 018 18 8 0238 012345678 012568 01358 01378 1238 2348 0258 05b 013c 12345".split(
    " ",
  );
export const register = (i: number) => (i < 14 ? 0 : i < 26 ? 1 : 2);
export const piano = Array.from({ length: 88 }, (_, i) => i + 21);
