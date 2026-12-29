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

// Exact world positions matching backend/app/agents_catalog.py & Workstation3D (desk sits at desk_pos.z - 0.85)
const AGENT_DESK_POSITIONS: [number, number][] = [
  [-1.05, -15.5], // ceo (Siva — shared luxury dual CEO desk)
  [1.05, -15.5],  // cofounder (Sarika — shared luxury dual CEO desk)
  [12.0, -15.2],  // researcher (Sunil Kumar)
  [-13.5, -14.8], // ba (Sakthi)
  [-13.5, -3.2],  // architect (Boopathi)
  [14.0, -2.8],   // designer (Samiksha)
  [-10.0, 9.0],   // frontend (Jammu)
  [-7.0, 9.0],    // backend (Gokul Kannan)
  [-4.0, 9.0],    // database (Prajith)
  [15.5, -13.0],  // ai_eng (Prapachan)
  [9.5, 9.2],     // qa (Sagashram)
  [12.5, 9.2],    // security (Kavin Kumar)
  [6.0, 21.5],    // devops (Dharani Priyan)
];

/**
 * Solid AABB colliders for every rendered furniture piece, workstation desk,
 * lounge sofa, coffee table, espresso bar, and presentation lectern podium.
 */
const FURNITURE_COLLIDERS: WallAABB[] = [
  // Monolithic 4.8m Luxury Dual CEO & Co-Founder Command Desk (centered [0, -16.35])
  { minX: -2.44, maxX: 2.44, minZ: -16.9, maxZ: -15.8 },
  // Remaining 11 Workstation Desks (1.62m W x 0.78m D centered at [dx, dz - 0.85])
  ...AGENT_DESK_POSITIONS.slice(2).map(([dx, dz]) => ({
    minX: dx - 0.83,
    maxX: dx + 0.83,
    minZ: dz - 0.85 - 0.41,
    maxZ: dz - 0.85 + 0.41,
  })),
  // CEO Cabin Espresso Bar Station (west wall: local [-hw + 0.56, 0.65] -> world [-4.94, -13.35])
  { minX: -5.28, maxX: -4.6, minZ: -13.9, maxZ: -12.8 },
  // CEO Cabin Lounge Sofa (local [-hw + 1.4, 2.35], rotated 90 deg -> world [-4.1, -11.65])
  { minX: -4.48, maxX: -3.72, minZ: -12.5, maxZ: -10.8 },
  // CEO Cabin Coffee Table (local [-hw + 2.4, 2.35] -> world [-3.1, -11.65])
  { minX: -3.58, maxX: -2.62, minZ: -11.93, maxZ: -11.37 },
  // Presentation Room Stage Podium (local [2.1, -1.3] -> world [-8.9, 20.7])
  { minX: -9.26, maxX: -8.54, minZ: 20.38, maxZ: 21.02 },
  // CEO Cabin East-Wall Sculptural Library & Trophy Credenza (world [5.16, -16.35])
  { minX: 4.92, maxX: 5.42, minZ: -17.08, maxZ: -15.62 },
  // CEO Cabin West-Wall Hospitality & Bonsai Credenza (world [-5.16, -16.35])
  { minX: -5.42, maxX: -4.92, minZ: -17.08, maxZ: -15.62 },
  // CEO Cabin Back-Right Indoor Waterfall Basin Ledge (local [3.38, -hd + 0.34] -> world [3.38, -18.16])
  { minX: 2.15, maxX: 4.6, minZ: -18.5, maxZ: -17.96 },
  // 02 Discovery Glass Whiteboard Stand (world [-17.4, -11.65])
  { minX: -17.65, maxX: -17.15, minZ: -12.55, maxZ: -10.75 },
  // 03 Research Neural Server Rack (world [9.65, -16.35])
  { minX: 9.3, maxX: 10.0, minZ: -16.85, maxZ: -15.85 },
  // 04 Strategy Blueprint Credenza (world [-9.55, -4.35])
  { minX: -9.85, maxX: -9.25, minZ: -5.1, maxZ: -3.6 },
  // 05 Conference Hospitality Credenza (world [5.12, -4.35])
  { minX: 4.84, maxX: 5.4, minZ: -5.1, maxZ: -3.6 },
  // 06 Design Swatch Credenza (world [18.45, -4.35])
  { minX: 18.15, maxX: 18.75, minZ: -5.1, maxZ: -3.6 },
  // 07 Development Twin Production Server Racks (world [-13.8, 7.6] & [-0.2, 7.6])
  { minX: -14.16, maxX: -13.44, minZ: 7.08, maxZ: 8.12 },
  { minX: -0.56, maxX: 0.16, minZ: 7.08, maxZ: 8.12 },
  // 08 Testing Audit Vault Server Rack (world [15.95, 7.65])
  { minX: 15.6, maxX: 16.3, minZ: 7.12, maxZ: 8.18 },
  // 10 Delivery Release Trophy Credenza (world [12.38, 19.65])
  { minX: 12.08, maxX: 12.68, minZ: 18.92, maxZ: 20.38 },
];

