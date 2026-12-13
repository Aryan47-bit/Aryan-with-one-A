import type { GameStatus } from "./shared.ts";

export const PONG_W = 400;
export const PONG_H = 260;
export const PADDLE_H = 52;
export const PADDLE_W = 8;
export const BALL_R = 5;
export const WIN_SCORE = 7;

export interface PongState {
  leftY: number;
  rightY: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  leftScore: number;
  rightScore: number;
  vsAi: boolean;
  serveDir: 1 | -1;
  winner: 1 | 2 | null;
}

export type PongAction =
  | { type: "step"; dt: number; leftInput: -1 | 0 | 1; rightInput?: -1 | 0 | 1 }
  | { type: "setLeftY"; y: number }
  | { type: "reset"; vsAi?: boolean };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function resetBall(serveDir: 1 | -1) {
  return {
    ballX: PONG_W / 2,
    ballY: PONG_H / 2,
    vx: 190 * serveDir,
    vy: 85 * (serveDir > 0 ? 1 : -1),
  };
}

export function initialPong(vsAi = true): PongState {
  const mid = (PONG_H - PADDLE_H) / 2;
  return {
    leftY: mid,
    rightY: mid,
    ...resetBall(1),
    leftScore: 0,
    rightScore: 0,
    vsAi,
    serveDir: 1,
    winner: null,
  };
}

export function reducePong(state: PongState, action: PongAction): PongState {
  if (action.type === "reset") return initialPong(action.vsAi ?? state.vsAi);
  if (state.winner !== null) return state;

  if (action.type === "setLeftY") {
    return {
      ...state,
      leftY: clamp(action.y - PADDLE_H / 2, 0, PONG_H - PADDLE_H),
    };
  }

  const dt = Math.min(0.05, Math.max(0, action.dt));
  const paddleSpeed = 240;
  const leftY = clamp(state.leftY + action.leftInput * paddleSpeed * dt, 0, PONG_H - PADDLE_H);

  let rightY = state.rightY;
  if (state.vsAi) {
    const aiCenter = rightY + PADDLE_H / 2;
    const diff = state.ballY - aiCenter;
    const aiSpeed = 185;
    const step = clamp(diff, -aiSpeed * dt, aiSpeed * dt);
    rightY = clamp(rightY + step, 0, PONG_H - PADDLE_H);
  } else {
    rightY = clamp(
      rightY + (action.rightInput ?? 0) * paddleSpeed * dt,
      0,
      PONG_H - PADDLE_H,
    );
  }

  let bx = state.ballX + state.vx * dt;
  let by = state.ballY + state.vy * dt;
  let vx = state.vx;
  let vy = state.vy;

  // Top/bottom walls
  if (by - BALL_R < 0) {
    by = BALL_R;
    vy = Math.abs(vy);
  } else if (by + BALL_R > PONG_H) {
    by = PONG_H - BALL_R;
    vy = -Math.abs(vy);
  }

  // Left paddle collision
  const leftX = 16 + PADDLE_W;
  if (
    vx < 0 &&
    bx - BALL_R <= leftX &&
    bx - BALL_R >= 12 &&
    by >= leftY - BALL_R &&
    by <= leftY + PADDLE_H + BALL_R
  ) {
    bx = leftX + BALL_R;
    const offset = (by - (leftY + PADDLE_H / 2)) / (PADDLE_H / 2);
    const speed = Math.min(360, Math.hypot(vx, vy) * 1.04);
    const angle = clamp(offset, -1, 1) * (Math.PI / 4);
    vx = Math.cos(angle) * speed;
    vy = Math.sin(angle) * speed;
  }

  // Right paddle collision
  const rightX = PONG_W - 16 - PADDLE_W;
  if (
    vx > 0 &&
    bx + BALL_R >= rightX &&
    bx + BALL_R <= PONG_W - 12 &&
    by >= rightY - BALL_R &&
    by <= rightY + PADDLE_H + BALL_R
  ) {
    bx = rightX - BALL_R;
    const offset = (by - (rightY + PADDLE_H / 2)) / (PADDLE_H / 2);
    const speed = Math.min(360, Math.hypot(vx, vy) * 1.04);
    const angle = clamp(offset, -1, 1) * (Math.PI / 4);
    vx = -Math.cos(angle) * speed;
    vy = Math.sin(angle) * speed;
  }

  // Scoring
  if (bx < 0) {
    const rightScore = state.rightScore + 1;
    const winner = rightScore >= WIN_SCORE ? 2 : null;
    const nextServe: 1 | -1 = -1;
    return {
      ...state,
      leftY,
      rightY,
      rightScore,
      winner,
      serveDir: nextServe,
      ...(winner ? { ballX: PONG_W / 2, ballY: PONG_H / 2, vx: 0, vy: 0 } : resetBall(nextServe)),
    };
  }
  if (bx > PONG_W) {
    const leftScore = state.leftScore + 1;
    const winner = leftScore >= WIN_SCORE ? 1 : null;
    const nextServe: 1 | -1 = 1;
    return {
      ...state,
      leftY,
      rightY,
      leftScore,
      winner,
      serveDir: nextServe,
      ...(winner ? { ballX: PONG_W / 2, ballY: PONG_H / 2, vx: 0, vy: 0 } : resetBall(nextServe)),
    };
  }

  return {
    ...state,
    leftY,
    rightY,
    ballX: bx,
    ballY: by,
    vx,
    vy,
  };
}

export function statusPong(state: PongState): GameStatus {
  if (state.winner === 1) return "won";
  if (state.winner === 2) return state.vsAi ? "lost" : "complete";
  return "playing";
}
