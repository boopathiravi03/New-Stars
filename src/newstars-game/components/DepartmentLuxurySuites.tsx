import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RoomSpec } from "../rooms";
import { getDepartmentArtTexture, getLuxuryFloorTexture } from "./hallLuxuryTextures";
import LoadedModelProp from "./LoadedModelProp";

const BRASS = "#D4AF37";
const BRASS_HI = "#F3D37A";
const WALNUT = "#3A2519";

function AcousticSlatWing({
  position,
  accent,
  slatColor = WALNUT,
  width = 2.0,
}: {
  position: [number, number, number];
  accent: string;
  slatColor?: string;
  width?: number;
}) {
  const count = Math.max(5, Math.floor(width / 0.28));
  return (
    <group position={position}>
      <mesh position={[0, 1.38, -0.01]}>
        <boxGeometry args={[width, 2.02, 0.03]} />
        <meshStandardMaterial color="#111622" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.38, 0.015]}>
        <boxGeometry args={[width - 0.04, 0.03, 0.025]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <mesh position={[0, 0.36, 0.015]}>
        <boxGeometry args={[width - 0.04, 0.024, 0.025]} />
        <meshBasicMaterial color={BRASS} />
      </mesh>
      {Array.from({ length: count }).map((_, i) => {
        const span = width - 0.3;
        const x = count > 1 ? -span / 2 + (i / (count - 1)) * span : 0;
        return (
          <mesh key={i} position={[x, 1.38, 0.02]}>
            <boxGeometry args={[0.09, 1.94, 0.05]} />
            <meshStandardMaterial color={slatColor} roughness={0.48} metalness={0.12} />
          </mesh>
        );
      })}
    </group>
  );
}

function BrassSconcePair({ z, y = 1.62, span = 2.04, color = "#FBBF24" }: { z: number; y?: number; span?: number; color?: string }) {
  return (
    <>
      {[-span, span].map((sx, i) => (
        <group key={i} position={[sx, y, z]}>
          <mesh>
            <boxGeometry args={[0.085, 0.32, 0.075]} />
            <meshStandardMaterial color={BRASS} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.2, 0.03]}>
            <cylinderGeometry args={[0.04, 0.03, 0.13, 12]} />
            <meshStandardMaterial color="#FEF3C7" emissive={color} emissiveIntensity={1.15} />
          </mesh>
          <mesh position={[0, -0.2, 0.03]}>
            <cylinderGeometry args={[0.03, 0.04, 0.13, 12]} />
            <meshStandardMaterial color="#FEF3C7" emissive={color} emissiveIntensity={1.15} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function LuxuryFloorLamp({ position, color = "#FBBF24" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.17, 0.19, 0.06, 18]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.018, 0.024, 1.68, 12]} />
        <meshStandardMaterial color={BRASS} roughness={0.22} metalness={0.92} />
      </mesh>
      <mesh position={[0, 1.74, 0]}>
        <cylinderGeometry args={[0.17, 0.23, 0.26, 18, 1, true]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive={color}
          emissiveIntensity={0.62}
          roughness={0.78}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function ServerRackCabinet({
  position,
  rotation = [0, 0, 0],
  accent = "#22D3EE",
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  accent?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[0.82, 2.08, 0.56]} />
        <meshStandardMaterial color="#0F172A" roughness={0.34} metalness={0.78} />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <boxGeometry args={[0.86, 0.04, 0.6]} />
        <meshStandardMaterial color={BRASS} roughness={0.24} metalness={0.9} />
      </mesh>
      {/* Glass front tint panel + glowing telemetry blade LEDs */}
      <mesh position={[0, 1.05, 0.285]}>
        <boxGeometry args={[0.72, 1.88, 0.018]} />
        <meshStandardMaterial color="#0B1622" transparent opacity={0.48} roughness={0.1} metalness={0.6} />
      </mesh>
      {[0.42, 0.68, 0.94, 1.2, 1.46, 1.72].map((by, i) => (
        <group key={i} position={[0, by, 0.27]}>
          <mesh>
            <boxGeometry args={[0.64, 0.14, 0.02]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} />
          </mesh>
          <mesh position={[-0.22, 0, 0.014]}>
            <boxGeometry args={[0.14, 0.022, 0.01]} />
            <meshBasicMaterial color={i % 2 === 0 ? accent : "#34D399"} />
          </mesh>
          <mesh position={[0.2, 0, 0.014]}>
            <circleGeometry args={[0.016, 8]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#F59E0B" : accent} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MarbleCredenza({
  position,
  rotation = [0, 0, 0],
  accent,
  children,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  accent: string;
  children?: React.ReactNode;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[1.38, 0.72, 0.42]} />
        <meshStandardMaterial color={WALNUT} roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <boxGeometry args={[1.44, 0.045, 0.46]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.2} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.03, 0.212]}>
        <boxGeometry args={[1.34, 0.038, 0.016]} />
        <meshStandardMaterial color={BRASS} roughness={0.25} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.71, 0.224]}>
        <boxGeometry args={[1.28, 0.016, 0.014]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      {children}
    </group>
  );
}

function GalleryWallFrame({
  position,
  rotation = [0, 0, 0],
  texture,
  width = 1.68,
  height = 1.04,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  texture: THREE.CanvasTexture;
  width?: number;
  height?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.045]} />
        <meshStandardMaterial color={BRASS} roughness={0.25} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.3} metalness={0.12} />
      </mesh>
    </group>
  );
}

