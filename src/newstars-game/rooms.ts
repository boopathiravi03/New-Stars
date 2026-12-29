export interface RoomSpec {
  key: string;
  number: string;
  title: string;
  shortTitle: string;
  center: [number, number, number];
  size: [number, number]; // width (x), depth (z)
  accent: string;
  wallColor: string;
  floorColor: string;
  purpose: string;
  hasHoloBoard?: boolean;
  isConference?: boolean;
  isPresentation?: boolean;
  isDelivery?: boolean;
}

/**
 * The 10 interconnected futuristic rooms of the NEWSTARS Virtual AI Company.
 * Arranged around a central glowing atrium corridor so the human player can
 * freely walk between every department using WASD / Arrow keys.
 */
export const OFFICE_ROOMS: RoomSpec[] = [
  {
    key: "reception",
    number: "01",
    title: "Reception & CEO Cabin",
    shortTitle: "CEO Cabin",
    center: [0, 0, -14],
    size: [11, 9],
    accent: "#A855F7",
    wallColor: "#5E4387",
    floorColor: "#332849",
    purpose: "Meet Siva (CEO) and Sarika (Co-Founder) inside the CEO Cabin to begin your product journey.",
    hasHoloBoard: true,
  },
  {
    key: "discovery",
    number: "02",
    title: "Idea Discovery Room",
    shortTitle: "Discovery",
    center: [-14, 0, -14],
    size: [10, 9],
    accent: "#38BDF8",
    wallColor: "#2E5E8A",
    floorColor: "#1F3347",
    purpose: "Submit your idea, URL, or uploads and watch it turn into requirements.",
    hasHoloBoard: true,
  },
  {
    key: "research",
    number: "03",
    title: "Research Laboratory",
    shortTitle: "Research Lab",
    center: [14, 0, -14],
    size: [10, 9],
    accent: "#22D3EE",
    wallColor: "#1E6B7B",
    floorColor: "#1A3740",
    purpose: "Market demand, competitors, AI feasibility, and revenue analysis.",
    hasHoloBoard: true,
  },
  {
    key: "strategy",
    number: "04",
    title: "Strategy & Planning Room",
    shortTitle: "Strategy",
    center: [-14, 0, -2],
    size: [10, 9],
    accent: "#818CF8",
    wallColor: "#40488A",
    floorColor: "#252B4D",
    purpose: "PRD, user stories, architecture, DB schema & API blueprints.",
    hasHoloBoard: true,
  },
  {
    key: "conference",
    number: "05",
    title: "Conference & Meeting Room",
    shortTitle: "Conference",
    center: [0, 0, -2],
    size: [11, 9],
    accent: "#C084FC",
    wallColor: "#6B458B",
    floorColor: "#322444",
    purpose: "Meet with AI leadership around the table to answer discovery questions.",
    hasHoloBoard: true,
    isConference: true,
  },
  {
    key: "design",
    number: "06",
    title: "UI/UX Design Studio",
    shortTitle: "Design Studio",
    center: [14, 0, -2],
    size: [10, 9],
    accent: "#E879F9",
    wallColor: "#804084",
    floorColor: "#3A223D",
    purpose: "Live multi-screen interactive prototypes and theme iterations.",
    hasHoloBoard: true,
  },
  {
    key: "development",
    number: "07",
    title: "Software Development Floor",
    shortTitle: "Dev Floor",
    center: [-7, 0, 10],
    size: [15, 9],
    accent: "#06B6D4",
    wallColor: "#1D617D",
    floorColor: "#1B3340",
    purpose: "Frontend, backend, DB, and DevOps generating real workspace code.",
    hasHoloBoard: true,
  },
  {
    key: "testing",
    number: "08",
    title: "Testing Laboratory",
    shortTitle: "QA & Security",
    center: [11, 0, 10],
    size: [11, 9],
    accent: "#34D399",
    wallColor: "#216A54",
    floorColor: "#19382F",
    purpose: "Automated AST, JSON, HTML & security scans with real evidence.",
    hasHoloBoard: true,
  },
  {
    key: "presentation",
    number: "09",
    title: "Product Presentation Room",
    shortTitle: "Presentation",
    center: [-11, 0, 22],
    size: [12, 9],
    accent: "#F59E0B",
    wallColor: "#855C2B",
    floorColor: "#3B2D1E",
    purpose: "Second review meeting — inspect builds and share feedback.",
    hasHoloBoard: true,
    isPresentation: true,
  },
  {
    key: "delivery",
    number: "10",
    title: "Final Delivery Center",
    shortTitle: "Delivery",
    center: [7, 0, 22],
    size: [12, 9],
    accent: "#2DD4BF",
    wallColor: "#1D736B",
    floorColor: "#183B37",
    purpose: "Verified source ZIP, docs, test report & release celebration.",
    isDelivery: true,
  },
];

