import type { GameStatus } from "./shared.ts";

export const BRK_W = 400;
export const BRK_H = 300;
export const BRK_PADDLE_W = 68;
export const BRK_PADDLE_H = 10;
export const BRK_BALL_R = 5;
export const BRICK_COLS = 8;
export const BRICK_ROWS = 5;

export interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
}

export interface BreakoutState {
  paddleX: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  attached: boolean;
  lives: number;
  score: number;
  bricks: Brick[];
  outcome: "playing" | "won" | "lost";
}

export type BreakoutAction =
  | { type: "launch" }
  | { type: "setPaddle"; x: number }
  | { type: "step"; dt: number; input: -1 | 0 | 1 }
  | { type: "reset" };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function createBricks(): Brick[] {
  const padX = 16;
  const gap = 4;
  const totalW = BRK_W - padX * 2;
  const bw = (totalW - gap * (BRICK_COLS - 1)) / BRICK_COLS;
  const bh = 14;
  const bricks: Brick[] = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      bricks.push({
        x: padX + c * (bw + gap),
        y: 28 + r * (bh + gap),
        w: bw,
        h: bh,
        hp: r === 0 ? 2 : 1,
      });
    }
  }
  return bricks;
}

export function initialBreakout(): BreakoutState {
  const paddleX = (BRK_W - BRK_PADDLE_W) / 2;
  return {
    paddleX,
    ballX: paddleX + BRK_PADDLE_W / 2,
    ballY: BRK_H - 28 - BRK_BALL_R,
    vx: 150,
    vy: -190,
    attached: true,
    lives: 3,
    score: 0,
    bricks: createBricks(),
    outcome: "playing",
  };
}

export function reduceBreakout(
  state: BreakoutState,
  action: BreakoutAction,
): BreakoutState {
  if (action.type === "reset") return initialBreakout();
  if (state.outcome !== "playing") return state;

  if (action.type === "setPaddle") {
    const px = clamp(action.x - BRK_PADDLE_W / 2, 0, BRK_W - BRK_PADDLE_W);
    return {
      ...state,
      paddleX: px,
      ballX: state.attached ? px + BRK_PADDLE_W / 2 : state.ballX,
    };
  }

  if (action.type === "launch") {
    if (!state.attached) return state;
    return { ...state, attached: false, vx: 145, vy: -195 };
  }

  const dt = Math.min(0.05, Math.max(0, action.dt));
  const paddleX = clamp(state.paddleX + action.input * 280 * dt, 0, BRK_W - BRK_PADDLE_W);
  if (state.attached) {
    return {
      ...state,
      paddleX,
      ballX: paddleX + BRK_PADDLE_W / 2,
      ballY: BRK_H - 28 - BRK_BALL_R,
    };
  }

  let bx = state.ballX + state.vx * dt;
  let by = state.ballY + state.vy * dt;
  let vx = state.vx;
  let vy = state.vy;

  if (bx - BRK_BALL_R < 0) {
    bx = BRK_BALL_R;
    vx = Math.abs(vx);
  } else if (bx + BRK_BALL_R > BRK_W) {
    bx = BRK_W - BRK_BALL_R;
    vx = -Math.abs(vx);
  }
  if (by - BRK_BALL_R < 0) {
    by = BRK_BALL_R;
    vy = Math.abs(vy);
  }

  // Paddle bounce
  const paddleY = BRK_H - 28;
  if (
    vy > 0 &&
    by + BRK_BALL_R >= paddleY &&
    by - BRK_BALL_R <= paddleY + BRK_PADDLE_H &&
    bx >= paddleX - BRK_BALL_R &&
    bx <= paddleX + BRK_PADDLE_W + BRK_BALL_R
  ) {
    by = paddleY - BRK_BALL_R;
    const offset = (bx - (paddleX + BRK_PADDLE_W / 2)) / (BRK_PADDLE_W / 2);
    const speed = Math.min(340, Math.hypot(vx, vy) * 1.01);
    const angle = clamp(offset, -0.95, 0.95) * (Math.PI / 3);
    vx = Math.sin(angle) * speed;
    vy = -Math.cos(angle) * speed;
  }

  // Brick collision (at most 1 brick per step)
  let score = state.score;
  const bricks = state.bricks.map((b) => ({ ...b }));
  for (let i = 0; i < bricks.length; i++) {
    const b = bricks[i];
    if (b.hp <= 0) continue;
    const closestX = clamp(bx, b.x, b.x + b.w);
    const closestY = clamp(by, b.y, b.y + b.h);
    const dx = bx - closestX;
    const dy = by - closestY;
    if (dx * dx + dy * dy <= BRK_BALL_R * BRK_BALL_R) {
      b.hp -= 1;
      score += b.hp === 0 ? 20 : 10;
      if (Math.abs(dx) > Math.abs(dy)) vx = -vx;
      else vy = -vy;
      break;
    }
  }
  const remaining = bricks.filter((b) => b.hp > 0);
  if (remaining.length === 0) {
    return {
      ...state,
      paddleX,
      ballX: bx,
      ballY: by,
      vx,
      vy,
      score,
      bricks: remaining,
      outcome: "won",
    };
  }

  // Lost ball
  if (by - BRK_BALL_R > BRK_H) {
    const lives = state.lives - 1;
    if (lives <= 0) {
      return {
        ...state,
        paddleX,
        lives: 0,
        score,
        bricks: remaining,
        outcome: "lost",
      };
    }
    return {
      ...state,
      paddleX,
      ballX: paddleX + BRK_PADDLE_W / 2,
      ballY: BRK_H - 28 - BRK_BALL_R,
      attached: true,
      lives,
      score,
      bricks: remaining,
    };
  }

  return {
    ...state,
    paddleX,
    ballX: bx,
    ballY: by,
    vx,
    vy,
    score,
    bricks: remaining,
  };
}

export function statusBreakout(state: BreakoutState): GameStatus {
  return state.outcome;
}