export interface CircleObstacle {
  x: number;
  z: number;
  r: number;
}

/**
 * Circular colliders for round Conference table, every room's perforated
 * stainless-steel dustbin, and every potted plant so the founder never clips any object.
 */
const CIRCLE_COLLIDERS: CircleObstacle[] = [
  CONF_TABLE,
  // Hero pedestals, CC0 sculptures & designer floor lamps across the 9 department halls
  { x: -9.8, z: -16.2, r: 0.34 },   // 02 Discovery ceramic vase plinth
  { x: 10.8, z: -11.8, r: 0.48 },   // 03 Research bronze ray sculpture
  { x: -18.2, z: 0.4, r: 0.24 },    // 04 Strategy floor lamp
  { x: -4.85, z: 0.55, r: 0.24 },   // 05 Conference floor lamp
  { x: 10.8, z: 0.3, r: 0.46 },     // 06 Design bronze ray sculpture
  { x: -13.6, z: 12.55, r: 0.24 },  // 07 Development floor lamp
  { x: 7.3, z: 12.3, r: 0.4 },      // 08 Testing cyber-shield pedestal
  { x: -13.35, z: 20.5, r: 0.32 },  // 09 Presentation stage trophy plinth
  { x: 2.95, z: 24.2, r: 0.65 },    // 10 Delivery bronze whale sculpture
  // All 10 halls: perforated dustbin (matches getDustbinLocalPos) + back potted plants
  ...OFFICE_ROOMS.flatMap((r) => {
    const [cx, , cz] = r.center;
    const hw = r.size[0] / 2;
    const hd = r.size[1] / 2;
    const binOffsetX = r.key === "reception" ? 1.9 : 1.18;
    const list: CircleObstacle[] = [
      // Perforated stainless-steel dustbin
      { x: cx + hw - binOffsetX, z: cz + hd - 1.38, r: 0.27 },
      // Back-left & back-right potted plants
      { x: cx - hw + 0.72, z: cz - hd + 0.75, r: 0.25 },
      { x: cx + hw - 0.72, z: cz - hd + 0.75, r: 0.25 },
    ];
    if (r.key === "reception") {
      // Extra front corner potted plants, designer brass floor lamps & holographic AI-core pedestal (east showcase nook)
      list.push(
        { x: cx + hw - 0.78, z: cz + hd - 0.82, r: 0.24 },
        { x: cx - hw + 0.78, z: cz + hd - 0.82, r: 0.24 },
        { x: cx + hw - 0.34, z: cz + 2.05, r: 0.22 },
        { x: cx - hw + 0.55, z: cz + 3.35, r: 0.21 },
        { x: cx + 3.6, z: cz + 1.55, r: 0.4 }
      );
    }
    return list;
  }),
];

function getAllBoxObstacles(): WallAABB[] {
  return [...WALL_COLLIDERS, ...PRES_BENCH_COLLIDERS, ...FURNITURE_COLLIDERS];
}

function getAllCircleObstacles(): CircleObstacle[] {
  return [
    ...CIRCLE_COLLIDERS,
    // All 6 Conference Hall swivel chairs
    ...CONF_SEATS.map((s) => ({ x: s.pos[0], z: s.pos[2], r: 0.29 })),
    // All 13 Workstation ergonomic chairs (tucked behind each desk at desk_pos.z - 0.08)
    ...AGENT_DESK_POSITIONS.map(([dx, dz]) => ({ x: dx, z: dz - 0.08, r: 0.29 })),
  ];
}

/**
 * Returns an unobstructed stand-up floor coordinate right outside a Conference chair
 * or Presentation sofa bench so standing up never traps the founder inside a collider.
 */