function EntrancePortalPillars({ hd, accent }: { hd: number; accent: string }) {
  return (
    <>
      {[-2.02, 2.02].map((px, i) => (
        <group key={i} position={[px, 0, hd]}>
          <mesh position={[0, 0.54, 0]}>
            <boxGeometry args={[0.24, 1.08, 0.24]} />
            <meshStandardMaterial color="#181825" roughness={0.4} metalness={0.55} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[0.3, 0.05, 0.3]} />
            <meshStandardMaterial color={BRASS} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[0, 1.24, 0]}>
            <sphereGeometry args={[0.095, 14, 12]} />
            <meshStandardMaterial color="#FFFFFF" emissive={accent} emissiveIntensity={1.05} roughness={0.14} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function CyberShieldSpinner() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 1.1;
      ref.current.position.y = 1.08 + Math.sin(clock.getElapsedTime() * 2.5) * 0.05;
    }
  });
  return (
    <group ref={ref} position={[0, 1.08, 0]}>
      <mesh>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={1.2} wireframe />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.012, 8, 28]} />
        <meshBasicMaterial color="#6EE7B7" />
      </mesh>
    </group>
  );
}

/**
 * Tailored luxury interior architecture for all 9 specialized department halls
 * (CEO Cabin is handled by CeoCabinGrandSuite.tsx), incorporating 3 real CC0
 * Poly Haven GLTF sculptures (bronze_ray_statue, bronze_whale_statue, ceramic_vase_01).
 */
