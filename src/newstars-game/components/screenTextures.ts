import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawChrome(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  accent: string,
  active: boolean
) {
  // Deep OLED dark slate background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0A0F1C");
  bg.addColorStop(1, "#0F172A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural dot/grid lines
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top macOS/Linux-style titlebar
  ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 44, w, 2);

  // Window dots
  const dots = ["#EF4444", "#F59E0B", "#10B981"];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(24 + i * 20, 23, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "700 20px Inter, system-ui, sans-serif";
  ctx.fillText(title.toUpperCase(), 96, 30);

  // Live status pill
  const pillText = active ? "LIVE · ACTIVE" : "STANDBY";
  const pillColor = active ? "#10B981" : "#64748B";
  ctx.fillStyle = active ? "rgba(16, 185, 129, 0.18)" : "rgba(100, 116, 139, 0.2)";
  roundedRect(ctx, w - 168, 11, 146, 24, 12);
  ctx.fill();
  ctx.fillStyle = pillColor;
  ctx.beginPath();
  ctx.arc(w - 150, 23, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "800 12px monospace";
  ctx.fillText(pillText, w - 138, 27);
}

function drawWallDashboard(roomKey: string, title: string, accent: string, active: boolean): HTMLCanvasElement {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  drawChrome(ctx, w, h, title, accent, active);

  // Helper panel
  const panel = (x: number, y: number, pw: number, ph: number, label: string) => {
    ctx.fillStyle = "rgba(30, 41, 59, 0.72)";
    roundedRect(ctx, x, y, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 14px monospace";
    ctx.fillText(label, x + 18, y + 28);
  };

  if (roomKey === "development") {
    // IDE Code Editor + Terminal + Git panel
    panel(28, 70, 620, 310, "WORKSPACE // backend/app/main.py");
    const codeLines = [
      ["from fastapi import FastAPI, Depends", "#C084FC"],
      ["from .services.llm_provider import llm_provider", "#67E8F9"],
      ["", "#94A3B8"],
      ["@app.post('/api/projects/{id}/develop')", "#34D399"],
      ["async def trigger_build(project_id: str):", "#F8FAFC"],
      ["    workspace = build_owned_modules(project_id)", "#38BDF8"],
      ["    sha = commit_git_checkpoint(workspace)", "#FBBF24"],
      ["    qa = run_six_automated_checks(workspace)", "#34D399"],
      ["    return {'status': qa.status, 'git': sha}", "#F8FAFC"],
    ];
    ctx.font = "500 17px ui-monospace, monospace";
    codeLines.forEach(([line, col], i) => {
      ctx.fillStyle = "#475569";
      ctx.fillText(String(i + 1).padStart(2, " "), 46, 126 + i * 28);
      ctx.fillStyle = col;
      ctx.fillText(line, 86, 126 + i * 28);
    });

    panel(670, 70, 326, 190, "BUILD PIPELINE");
    ["Frontend Bundle", "FastAPI Endpoints", "SQLite / Postgres", "Docker & Git SHA"].forEach((s, i) => {
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "600 15px Inter, sans-serif";
      ctx.fillText(s, 692, 122 + i * 32);
      ctx.fillStyle = "#10B981";
      ctx.fillRect(880, 110 + i * 32, 92, 12);
    });

    panel(670, 280, 326, 100, "GIT CHECKPOINT");
    ctx.fillStyle = "#67E8F9";
    ctx.font = "700 22px monospace";
    ctx.fillText("HEAD · v1.4.2-ok", 692, 344);

    panel(28, 398, 968, 92, "TERMINAL // LIVE OUTPUT");
    ctx.fillStyle = "#6EE7B7";
    ctx.font = "600 16px monospace";
    ctx.fillText("$ vite build  ->  dist/ built in 3.2s   |   pytest: 8 passed   |   0 errors", 48, 456);
  } else if (roomKey === "research" || roomKey === "presentation") {
    // Analytics Charts + KPI cards + Bars
    const kpis = [
      ["MARKET DEMAND", "HIGH · 92%", "#22D3EE"],
      ["FEASIBILITY", "VERIFIED", "#34D399"],
      ["TARGET SEGMENTS", "3 PERSONAS", "#A855F7"],
      ["REVENUE TIERS", "PRO · ENT", "#F59E0B"],
    ];
    kpis.forEach(([lbl, val, col], i) => {
      const kx = 28 + i * 246;
      panel(kx, 70, 228, 104, lbl);
      ctx.fillStyle = col;
      ctx.font = "800 26px Inter, sans-serif";
      ctx.fillText(val, kx + 18, 144);
    });

    panel(28, 198, 590, 286, "ADOPTION & GROWTH FORECAST");
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    [430, 398, 372, 340, 305, 278, 246, 226].forEach((py, i) => {
      const px = 64 + i * 74;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.fillStyle = `${accent}24`;
    ctx.lineTo(582, 460);
    ctx.lineTo(64, 460);
    ctx.closePath();
    ctx.fill();

    panel(640, 198, 356, 286, "COMPETITOR GAP MATRIX");
    const bars = [
      ["NEWSTARS", 0.92, "#10B981"],
      ["Legacy Suite", 0.44, "#64748B"],
      ["Spreadsheets", 0.28, "#F59E0B"],
      ["Point Tools", 0.56, "#38BDF8"],
    ] as const;
    bars.forEach(([lbl, ratio, col], i) => {
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.fillText(lbl, 662, 266 + i * 54);
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(662, 276 + i * 54, 306, 16);
      ctx.fillStyle = col;
      ctx.fillRect(662, 276 + i * 54, 306 * ratio, 16);
    });
  } else if (roomKey === "design") {
    // UI/UX Artboards & Color Swatches
    panel(28, 70, 320, 412, "MOBILE PROTOTYPE");
    ctx.fillStyle = "#0F172A";
    roundedRect(ctx, 118, 120, 140, 290, 20);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = accent;
    roundedRect(ctx, 136, 148, 104, 48, 8);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(232,121,249,0.28)" : "rgba(56,189,248,0.25)";
      roundedRect(ctx, 136, 212 + i * 44, 104, 32, 6);
      ctx.fill();
    }

    panel(370, 70, 626, 266, "DESKTOP RESPONSIVE WIREFRAME");
    ctx.fillStyle = "#1E293B";
    roundedRect(ctx, 394, 118, 578, 36, 6);
    ctx.fill();
    [394, 594, 794].forEach((cx, i) => {
      ctx.fillStyle = ["rgba(168,85,247,0.28)", "rgba(34,211,238,0.28)", "rgba(16,185,129,0.28)"][i];
      roundedRect(ctx, cx, 174, 178, 132, 10);
      ctx.fill();
    });

    panel(370, 356, 626, 126, "ACTIVE DESIGN TOKENS");
    ["#09090B", "#8B5CF6", "#22D3EE", "#E879F9", "#10B981", "#F59E0B"].forEach((sw, i) => {
      ctx.fillStyle = sw;
      roundedRect(ctx, 394 + i * 98, 404, 80, 56, 10);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF44";
      ctx.stroke();
    });
  } else if (roomKey === "testing") {
    // 6-Check QA & Security Matrix
    panel(28, 70, 600, 412, "AUTOMATED QA & SECURITY SUITE (6 CHECKS)");
    const checks = [
      "Workspace Structure & Required Files",
      "Python AST Syntax Validation",
      "OpenAPI & JSON Schema Integrity",
      "Responsive HTML5 Prototype Check",
      "Zero Leaked API Keys / Secret Scan",
      "Dangerous Call Scan (eval / exec)",
    ];
    checks.forEach((chk, i) => {
      const cy = 122 + i * 56;
      ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
      roundedRect(ctx, 48, cy, 560, 42, 8);
      ctx.fill();
      ctx.fillStyle = "#10B981";
      ctx.font = "800 14px monospace";
      ctx.fillText("PASS", 64, cy + 26);
      ctx.fillStyle = "#F8FAFC";
      ctx.font = "600 15px Inter, sans-serif";
      ctx.fillText(chk, 124, cy + 26);
    });

    panel(652, 70, 344, 412, "SECURITY POSTURE");
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(824, 240, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#34D399";
    ctx.font = "900 42px Inter, sans-serif";
    ctx.fillText("6/6", 784, 254);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "700 14px monospace";
    ctx.fillText("JWT · BCRYPT · 5MB CAP", 734, 382);
    ctx.fillText("PER-USER 403 ISOLATION", 730, 414);
  } else if (roomKey === "strategy") {
    // System Architecture Diagram
    panel(28, 70, 968, 412, "SYSTEM ARCHITECTURE BLUEPRINT");
    const boxes = [
      [76, 195, "REACT / TS UI", "#38BDF8"],
      [310, 195, "FASTAPI + WS", "#818CF8"],
      [548, 195, "SQLALCHEMY DB", "#10B981"],
      [786, 195, "GROQ / OLLAMA", "#C084FC"],
    ] as const;
    boxes.forEach(([bx, by, lbl, col], i) => {
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      roundedRect(ctx, bx, by, 178, 118, 14);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = "800 16px Inter, sans-serif";
      ctx.fillText(lbl, bx + 20, by + 64);
      if (i < boxes.length - 1) {
        ctx.strokeStyle = "#94A3B8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx + 178, by + 59);
        ctx.lineTo(bx + 234, by + 59);
        ctx.stroke();
      }
    });
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 15px monospace";
    ctx.fillText("REST /api/projects/{id}/*   •   SSE Streaming   •   HS256 Auth   •   Git Checkpoints", 142, 410);
  } else if (roomKey === "delivery") {
    panel(28, 70, 560, 412, "VERIFIED RELEASE PACKAGE (.ZIP)");
    ["frontend/ (React + HTML5)", "backend/ (FastAPI + Auth)", "database/ (SQLite + Postgres SQL)", "docs/ (PRD, API, Architecture)", "tests/ (6 Automated Checks)", "Dockerfile + SHA-256 Checksum"].forEach((item, i) => {
      ctx.fillStyle = "#14B8A6";
      ctx.font = "700 18px monospace";
      ctx.fillText("✓", 52, 146 + i * 54);
      ctx.fillStyle = "#F8FAFC";
      ctx.font = "600 18px Inter, sans-serif";
      ctx.fillText(item, 84, 146 + i * 54);
    });
    panel(612, 70, 384, 412, "RELEASE STATUS");
    ctx.strokeStyle = "#2DD4BF";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(804, 248, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#5EEAD4";
    ctx.font = "900 28px Inter, sans-serif";
    ctx.fillText("SHIP READY", 726, 258);
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 13px monospace";
    ctx.fillText("SHA-256: 9f4c...b71a", 726, 396);
  } else {
    // Reception / Discovery / Conference Overview Board
    panel(28, 70, 470, 412, "WORKFLOW ROADMAP · 1 → 13");
    [
      "CEO Cabin (Siva & Sarika)",
      "Discovery (Sakthi)",
      "Research Lab (Sunil & Prapachan)",
      "Strategy (Boopathi)",
      "Design Studio (Samiksha)",
      "Dev Floor (Jammu, Gokul, Prajith)",
      "QA & Security (Sagashram, Kavin)",
      "Delivery (Dharani Priyan)",
    ].forEach((row, i) => {
      ctx.fillStyle = i < 2 ? accent : "#CBD5E1";
      ctx.font = "700 17px Inter, sans-serif";
      ctx.fillText(row, 52, 134 + i * 42);
    });

    panel(522, 70, 474, 194, "ACTIVE SQUAD TELEMETRY");
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 32px Inter, sans-serif";
    ctx.fillText("13 AI SPECIALISTS", 548, 152);
    ctx.fillStyle = accent;
    ctx.font = "600 16px monospace";
    ctx.fillText("HUMAN-IN-THE-LOOP GATES ACTIVE", 548, 196);

    panel(522, 286, 474, 196, "PROJECT ABSTRACT STATUS");
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 16px Inter, sans-serif";
    ctx.fillText("Drop .pdf, .md, .txt, .png, or .json", 548, 358);
    ctx.fillText("inside Discovery chat (max 5 MB).", 548, 390);
  }

  return canvas;
}

function drawMonitorUI(roleKey: string, accent: string, side: "primary" | "secondary", working: boolean): HTMLCanvasElement {
  const w = 512;
  const h = 288;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const label = side === "primary" ? `${roleKey.toUpperCase()} · WORKSPACE` : "LIVE LOGS & METRICS";
  drawChrome(ctx, w, h, label, accent, working);

  if (side === "primary") {
    if (roleKey === "designer") {
      // Artboard swatches
      ctx.fillStyle = "rgba(30,41,59,0.85)";
      roundedRect(ctx, 20, 66, 260, 198, 10);
      ctx.fill();
      ctx.fillStyle = accent;
      roundedRect(ctx, 36, 84, 228, 52, 8);
      ctx.fill();
      ctx.fillStyle = "#334155";
      roundedRect(ctx, 36, 150, 108, 96, 8);
      ctx.fill();
      roundedRect(ctx, 156, 150, 108, 96, 8);
      ctx.fill();
      ["#8B5CF6", "#22D3EE", "#E879F9", "#10B981"].forEach((sw, i) => {
        ctx.fillStyle = sw;
        roundedRect(ctx, 304, 68 + i * 50, 184, 38, 8);
        ctx.fill();
      });
    } else if (roleKey === "database") {
      // SQL Table blocks
      [["users", 24], ["projects", 184], ["agent_tasks", 344]].forEach(([tbl, tx]) => {
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        roundedRect(ctx, tx as number, 74, 142, 180, 8);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillRect(tx as number, 74, 142, 28);
        ctx.fillStyle = "#09090B";
        ctx.font = "800 13px monospace";
        ctx.fillText(tbl as string, (tx as number) + 12, 93);
        ctx.fillStyle = "#CBD5E1";
        ctx.font = "500 11px monospace";
        ["id PK", "owner_id FK", "status", "created_at"].forEach((f, i) => {
          ctx.fillText(f, (tx as number) + 12, 128 + i * 26);
        });
      });
    } else if (roleKey === "researcher" || roleKey === "ceo") {
      // Line chart + bars
      ctx.fillStyle = "rgba(30,41,59,0.75)";
      roundedRect(ctx, 20, 66, 472, 198, 10);
      ctx.fill();
      [0.45, 0.72, 0.58, 0.88, 0.64, 0.94].forEach((r, i) => {
        const bh = 130 * r;
        ctx.fillStyle = i % 2 === 0 ? accent : "#38BDF8";
        ctx.fillRect(48 + i * 70, 236 - bh, 42, bh);
      });
    } else {
      // Crisp code / task / audit lines
      const lines = [
        ["import { StudioEngine } from './core'", "#C084FC"],
        ["const gate = evaluateStep(activeRole)", "#38BDF8"],
        ["if (gate.ready) dispatchHandoff()", "#34D399"],
        ["verifyStaticChecks({ ast: true })", "#FBBF24"],
        ["commitCheckpoint('release-verified')", "#67E8F9"],
        ["status: 200 OK · 0 errors", "#10B981"],
      ];
      ctx.font = "600 15px ui-monospace, monospace";
      lines.forEach(([line, col], i) => {
        ctx.fillStyle = "#475569";
        ctx.fillText(`${i + 1}`, 24, 92 + i * 30);
        ctx.fillStyle = col;
        ctx.fillText(line, 52, 92 + i * 30);
      });
    }
  } else {
    // Secondary monitor: Activity feed + compact donut gauge
    ctx.fillStyle = "rgba(30,41,59,0.78)";
    roundedRect(ctx, 20, 66, 290, 198, 10);
    ctx.fill();
    [
      "› Syncing project state",
      "› Check passed: schema OK",
      "› WebSocket connected",
      "› Git checkpoint ready",
      "› Waiting founder input",
    ].forEach((l, i) => {
      ctx.fillStyle = i === 1 ? "#6EE7B7" : "#CBD5E1";
      ctx.font = "600 13px monospace";
      ctx.fillText(l, 36, 104 + i * 32);
    });

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(406, 165, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.arc(406, 165, 58, -Math.PI / 2, Math.PI * 0.95);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 22px Inter, sans-serif";
    ctx.fillText(working ? "92%" : "64%", 382, 173);
  }

  return canvas;
}

export function getWallScreenTexture(roomKey: string, title: string, accent: string, active: boolean): THREE.CanvasTexture {
  const key = `wall:${roomKey}:${accent}:${active ? 1 : 0}`;
  const cached = textureCache.get(key);
  if (cached) return cached;
  const tex = new THREE.CanvasTexture(drawWallDashboard(roomKey, title, accent, active));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

function drawRoomSign(title: string, accent: string, highlighted: boolean): HTMLCanvasElement {
  const w = 768;
  const h = 112;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, highlighted ? "#1B1633" : "#0F1422");
  bg.addColorStop(1, highlighted ? "#101828" : "#090D16");
  ctx.fillStyle = bg;
  roundedRect(ctx, 4, 4, w - 8, h - 8, 18);
  ctx.fill();

  // Outer glowing architectural frame
  ctx.strokeStyle = highlighted ? accent : `${accent}AA`;
  ctx.lineWidth = highlighted ? 5 : 3;
  roundedRect(ctx, 6, 6, w - 12, h - 12, 16);
  ctx.stroke();

  // Top accent light bar
  ctx.fillStyle = accent;
  roundedRect(ctx, 84, 14, w - 168, 6, 3);
  ctx.fill();

  // Clean, bold department name with NO numeric prefix
  const text = title.toUpperCase();
  ctx.fillStyle = highlighted ? "#FFFFFF" : "#F1F5F9";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const fontSize = text.length > 13 ? 44 : 50;
  ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.fillText(text, w / 2, h / 2 + 5, w - 64);

  return canvas;
}

export function getRoomSignTexture(title: string, accent: string, highlighted: boolean): THREE.CanvasTexture {
  const key = `sign:${title}:${accent}:${highlighted ? 1 : 0}`;
  const cached = textureCache.get(key);
  if (cached) return cached;
  const tex = new THREE.CanvasTexture(drawRoomSign(title, accent, highlighted));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getMonitorTexture(
  roleKey: string,
  accent: string,
  side: "primary" | "secondary",
  working: boolean
): THREE.CanvasTexture {
  const key = `mon:${roleKey}:${accent}:${side}:${working ? 1 : 0}`;
  const cached = textureCache.get(key);
  if (cached) return cached;
  const tex = new THREE.CanvasTexture(drawMonitorUI(roleKey, accent, side, working));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