export const ROOM_MAP: Record<string, RoomSpec> = Object.fromEntries(
  OFFICE_ROOMS.map((r) => [r.key, r])
);

export const WORLD_BOUNDS = {
  minX: -19.5,
  maxX: 19.5,
  minZ: -19.5,
  maxZ: 27.5,
};

export interface WallAABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const WALL_HALF_T = 0.14;
const SIDE_DOOR_HALF = 1.3;   // 2.6m open doorway on left/right side walls
const FRONT_DOOR_HALF = 1.9;  // 3.8m open doorway on front half-wall

/**
 * Exact axis-aligned wall colliders matching every rendered room wall in VirtualOffice3D.
 * Doors remain completely open so the player walks smoothly between departments.
 */
export const WALL_COLLIDERS: WallAABB[] = OFFICE_ROOMS.flatMap((r) => {
  const [cx, , cz] = r.center;
  const [w, d] = r.size;
  const hw = w / 2;
  const hd = d / 2;
  const sideSeg = (d - SIDE_DOOR_HALF * 2) / 2;
  const frontSeg = (w - FRONT_DOOR_HALF * 2) / 2;
  return [
    // Full solid back wall
    { minX: cx - hw - WALL_HALF_T, maxX: cx + hw + WALL_HALF_T, minZ: cz - hd - WALL_HALF_T, maxZ: cz - hd + WALL_HALF_T },
    // Left side wall (north & south halves, leaving 2.6m center doorway open)
    { minX: cx - hw - WALL_HALF_T, maxX: cx - hw + WALL_HALF_T, minZ: cz - hd - WALL_HALF_T, maxZ: cz - hd + sideSeg },
    { minX: cx - hw - WALL_HALF_T, maxX: cx - hw + WALL_HALF_T, minZ: cz + hd - sideSeg, maxZ: cz + hd + WALL_HALF_T },
    // Right side wall (north & south halves, leaving 2.6m center doorway open)
    { minX: cx + hw - WALL_HALF_T, maxX: cx + hw + WALL_HALF_T, minZ: cz - hd - WALL_HALF_T, maxZ: cz - hd + sideSeg },
    { minX: cx + hw - WALL_HALF_T, maxX: cx + hw + WALL_HALF_T, minZ: cz + hd - sideSeg, maxZ: cz + hd + WALL_HALF_T },
    // Front half-walls (left & right halves, leaving 3.8m center doorway open)
    { minX: cx - hw - WALL_HALF_T, maxX: cx - hw + frontSeg, minZ: cz + hd - WALL_HALF_T, maxZ: cz + hd + WALL_HALF_T },
    { minX: cx + hw - frontSeg, maxX: cx + hw + WALL_HALF_T, minZ: cz + hd - WALL_HALF_T, maxZ: cz + hd + WALL_HALF_T },
  ];
});

const CONF_TABLE = { x: 0, z: -2, r: 1.92 };

function hitsAnyWall(x: number, z: number, radius: number): boolean {
  const obstacles = [...WALL_COLLIDERS, ...PRES_BENCH_COLLIDERS];
  for (const w of obstacles) {
    const nearX = Math.max(w.minX, Math.min(x, w.maxX));
    const nearZ = Math.max(w.minZ, Math.min(z, w.maxZ));
    const dx = x - nearX;
    const dz = z - nearZ;
    if (dx * dx + dz * dz < radius * radius) return true;
  }
  const cdx = x - CONF_TABLE.x;
  const cdz = z - CONF_TABLE.z;
  const minR = CONF_TABLE.r + radius;
  if (cdx * cdx + cdz * cdz < minR * minR) return true;
  return false;
}

/**
 * Axis-separated sliding collision resolver so the founder avatar NEVER penetrates
 * any wall while still sliding smoothly along walls and walking freely through doors.
 */
