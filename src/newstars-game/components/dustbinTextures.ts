import * as THREE from "three";

const texCache = new Map<string, THREE.CanvasTexture>();

/**
 * Procedural textures for the classic cylindrical perforated stainless-steel
 * office dustbin (matching the user's reference photo):
 * - colorMap: vertical mirror/satin stainless-steel studio sheen
 * - alphaMap: staggered circular punch-out hole mask (used with alphaTest: 0.48
 *   so holes are truly see-through with zero transparency sorting artifacts)
 */
export function getPerforatedSteelTextures(): {
  colorMap: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const cKey = "perf-steel-color";
  const aKey = "perf-steel-alpha";
  const hitC = texCache.get(cKey);
  const hitA = texCache.get(aKey);
  if (hitC && hitA) return { colorMap: hitC, alphaMap: hitA };

  const w = 1024;
  const h = 512;

  // Vertical mirror-satin stainless reflection bands
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d");
  if (cCtx) {
    const g = cCtx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, "#9BA6B2");
    g.addColorStop(0.14, "#E2E8F0");
    g.addColorStop(0.28, "#7B8794");
    g.addColorStop(0.42, "#F8FAFC");
    g.addColorStop(0.55, "#8E9AA8");
    g.addColorStop(0.72, "#E5ECF3");
    g.addColorStop(0.86, "#7A8694");
    g.addColorStop(1.0, "#9BA6B2");
    cCtx.fillStyle = g;
    cCtx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 3) {
      const a = 0.02 + ((y * 13) % 8) * 0.005;
      cCtx.fillStyle = y % 6 === 0 ? `rgba(255,255,255,${a})` : `rgba(15,23,42,${a})`;
      cCtx.fillRect(0, y, w, 1);
    }
  }

  // Staggered circular hole punch-out mask (white = solid steel, black = open hole)
  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext("2d");
  if (aCtx) {
    aCtx.fillStyle = "#FFFFFF";
    aCtx.fillRect(0, 0, w, h);

    aCtx.fillStyle = "#000000";
    const cols = 48;
    const rows = 20;
    const stepX = w / cols;
    const stepY = (h - 28) / rows;
    const r = Math.min(stepX, stepY) * 0.34;
    for (let row = 0; row < rows; row++) {
      const cy = 14 + stepY * (row + 0.5);
      const shift = row % 2 === 1 ? stepX * 0.5 : 0;
      for (let col = -1; col <= cols; col++) {
        const cx = col * stepX + shift;
        aCtx.beginPath();
        aCtx.arc(cx, cy, r, 0, Math.PI * 2);
        aCtx.fill();
      }
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.ClampToEdgeWrapping;
  alphaMap.minFilter = THREE.LinearFilter;
  alphaMap.magFilter = THREE.LinearFilter;

  texCache.set(cKey, colorMap);
  texCache.set(aKey, alphaMap);
  return { colorMap, alphaMap };
}
