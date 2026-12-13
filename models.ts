import * as T from "three";
import { wire, piano, note, fluteKeys } from "./music.ts";
export function models() {
  const gold = 0xdca453,
    silver = 0xcbd2d5,
    black = 0x141314,
    white = 0xfff3cf,
    wood = 0x49271d,
    red = 0xb62812;
  const box = new T.BoxGeometry(),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 40).rotateX(Math.PI / 2);
  const mats = new Map<number, T.MeshStandardMaterial>();
  const banks = Array.from({ length: 5 }, () => [] as T.Mesh[]);
  let bank = banks[0];
  function add(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    id = -1,
    shape: T.BufferGeometry = box,
  ) {
    if (!mats.has(c))
      mats.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          metalness: c === gold || c === silver ? 0.94 : 0.08,
          roughness: c === wood ? 0.56 : 0.23,
        }),
      );
    const m = new T.Mesh(shape, mats.get(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.userData.id = id;
    bank.push(m);
    return m;
  }
  function plate(path: string, c: number, z: number, depth: number) {
    const s = new T.Shape();
    for (const part of path.split(";")) {
      const [x, y, a, b, u, v] = part.split(" ").map(Number);
      if (a === undefined) s.moveTo(x, y);
      else s.bezierCurveTo(x, y, a, b, u, v);
    }
    s.closePath();
    return add(
      c,
      0,
      0,
      z,
      1,
      1,
      1,
      -1,
      new T.ExtrudeGeometry(s, {
        depth,
        bevelThickness: 0.045,
        bevelSize: 0.045,
        bevelSegments: 4,
      }),
    );
  }
  plate(
    "0 -1.15;-.8 -1 -1 0 -1.26 -.75;-1.52 -1.66 -.7 -1.82 -1.45 -2.66;-2.65 -4.65 -.8 -5 0 -5;1 -5 2.5 -4.35 1.45 -2.65;.79 -1.72 1.61 -1.73 1.16 -1.11;.8 -1.84 .52 -1.19 0 -1.15",
    red,
    -0.42,
    0.42,
  );
  plate(
    "-.27 -1.4;-.86 -1.6 -.1 -2.3 -.99 -2.95;-1.47 -3.56 .28 -4.2 1.22 -3.87;1.45 -3.37 .35 -3.35 .39 -2.8;.23 -2.13 1 -1.64 .82 -1.52;.56 -1.74 .15 -1.26 -.27 -1.4",
    white,
    0.05,
    0.03,
  );
  plate(
    "-.3 3.25;-.24 4 -.68 4.75 -.27 4.9;.37 5 .06 4.15 .42 3.8;.58 3.5 .21 3.5 .29 3.25",
    0xc07b38,
    -0.15,
    0.29,
  );
  const y = (i: number) => 3.3 - 6.58 * wire(i);
  add(wood, 0, 0.91, 0.09, 0.63, 4.87, 0.21);
  for (let i = 0; i <= 22; i++) {
    add(i ? silver : white, 0, y(i), 0.21, 0.64, i ? 0.021 : 0.075, 0.025);
    if ([3, 5, 7, 9, 12, 15, 17, 19, 21].includes(i))
      for (const x of i === 12 ? [-0.13, 0.13] : [0])
        add(
          white,
          x,
          (y(i) + y(i - 1)) / 2,
          0.21,
          0.072,
          0.072,
          0.02,
          -1,
          round,
        );
  }
  for (const h of [-1.79, -2.33, -2.87]) {
    add(black, 0, h, 0.15, 0.81, 0.25, 0.11);
    add(white, 0, h, 0.213, 0.72, 0.19, 0.05);
  }
  add(silver, 0, -3.39, 0.14, 0.86, 0.47, 0.12);
  for (let i = 0; i < 3; i++) {
    add(
      gold,
      0.85 + i * 0.18,
      -3.32 - i * 0.39,
      0.15,
      0.27,
      0.27,
      0.17,
      -1,
      round,
    );
    add(
      black,
      0.85 + i * 0.18,
      -3.32 - i * 0.39,
      0.25,
      0.12,
      0.12,
      0.03,
      -1,
      round,
    );
  }
  const targets: T.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.103;
    add(silver, -0.51, 3.58 + i * 0.217, 0.04, 0.23, 0.145, 0.14, -1, round);
    add(
      silver,
      -0.16,
      3.58 + i * 0.217,
      0.22,
      0.125,
      0.125,
      0.12,
      i * 23,
      round,
    );
    add(gold, x, -3.36, 0.25, 0.085, 0.25, 0.06);
    for (const h of [-1.79, -2.33, -2.87])
      add(silver, x, h, 0.245, 0.064, 0.064, 0.03, -1, round);
    add(silver, x, 0.04, 0.29, 0.017 - i * 0.0014, 6.79, 0.017, i * 23);
    for (let j = 0; j <= 23; j++) {
      const top = j === 0 ? 3.64 : y(j - 1),
        bottom = j === 23 ? -3.68 : y(j);
      const m = add(
        white,
        x,
        (top + bottom) / 2,
        0.32,
        0.104,
        top - bottom,
        0.02,
        j === 23 ? 200 + i : i * 23 + j,
      );
      bank.pop();
      targets.push(m);
    }
  }
  bank = banks[1];
  plate(
    "-4.5 -1;-4.5 1 -4.7 3.5 -3 3.6;-.7 3.75 -.84 1.12 2.1 1.2;4.2 1.16 4.5 .43 4.5 -1",
    black,
    -0.7,
    0.65,
  );
  add(black, 0, -1.85, -0.39, 9.1, 2.55, 0.65);
  add(gold, 0, -0.66, 0.04, 8.84, 0.063, 0.09);
  for (const x of [-4, 4]) add(black, x, -2.7, -1.1, 0.36, 0.44, 2);
  let count = 0;
  for (const n of piano) {
    const dark = note(n).includes("♯");
    add(
      dark ? black : white,
      -4.29 + (count - (dark ? 0.5 : 0)) * 0.168,
      dark ? -1.35 : -1.81,
      dark ? 0.28 : 0.1,
      dark ? 0.103 : 0.16,
      dark ? 1.26 : 2.16,
      0.23,
      n,
    );
    if (!dark) count++;
  }
  bank = banks[2];
  for (const [x, y0, r, id] of [
    [0, -1, 1.5, 0],
    [-1.75, -1.8, 1, 1],
    [2.6, -1.3, 1.15, 8],
    [-0.95, 0.75, 0.79, 6],
    [0.94, 0.7, 0.91, 7],
    [-3.35, 0.05, 0.94, 3],
    [-2.72, 2, 1.15, 9],
    [2.95, 1.53, 1.32, 10],
  ]) {
    const cym = id === 3 || id >= 9,
      z = id === 0 ? -0.7 : 1,
      h = cym ? 0.51 : id === 0 ? 1 : 0.8;
    add(silver, x, (y0 - 3) / 2, -1, 0.065, y0 + 3, 0.065);
    for (const side of [-1, 1])
      add(silver, x + side * 0.24, -2.83, -1, 0.052, 0.8, 0.05).rotation.z =
        side * 0.75;
    if (!cym) {
      add(red, x, y0 - 0.27, z - 0.46, r * 2, r * 2 * h, 0.85, id, round);
      for (let i = -1; i <= 1; i += 0.5)
        add(
          silver,
          x + i * r * 0.95,
          y0 - r * h * Math.sqrt(1 - i * i) - 0.24,
          z - 0.29,
          0.056,
          0.49,
          0.065,
          id,
        );
      add(
        silver,
        x,
        y0,
        z,
        r * 2.04,
        r * 2.04 * h,
        0.13,
        id === 1 ? 2 : id,
        round,
      );
      add(
        id === 0 ? black : white,
        x,
        y0,
        z + 0.08,
        r * 1.83,
        r * 1.83 * h,
        0.08,
        id,
        round,
      );
    } else {
      for (let j = 0; j < 4; j++)
        add(
          j % 2 ? 0xbc8537 : gold,
          x,
          y0,
          z + j * 0.03,
          r * (2 - j * 0.27),
          r * h * (2 - j * 0.27),
          0.04,
          id,
          round,
        );
      add(gold, x, y0, z + 0.15, 0.49, 0.32, 0.26, id === 10 ? 11 : id, round);
      add(black, x, y0, z + 0.31, 0.1, 0.12, 0.09, id, round);
      if (id === 3) add(gold, x, y0 - 0.2, z - 0.1, 1.85, 0.94, 0.05, 4, round);
    }
  }
  add(silver, 0, -2.7, 0.9, 0.4, 0.74, 0.16, 0);
  add(silver, -3.35, -2.6, 0.9, 0.34, 0.68, 0.14, 5);
  bank = banks[3];
  add(silver, 0, 0, 0, 0.43, 0.43, 9, -2, round).rotation.y = Math.PI / 2;
  for (const x of [-4.5, -2.05, -1.88, 2.71, 2.9, 4.48])
    add(silver, x, 0, 0, 0.51, 0.51, 0.09, -2, round).rotation.y = Math.PI / 2;
  add(silver, -3.55, 0, 0.2, 0.78, 0.58, 0.12, -2, round);
  add(black, -3.55, 0, 0.28, 0.35, 0.23, 0.05, -2, round);
  for (const y of [0.28, -0.25]) add(silver, 1.1, y, 0.2, 6.3, 0.067, 0.09, -2);
  fluteKeys.forEach((key, i) => {
    const x = [
        -1.52, -1.2, -0.62, -0.04, 0.31, 1.25, 1.83, 2.41, 3, 3.54, 4.08, 0.56,
        0.86,
      ][i],
      y = [0, 4, 11, 12].includes(i) ? 0.43 : 0;
    add(silver, x, 0.17, 0.25, 0.09, 0.6, 0.06, 100 + i);
    add(silver, x, y, 0.35, 0.48, 0.46, 0.09, 100 + i, round).name = key;
    add(i === 0 ? gold : silver, x, y, 0.43, 0.35, 0.34, 0.1, 100 + i, round);
  });
  bank = banks[4];
  // 10-hole C Richter diatonic harmonica: comb + cover plates + 20 blow/draw hit regions
  add(wood, 0, 0, -0.05, 8.2, 1.55, 0.72, -1);
  add(silver, 0, 0.56, 0.08, 8.35, 0.45, 0.84, -1);
  add(silver, 0, -0.56, 0.08, 8.35, 0.45, 0.84, -1);
  for (let h = 0; h < 10; h++) {
    const x = (h - 4.5) * 0.76;
    // Upper half: blow (id 0..9)
    add(gold, x, 0.23, 0.34, 0.64, 0.38, 0.16, h);
    // Lower half: draw (id 10..19)
    add(0x4b7f60, x, -0.23, 0.34, 0.64, 0.38, 0.16, 10 + h);
  }
  return { banks, targets };
}