export function resolveWallCollision(
  nextX: number,
  nextZ: number,
  curX: number,
  curZ: number,
  radius = 0.42
): [number, number] {
  const clampedX = Math.max(WORLD_BOUNDS.minX, Math.min(nextX, WORLD_BOUNDS.maxX));
  const clampedZ = Math.max(WORLD_BOUNDS.minZ, Math.min(nextZ, WORLD_BOUNDS.maxZ));

  let rx = curX;
  let rz = curZ;

  // Slide independently along X and Z axes
  if (!hitsAnyWall(clampedX, rz, radius)) {
    rx = clampedX;
  }
  if (!hitsAnyWall(rx, clampedZ, radius)) {
    rz = clampedZ;
  }

  // Final push-out safety pass (handles both edge overlap AND being strictly inside any obstacle)
  const obstacles = [...WALL_COLLIDERS, ...PRES_BENCH_COLLIDERS];
  for (const w of obstacles) {
    const nearX = Math.max(w.minX, Math.min(rx, w.maxX));
    const nearZ = Math.max(w.minZ, Math.min(rz, w.maxZ));
    const dx = rx - nearX;
    const dz = rz - nearZ;
    const distSq = dx * dx + dz * dz;
    if (distSq === 0) {
      // Strictly inside box (e.g. just stood up from a sofa or teleported) — exit via nearest face
      const dLeft = rx - w.minX;
      const dRight = w.maxX - rx;
      const dTop = rz - w.minZ;
      const dBottom = w.maxZ - rz;
      const minD = Math.min(dLeft, dRight, dTop, dBottom);
      if (minD === dBottom) rz = w.maxZ + radius + 0.02;
      else if (minD === dTop) rz = w.minZ - radius - 0.02;
      else if (minD === dLeft) rx = w.minX - radius - 0.02;
      else rx = w.maxX + radius + 0.02;
    } else if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      rx += (dx / dist) * (radius - dist);
      rz += (dz / dist) * (radius - dist);
    }
  }

  // Round Conference table radial push-out safety pass
  const cdx = rx - CONF_TABLE.x;
  const cdz = rz - CONF_TABLE.z;
  const cDist = Math.hypot(cdx, cdz);
  const cMin = CONF_TABLE.r + radius;
  if (cDist < cMin) {
    const ux = cDist > 0.001 ? cdx / cDist : 0;
    const uz = cDist > 0.001 ? cdz / cDist : 1;
    rx = CONF_TABLE.x + ux * (cMin + 0.01);
    rz = CONF_TABLE.z + uz * (cMin + 0.01);
  }

  return [
    Math.max(WORLD_BOUNDS.minX, Math.min(rx, WORLD_BOUNDS.maxX)),
    Math.max(WORLD_BOUNDS.minZ, Math.min(rz, WORLD_BOUNDS.maxZ)),
  ];
}

export function findRoomAt(x: number, z: number): RoomSpec | null {
  for (const r of OFFICE_ROOMS) {
    const hw = r.size[0] / 2;
    const hd = r.size[1] / 2;
    if (x >= r.center[0] - hw && x <= r.center[0] + hw && z >= r.center[2] - hd && z <= r.center[2] + hd) {
      return r;
    }
  }
  return null;
}

export interface SeatSpec {
  id: string;
  roomKey: "conference" | "presentation";
  label: string;
  pos: [number, number, number];
  yaw: number; // world Y rotation so seated avatar faces inward / toward stage screen
}

const CONF_CENTER: [number, number, number] = [0, 0, -2];
const CONF_SEATS: SeatSpec[] = [0, 1, 2, 3, 4, 5].map((i) => {
  const angle = (i / 6) * Math.PI * 2 + 0.25;
  const rx = Math.cos(angle) * 2.55;
  const rz = Math.sin(angle) * 2.55;
  return {
    id: `conf-seat-${i}`,
    roomKey: "conference",
    label: `Conference Seat ${i + 1}`,
    pos: [CONF_CENTER[0] + rx, 0, CONF_CENTER[2] + rz],
    yaw: Math.atan2(-rx, -rz),
  };
});

const PRES_CENTER: [number, number, number] = [-11, 0, 22];
const PRES_SEATS: SeatSpec[] = [
  { id: "pres-seat-0", roomKey: "presentation", label: "Front Row Left",   pos: [PRES_CENTER[0] - 2.2, 0, PRES_CENTER[2] + 1.05], yaw: Math.PI },
  { id: "pres-seat-1", roomKey: "presentation", label: "Front Row Right",  pos: [PRES_CENTER[0] + 2.2, 0, PRES_CENTER[2] + 1.05], yaw: Math.PI },
  { id: "pres-seat-2", roomKey: "presentation", label: "Second Row Left",  pos: [PRES_CENTER[0] - 2.2, 0, PRES_CENTER[2] + 2.65], yaw: Math.PI },
  { id: "pres-seat-3", roomKey: "presentation", label: "Second Row Right", pos: [PRES_CENTER[0] + 2.2, 0, PRES_CENTER[2] + 2.65], yaw: Math.PI },
];

export const SEAT_DEFS: SeatSpec[] = [...CONF_SEATS, ...PRES_SEATS];

const PRES_BENCH_COLLIDERS: WallAABB[] = PRES_SEATS.map((s) => ({
  minX: s.pos[0] - 1.12,
  maxX: s.pos[0] + 1.12,
  minZ: s.pos[2] - 0.3,
  maxZ: s.pos[2] + 0.32,
}));

export const STATE_COLORS: Record<string, string> = {
  IDLE: "#94A3B8",
  THINKING: "#C084FC",
  PLANNING: "#818CF8",
  WORKING: "#22D3EE",
  COLLABORATING: "#E879F9",
  IN_MEETING: "#A855F7",
  TESTING: "#34D399",
  WAITING_FOR_APPROVAL: "#F59E0B",
  COMPLETED: "#10B981",
  FAILED: "#EF4444",
};