export default function DepartmentLuxurySuites({ room }: { room: RoomSpec }) {
  const [w, d] = room.size;
  const hw = w / 2;
  const hd = d / 2;
  const floorTex = useMemo(() => getLuxuryFloorTexture(room.key, room.accent), [room.key, room.accent]);
  const ideaTex = useMemo(() => getDepartmentArtTexture("idea_board"), []);
  const neuralTex = useMemo(() => getDepartmentArtTexture("neural_lab"), []);
  const blueTex = useMemo(() => getDepartmentArtTexture("blueprint"), []);
  const moodTex = useMemo(() => getDepartmentArtTexture("moodboard"), []);
  const devTex = useMemo(() => getDepartmentArtTexture("dev_banner"), []);
  const socTex = useMemo(() => getDepartmentArtTexture("soc_matrix"), []);
  const launchTex = useMemo(() => getDepartmentArtTexture("launch_crest"), []);

  const wingW = Math.min(2.2, (w - 4.8) / 2);
  const wingX = w / 2 - wingW / 2 - 0.55;

  return (
    <group>
      {/* Bespoke Luxury Flooring Material & Perimeter Brass/Accent Border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]}>
        <planeGeometry args={[w - 0.28, d - 0.28]} />
        <meshStandardMaterial map={floorTex} roughness={0.56} metalness={0.2} />
      </mesh>

      {/* Architectural Acoustic Back-Wall Wings & Warm Brass Sconces */}
      {wingW > 1.2 && (
        <>
          <AcousticSlatWing
            position={[-wingX, 0, -hd + 0.16]}
            accent={room.accent}
            slatColor={room.key === "testing" || room.key === "development" ? "#1E293B" : WALNUT}
            width={wingW}
          />
          <AcousticSlatWing
            position={[wingX, 0, -hd + 0.16]}
            accent={room.accent}
            slatColor={room.key === "testing" || room.key === "development" ? "#1E293B" : WALNUT}
            width={wingW}
          />
        </>
      )}
      <BrassSconcePair z={-hd + 0.22} span={2.02} color={room.accent} />
      <mesh position={[0, 2.72, -hd + 0.18]}>
        <boxGeometry args={[w - 0.4, 0.032, 0.032]} />
        <meshBasicMaterial color={BRASS_HI} />
      </mesh>

      {/* Champagne-Brass Side Glass Mullions + Glowing Entrance Portal Pillars */}
      {[-1, 1].map((side) =>
        [-2.8, 2.8].map((mz, i) => (
          <mesh key={`${side}-${i}`} position={[side * (hw - 0.06), 1.98, mz]}>
            <boxGeometry args={[0.045, 0.98, 0.045]} />
            <meshStandardMaterial color={BRASS} roughness={0.26} metalness={0.88} />
          </mesh>
        ))
      )}
      <EntrancePortalPillars hd={hd} accent={room.accent} />

      {/* ── 02. DISCOVERY STUDIO (Idea Brainstorm Board, Ceramic Vase & Gallery Table) ── */}
      {room.key === "discovery" && (
        <>
          {/* Freestanding Glass Product Discovery Whiteboard */}
          <group position={[-3.4, 0, 2.35]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[-0.78, 0.88, 0]}>
              <boxGeometry args={[0.06, 1.76, 0.08]} />
              <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.24} />
            </mesh>
            <mesh position={[0.78, 0.88, 0]}>
              <boxGeometry args={[0.06, 1.76, 0.08]} />
              <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.24} />
            </mesh>
            <mesh position={[0, 1.18, 0]}>
              <boxGeometry args={[1.64, 1.06, 0.05]} />
              <meshStandardMaterial color="#0F172A" roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.18, 0.03]}>
              <planeGeometry args={[1.54, 0.96]} />
              <meshStandardMaterial map={ideaTex} roughness={0.28} />
            </mesh>
          </group>
          {/* Side gallery plinth + real CC0 ceramic_vase_01 */}
          <group position={[4.2, 0, -2.2]}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.26, 0.28, 0.84, 20]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.26} metalness={0.18} />
            </mesh>
            <LoadedModelProp
              url="/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"
              position={[0, 0.84, 0]}
              scale={1.0}
              fallbackColor="#38BDF8"
            />
          </group>
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.2]} rotation={[0, -Math.PI / 2, 0]} texture={ideaTex} />
        </>
      )}

      {/* ── 03. RESEARCH & AI LAB (Neural Server Rack + CC0 Bronze Ray Sculpture) ── */}
      {room.key === "research" && (
        <>
          <ServerRackCabinet position={[-4.35, 0, -2.35]} rotation={[0, Math.PI / 2, 0]} accent="#22D3EE" />
          <group position={[-3.2, 0, 2.2]}>
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.38, 0.42, 0.8, 24]} />
              <meshStandardMaterial color="#181F2E" roughness={0.28} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.81, 0]}>
              <cylinderGeometry args={[0.4, 0.4, 0.03, 24]} />
              <meshStandardMaterial color={BRASS} metalness={0.92} roughness={0.22} />
            </mesh>
            <LoadedModelProp
              url="/models/bronze_ray_statue/bronze_ray_statue_1k.gltf"
              position={[0, 0.82, 0]}
              rotation={[0, 0.65, 0]}
              scale={1.05}
              fallbackColor="#22D3EE"
            />
          </group>
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.2]} rotation={[0, -Math.PI / 2, 0]} texture={neuralTex} />
        </>
      )}

      {/* ── 04. STRATEGY & PLANNING WAR ROOM (Blueprints, Credenza & Mini Architectural Tower) ── */}
      {room.key === "strategy" && (
        <>
          <MarbleCredenza position={[4.45, 0, -2.35]} rotation={[0, -Math.PI / 2, 0]} accent="#818CF8">
            {/* Miniature glass architectural city tower model on top */}
            <mesh position={[-0.25, 0.96, 0]}>
              <boxGeometry args={[0.16, 0.4, 0.16]} />
              <meshStandardMaterial color="#93C5FD" transparent opacity={0.78} roughness={0.1} metalness={0.5} />
            </mesh>
            <mesh position={[0.04, 0.89, 0.04]}>
              <boxGeometry args={[0.14, 0.26, 0.14]} />
              <meshStandardMaterial color="#C4B5FD" transparent opacity={0.78} roughness={0.1} metalness={0.5} />
            </mesh>
            {/* Rolled blueprints */}
            <mesh position={[0.4, 0.8, 0]} rotation={[0, 0.3, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, 0.34, 10]} />
              <meshStandardMaterial color="#DBEAFE" roughness={0.7} />
            </mesh>
          </MarbleCredenza>
          <LuxuryFloorLamp position={[-4.2, 0, 2.4]} color="#818CF8" />
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.35]} rotation={[0, -Math.PI / 2, 0]} texture={blueTex} />
        </>
      )}

      {/* ── 05. EXECUTIVE BOARDROOM / CONFERENCE HALL (Hospitality Credenza + Lamp + Art) ── */}
      {room.key === "conference" && (
        <>
          <MarbleCredenza position={[5.12, 0, -2.35]} rotation={[0, -Math.PI / 2, 0]} accent="#C084FC">
            <mesh position={[-0.25, 0.88, 0]}>
              <cylinderGeometry args={[0.04, 0.065, 0.24, 14]} />
              <meshStandardMaterial color="#E0F2FE" transparent opacity={0.76} roughness={0.08} />
            </mesh>
            <LoadedModelProp
              url="/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"
              position={[0.35, 0.76, 0]}
              scale={0.85}
              fallbackColor="#C084FC"
            />
          </MarbleCredenza>
          <LuxuryFloorLamp position={[-4.85, 0, 2.55]} color="#C084FC" />
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.35]} rotation={[0, -Math.PI / 2, 0]} texture={blueTex} width={1.36} height={0.86} />
        </>
      )}

      {/* ── 06. UI/UX DESIGN ATELIER (Pantone Moodboard, Bronze Ray & Ceramic Vase) ── */}
      {room.key === "design" && (
        <>
          <group position={[-3.2, 0, 2.3]}>
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.36, 0.4, 0.8, 22]} />
              <meshStandardMaterial color="#2D1A36" roughness={0.3} metalness={0.3} />
            </mesh>
            <LoadedModelProp
              url="/models/bronze_ray_statue/bronze_ray_statue_1k.gltf"
              position={[0, 0.8, 0]}
              rotation={[0, -0.5, 0]}
              scale={1.0}
              fallbackColor="#E879F9"
            />
          </group>
          <MarbleCredenza position={[4.45, 0, -2.35]} rotation={[0, -Math.PI / 2, 0]} accent="#E879F9">
            <LoadedModelProp
              url="/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"
              position={[-0.3, 0.76, 0]}
              scale={0.95}
              fallbackColor="#E879F9"
            />
            {[-0.02, 0.12, 0.26, 0.4].map((sx, i) => (
              <mesh key={i} position={[sx, 0.8, 0]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[0.1, 0.08, 0.014]} />
                <meshStandardMaterial color={["#E879F9", "#38BDF8", "#34D399", "#F59E0B"][i]} />
              </mesh>
            ))}
          </MarbleCredenza>
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.35]} rotation={[0, -Math.PI / 2, 0]} texture={moodTex} />
        </>
      )}

      {/* ── 07. SOFTWARE ENGINEERING FLOOR (Twin Production Server Racks + Dev Banner) ── */}
      {room.key === "development" && (
        <>
          <ServerRackCabinet position={[-6.8, 0, -2.4]} rotation={[0, Math.PI / 2, 0]} accent="#06B6D4" />
          <ServerRackCabinet position={[6.8, 0, -2.4]} rotation={[0, -Math.PI / 2, 0]} accent="#34D399" />
          <LuxuryFloorLamp position={[-6.6, 0, 2.55]} color="#06B6D4" />
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.3]} rotation={[0, -Math.PI / 2, 0]} texture={devTex} width={1.48} height={0.94} />
        </>
      )}

      {/* ── 08. QA & CYBER SECURITY SOC LAB (Rotating Cyber Shield + Audit Vault Rack) ── */}
      {room.key === "testing" && (
        <>
          <group position={[-3.7, 0, 2.3]}>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.32, 0.36, 0.72, 20]} />
              <meshStandardMaterial color="#0F1F1B" roughness={0.35} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.73, 0]}>
              <cylinderGeometry args={[0.34, 0.34, 0.03, 20]} />
              <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.22} />
            </mesh>
            <CyberShieldSpinner />
          </group>
          <ServerRackCabinet position={[4.95, 0, -2.35]} rotation={[0, -Math.PI / 2, 0]} accent="#34D399" />
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.3]} rotation={[0, -Math.PI / 2, 0]} texture={socTex} />
        </>
      )}

      {/* ── 09. KEYNOTE CINEMA THEATER (Amber Aisle Lighting + Stage Trophy Pedestal) ── */}
      {room.key === "presentation" && (
        <>
          {/* Glowing amber theater aisle guide strips flanking center walkway */}
          {[-0.82, 0.82].map((ax, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[ax, 0.024, 1.9]}>
              <planeGeometry args={[0.04, 3.8]} />
              <meshBasicMaterial color="#F59E0B" transparent opacity={0.8} />
            </mesh>
          ))}
          {/* Stage-left golden keynote trophy plinth (mirrors lectern podium on stage right!) */}
          <group position={[-2.35, 0.24, -1.5]}>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.24, 0.28, 0.76, 18]} />
              <meshStandardMaterial color="#1E1813" roughness={0.38} metalness={0.5} />
            </mesh>
            <LoadedModelProp
              url="/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"
              position={[0, 0.76, 0]}
              scale={0.95}
              fallbackColor="#F59E0B"
            />
          </group>
        </>
      )}

      {/* ── 10. FINAL LAUNCH COMMAND ATRIUM (CC0 Bronze Whale Sculpture + Release Credenza) ── */}
      {room.key === "delivery" && (
        <>
          <group position={[-4.05, 0, 2.2]}>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.56, 0.62, 0.72, 28]} />
              <meshStandardMaterial color="#0F2A28" roughness={0.28} metalness={0.42} />
            </mesh>
            <mesh position={[0, 0.73, 0]}>
              <cylinderGeometry args={[0.58, 0.58, 0.035, 28]} />
              <meshStandardMaterial color={BRASS} metalness={0.92} roughness={0.22} />
            </mesh>
            <LoadedModelProp
              url="/models/bronze_whale_statue/bronze_whale_statue_1k.gltf"
              position={[0, 0.74, 0]}
              rotation={[0, 0.6, 0]}
              scale={0.82}
              fallbackColor="#2DD4BF"
            />
          </group>
          <MarbleCredenza position={[5.38, 0, -2.35]} rotation={[0, -Math.PI / 2, 0]} accent="#2DD4BF">
            {/* Golden Verified Release Artifact Box */}
            <mesh position={[-0.25, 0.9, 0]}>
              <boxGeometry args={[0.26, 0.26, 0.26]} />
              <meshStandardMaterial color={BRASS_HI} metalness={0.92} roughness={0.2} />
            </mesh>
            <LoadedModelProp
              url="/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"
              position={[0.32, 0.76, 0]}
              scale={0.9}
              fallbackColor="#2DD4BF"
            />
          </MarbleCredenza>
          <GalleryWallFrame position={[hw - 0.14, 1.88, -2.3]} rotation={[0, -Math.PI / 2, 0]} texture={launchTex} />
        </>
      )}
    </group>
  );
}
