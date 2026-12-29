import { WALL_COLLIDERS, WORLD_BOUNDS } from "./rooms";

export type GridPoint = [number, number];

const CELL = 0.75;
const PAD = 0.36; // keep characters comfortably clear of walls while clearing 2.6m doors
const MIN_X = WORLD_BOUNDS.minX - 1;
const MAX_X = WORLD_BOUNDS.maxX + 1;
const MIN_Z = WORLD_BOUNDS.minZ - 1;
const MAX_Z = WORLD_BOUNDS.maxZ + 1;

const COLS = Math.ceil((MAX_X - MIN_X) / CELL);
const ROWS = Math.ceil((MAX_Z - MIN_Z) / CELL);

let blockedCache: Uint8Array | null = null;

function isPointBlocked(x: number, z: number): boolean {
  for (const w of WALL_COLLIDERS) {
    if (x >= w.minX - PAD && x <= w.maxX + PAD && z >= w.minZ - PAD && z <= w.maxZ + PAD) {
      return true;
    }
  }
  return false;
}

function getBlockedGrid(): Uint8Array {
  if (blockedCache) return blockedCache;
  const grid = new Uint8Array(COLS * ROWS);
  for (let r = 0; r < ROWS; r++) {
    const z = MIN_Z + (r + 0.5) * CELL;
    for (let c = 0; c < COLS; c++) {
      const x = MIN_X + (c + 0.5) * CELL;
      if (isPointBlocked(x, z)) grid[r * COLS + c] = 1;
    }
  }
  blockedCache = grid;
  return grid;
}

function toCell(x: number, z: number): [number, number] {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor((x - MIN_X) / CELL)));
  const r = Math.max(0, Math.min(ROWS - 1, Math.floor((z - MIN_Z) / CELL)));
  return [c, r];
}

function toWorld(c: number, r: number): GridPoint {
  return [MIN_X + (c + 0.5) * CELL, MIN_Z + (r + 0.5) * CELL];
}

function nearestWalkable(c: number, r: number, blocked: Uint8Array): [number, number] {
  if (!blocked[r * COLS + c]) return [c, r];
  for (let rad = 1; rad <= 5; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && !blocked[nr * COLS + nc]) {
          return [nc, nr];
        }
      }
    }
  }
  return [c, r];
}

function lineClear(a: GridPoint, b: GridPoint): boolean {
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(2, Math.ceil(dist / 0.35));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (isPointBlocked(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false;
  }
  return true;
}

/**
 * Computes a collision-free A* path through the virtual office corridors and open
 * doorways using WALL_COLLIDERS as the single source of truth.
 */
export function computePath(startX: number, startZ: number, goalX: number, goalZ: number): GridPoint[] {
  const start: GridPoint = [startX, startZ];
  const goal: GridPoint = [goalX, goalZ];
  if (Math.hypot(goalX - startX, goalZ - startZ) < 0.25) return [goal];
  if (lineClear(start, goal)) return [goal];

  const blocked = getBlockedGrid();
  const [sc, sr] = nearestWalkable(...toCell(startX, startZ), blocked);
  const [gc, gr] = nearestWalkable(...toCell(goalX, goalZ), blocked);
  const startIdx = sr * COLS + sc;
  const goalIdx = gr * COLS + gc;
  if (startIdx === goalIdx) return [goal];

  const total = COLS * ROWS;
  const gScore = new Float32Array(total).fill(1e9);
  const fScore = new Float32Array(total).fill(1e9);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const open: number[] = [startIdx];

  const h = (idx: number) => {
    const c = idx % COLS;
    const r = (idx / COLS) | 0;
    return Math.hypot(gc - c, gr - r);
  };

  gScore[startIdx] = 0;
  fScore[startIdx] = h(startIdx);

  const dirs: [number, number, number][] = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
  ];

  let found = false;
  let guard = 0;
  while (open.length > 0 && guard < 3600) {
    guard++;
    let bestPos = 0;
    let cur = open[0];
    let bestF = fScore[cur];
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < bestF) {
        bestF = fScore[open[i]];
        cur = open[i];
        bestPos = i;
      }
    }
    if (cur === goalIdx) {
      found = true;
      break;
    }
    open.splice(bestPos, 1);
    closed[cur] = 1;

    const cc = cur % COLS;
    const cr = (cur / COLS) | 0;
    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const nIdx = nr * COLS + nc;
      if (closed[nIdx] || blocked[nIdx]) continue;
      // Avoid corner-cutting diagonally through a wall corner
      if (dc !== 0 && dr !== 0 && (blocked[cr * COLS + nc] || blocked[nr * COLS + cc])) continue;
      const tent = gScore[cur] + cost;
      if (tent < gScore[nIdx]) {
        cameFrom[nIdx] = cur;
        gScore[nIdx] = tent;
        fScore[nIdx] = tent + h(nIdx);
        if (!open.includes(nIdx)) open.push(nIdx);
      }
    }
  }

  if (!found) return [goal];

  const raw: GridPoint[] = [];
  let node = goalIdx;
  while (node !== -1 && node !== startIdx) {
    const c = node % COLS;
    const r = (node / COLS) | 0;
    raw.push(toWorld(c, r));
    node = cameFrom[node];
  }
  raw.reverse();
  raw.push(goal);

  // Smooth waypoints with greedy line-of-sight pruning
  const smoothed: GridPoint[] = [];
  let anchor: GridPoint = start;
  let i = 0;
  while (i < raw.length) {
    let furthest = i;
    for (let j = raw.length - 1; j > i; j--) {
      if (lineClear(anchor, raw[j])) {
        furthest = j;
        break;
      }
    }
    smoothed.push(raw[furthest]);
    anchor = raw[furthest];
    i = furthest + 1;
  }
  return smoothed;
}