export function getSeatExitPos(seat: SeatSpec): [number, number] {
  if (seat.roomKey === "presentation") {
    return [seat.pos[0], seat.pos[2] + 0.79];
  }
  const dx = seat.pos[0] - CONF_TABLE.x;
  const dz = seat.pos[2] - CONF_TABLE.z;
  const len = Math.hypot(dx, dz) || 1;
  return [seat.pos[0] + (dx / len) * 0.82, seat.pos[2] + (dz / len) * 0.82];
}

function hitsAnyWall(
  x: number,
  z: number,
  radius: number,
  extraCircles: CircleObstacle[] = []
): boolean {
  const obstacles = getAllBoxObstacles();
  for (const w of obstacles) {
    const nearX = Math.max(w.minX, Math.min(x, w.maxX));
    const nearZ = Math.max(w.minZ, Math.min(z, w.maxZ));
    const dx = x - nearX;
    const dz = z - nearZ;
    if (dx * dx + dz * dz < radius * radius) return true;
  }
  const circles = extraCircles.length ? [...getAllCircleObstacles(), ...extraCircles] : getAllCircleObstacles();
  for (const c of circles) {
    const cdx = x - c.x;
    const cdz = z - c.z;
    const minR = c.r + radius;
    if (cdx * cdx + cdz * cdz < minR * minR) return true;
  }
  return false;
}

/**
 * Axis-separated sliding collision resolver so the founder avatar NEVER penetrates
 * any wall, desk, chair, sofa, coffee table, espresso bar, dustbin, potted plant, podium,
 * conference table, or live AI character — while sliding smoothly along edges and doorways.
 */
export function resolveWallCollision(
  nextX: number,
  nextZ: number,
  curX: number,
  curZ: number,
  radius = 0.42,
  extraCircles: CircleObstacle[] = []
): [number, number] {
  const clampedX = Math.max(WORLD_BOUNDS.minX, Math.min(nextX, WORLD_BOUNDS.maxX));
  const clampedZ = Math.max(WORLD_BOUNDS.minZ, Math.min(nextZ, WORLD_BOUNDS.maxZ));

  let rx = curX;
  let rz = curZ;

  // Slide independently along X and Z axes
  if (!hitsAnyWall(clampedX, rz, radius, extraCircles)) {
    rx = clampedX;
  }
  if (!hitsAnyWall(rx, clampedZ, radius, extraCircles)) {
    rz = clampedZ;
  }

  // Two-pass push-out safety solver (handles tight corners, dustbins next to walls, dynamic bots, & stand-up recovery)
  const obstacles = getAllBoxObstacles();
  const circles = extraCircles.length ? [...getAllCircleObstacles(), ...extraCircles] : getAllCircleObstacles();
  for (let pass = 0; pass < 2; pass++) {
    for (const w of obstacles) {
      const nearX = Math.max(w.minX, Math.min(rx, w.maxX));
      const nearZ = Math.max(w.minZ, Math.min(rz, w.maxZ));
      const dx = rx - nearX;
      const dz = rz - nearZ;
      const distSq = dx * dx + dz * dz;
      if (distSq === 0) {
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

    for (const c of circles) {
      const cdx = rx - c.x;
      const cdz = rz - c.z;
      const cDist = Math.hypot(cdx, cdz);
      const cMin = c.r + radius;
      if (cDist < cMin) {
        const ux = cDist > 0.001 ? cdx / cDist : 0;
        const uz = cDist > 0.001 ? cdz / cDist : 1;
        rx = c.x + ux * (cMin + 0.01);
        rz = c.z + uz * (cMin + 0.01);
      }
    }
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

/**
 * Returns the exact walkable floor surface Y height at world (x, z) so avatars
 * and their floor rings smoothly step UP onto raised platforms instead of sinking inside them.
 */
export function getFloorElevationAt(x: number, z: number): number {
  // Presentation Room elevated demo stage: center [-11, 22], local [0, 0.12, -1.6], size [6.8 x 0.24 x 2.5]
  if (x >= -14.4 && x <= -7.6 && z >= 19.15 && z <= 21.65) {
    return 0.24;
  }
  // Delivery Center circular release pedestal: center [7, 22], top radius 2.1, height 0.36
  if (Math.hypot(x - 7, z - 22) <= 2.14) {
    return 0.36;
  }
  return 0;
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
