import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Eye, Gamepad2, LayoutDashboard, LogOut, Map, Play, Plus, Radio, Users, X } from "lucide-react";
import { Link } from "../router";
import {
  clearAuth,
  gameApi,
  getStoredToken,
  getStoredUser,
  openProjectSocket,
} from "../newstars-game/api";
import {
  playBinTossSfx,
  playCelebrateSfx,
  playEspressoBrewSfx,
  playFocusSfx,
  playNotebookSfx,
  playSipSfx,
} from "../newstars-game/actionAudio";
import { getDustbinWorldPos, type BinCounts, type WasteTossEvent } from "../newstars-game/components/OfficeProps3D";
import type { FounderProp } from "../newstars-game/components/BoyAvatar3D";
import AuthModal from "../newstars-game/components/AuthModal";
import AgentChatDrawer from "../newstars-game/components/AgentChatDrawer";
import ApprovalGateCard from "../newstars-game/components/ApprovalGateCard";
import CharacterStudioModal from "../newstars-game/components/CharacterStudioModal";
import ConferenceCinemaModal from "../newstars-game/components/ConferenceCinemaModal";
import ConferenceRoundtableModal from "../newstars-game/components/ConferenceRoundtableModal";
import ControlCenter from "../newstars-game/components/ControlCenter";
import MobileTouchControls from "../newstars-game/components/MobileTouchControls";
import Office2DFallback from "../newstars-game/components/Office2DFallback";
import OfficeFlowDock from "../newstars-game/components/OfficeFlowDock";
import StudioExtrasModal from "../newstars-game/components/StudioExtrasModal";
import VirtualOffice3D, { type CameraViewMode, type CoffeeActionPhase, type HandoffBeamEvent } from "../newstars-game/components/VirtualOffice3D";
import { OFFICE_ROOMS, SEAT_DEFS, type RoomSpec, type SeatSpec } from "../newstars-game/rooms";
import type { AgentInfo, AuthUser, ProjectSnapshot, ProjectSummary } from "../newstars-game/types";

class WebGLGuard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function AnimationGame() {
  const [user, setUser] = useState<AuthUser | null>(() => (getStoredToken() ? getStoredUser() : null));
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [providerLabel, setProviderLabel] = useState("local-engine");
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [snapshot, setSnapshot] = useState<ProjectSnapshot | null>(null);
  const [mode, setMode] = useState<"play" | "control">("play");
  const [view3D, setView3D] = useState(true);
  const [cameraView, setCameraView] = useState<CameraViewMode>("overview");
  const [mouseLookLocked, setMouseLookLocked] = useState(false);
  const [resetViewSeq, setResetViewSeq] = useState(0);
  const [wsConnected, setWsConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedAgent, setSelectedAgent] = useState<AgentInfo | null>(null);
  const [studioAgent, setStudioAgent] = useState<AgentInfo | null>(null);
  const [hubOpen, setHubOpen] = useState(false);
  const [seatedSeat, setSeatedSeat] = useState<SeatSpec | null>(null);
  const [askStartPresentation, setAskStartPresentation] = useState(false);
  const [presentationGathering, setPresentationGathering] = useState(false);
  const [presentationZooming, setPresentationZooming] = useState(false);
  const [presentationOpen, setPresentationOpen] = useState(false);
  const [presentationSpeakerKey, setPresentationSpeakerKey] = useState("ceo");
  const [askStartConference, setAskStartConference] = useState(false);
  const [conferenceGathering, setConferenceGathering] = useState(false);
  const [conferenceOpen, setConferenceOpen] = useState(false);
  const [conferenceSpeakerKey, setConferenceSpeakerKey] = useState("ceo");
  const [handRaised, setHandRaised] = useState(false);
  const [activeProp, setActiveProp] = useState<FounderProp>("none");
  const [propBadge, setPropBadge] = useState("");
  const [actionSeq, setActionSeq] = useState(0);
  const [coffeePhase, setCoffeePhase] = useState<CoffeeActionPhase>("idle");
  const [coffeeStatus, setCoffeeStatus] = useState("");
  const [binCounts, setBinCounts] = useState<Record<string, BinCounts>>({});
  const [tossEvent, setTossEvent] = useState<WasteTossEvent | null>(null);
  const [tossRequestSeq, setTossRequestSeq] = useState(0);
  const zoomTimerRef = useRef<number>(0);
  const confTimerRef = useRef<number>(0);
  const propBadgeTimerRef = useRef<number>(0);
  const propAutoClearRef = useRef<number>(0);
  const coffeeTimersRef = useRef<number[]>([]);
  const tossTimerRef = useRef<number>(0);

  const clearCoffeeTimers = useCallback(() => {
    coffeeTimersRef.current.forEach((id) => window.clearTimeout(id));
    coffeeTimersRef.current = [];
  }, []);

  const showTransientBadge = useCallback((badge: string, ms = 5500) => {
    window.clearTimeout(propBadgeTimerRef.current);
    setPropBadge(badge);
    if (badge) {
      propBadgeTimerRef.current = window.setTimeout(() => setPropBadge(""), ms);
    }
  }, []);

  const triggerSipAction = useCallback(() => {
    playSipSfx();
    setActionSeq((n) => n + 1);
    showTransientBadge("Mmm! Fresh espresso sip", 2600);
  }, [showTransientBadge]);

  const handleBinToss = useCallback(
    (room: RoomSpec, fromPos: [number, number, number]) => {
      const kind: "cup" | "paper" = activeProp === "coffee" ? "cup" : "paper";
      const targetPos = getDustbinWorldPos(room, kind);
      playBinTossSfx(kind);
      window.clearTimeout(tossTimerRef.current);
      if (kind === "cup") {
        setActiveProp("none");
      }
      setTossEvent({
        id: `toss-${Date.now()}`,
        roomKey: room.key,
        kind,
        fromPos,
        targetPos,
        createdAt: Date.now(),
      });
      showTransientBadge(
        kind === "cup"
          ? `Coffee cup tossed in ${room.shortTitle} bin!`
          : `Paper recycled in ${room.shortTitle} bin!`,
        3200
      );
      tossTimerRef.current = window.setTimeout(() => {
        setBinCounts((prev) => {
          const cur = prev[room.key] || { paper: 0, cups: 0 };
          return {
            ...prev,
            [room.key]:
              kind === "cup"
                ? { ...cur, cups: cur.cups + 1 }
                : { ...cur, paper: cur.paper + 1 },
          };
        });
        setTossEvent(null);
      }, 620);
    },
    [activeProp, showTransientBadge]
  );

  const triggerStoryProp = useCallback(
    (prop: FounderProp, badge: string) => {
      clearCoffeeTimers();
      window.clearTimeout(propAutoClearRef.current);

      if (prop === "coffee") {
        // Real 4-step barista action: Siva walks to Espresso Bar -> brews with pour/steam/SFX -> carries & offers -> founder receives & takes a full sip!
        setActiveProp("none");
        setCoffeePhase("to_bar");
        setCoffeeStatus("Siva is walking to the Espresso Bar…");
        showTransientBadge("Fresh coffee ordered!", 2000);

        const t1 = window.setTimeout(() => {
          setCoffeePhase("brewing");
          setCoffeeStatus("Brewing fresh house espresso…");
          playEspressoBrewSfx();
        }, 1450);

        const t2 = window.setTimeout(() => {
          setCoffeePhase("delivering");
          setCoffeeStatus("Siva is bringing your hot espresso!");
        }, 3150);

        const t3 = window.setTimeout(() => {
          setCoffeePhase("idle");
          setCoffeeStatus("");
          setActiveProp("coffee");
          setActionSeq((n) => n + 1);
          playSipSfx();
          showTransientBadge(badge || "Fresh Espresso Served · Enjoy!", 5500);
        }, 4650);

        coffeeTimersRef.current = [t1, t2, t3];
        return;
      }

      setCoffeePhase("idle");
      setCoffeeStatus("");
      if (prop !== "none") {
        setActiveProp(prop);
        setActionSeq((n) => n + 1);
      }
      if (prop === "celebrate") {
        playCelebrateSfx();
        propAutoClearRef.current = window.setTimeout(() => setActiveProp("none"), 6500);
      } else if (prop === "notebook") {
        playNotebookSfx();
      } else if (prop === "focus") {
        playFocusSfx();
      }
      showTransientBadge(badge, 5500);
    },
    [clearCoffeeTimers, showTransientBadge]
  );
  const [nearbyAgent, setNearbyAgent] = useState<AgentInfo | null>(null);
  const [handoffBeams, setHandoffBeams] = useState<HandoffBeamEvent[]>([]);
  const [currentRoom, setCurrentRoom] = useState<RoomSpec | null>(OFFICE_ROOMS[0]);
  const [focusRoomKey, setFocusRoomKey] = useState<string | null>(null);
  const [newProjName, setNewProjName] = useState("");
  const [creating, setCreating] = useState(false);
  const virtualKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    document.title = "NEWSTARS — Autonomous AI Company Game";
    gameApi
      .health()
      .then((h) => {
        setBackendOnline(true);
        setProviderLabel(h.llm_provider);
      })
      .catch(() => setBackendOnline(false));
  }, []);

  const applyCameraMode = (next: CameraViewMode, reset = false) => {
    setCameraView(next);
    if (reset) setResetViewSeq((n) => n + 1);
    setMouseLookLocked(next === "closeup" || next === "firstperson");
  };

  const cycleCameraView = () => {
    if (cameraView === "overview") applyCameraMode("closeup");
    else if (cameraView === "closeup") applyCameraMode("firstperson");
    else applyCameraMode("overview", true);
  };

  // Hidden camera hotkeys (documented in procedure.md — intentionally not shown in UI):
  // V = cycle, 1 = Overview, 2 = Close-Up, 3 = First-Person, R = Normal View reset,
  // C = toggle mouse-look / normal cursor in Close-Up & First-Person, Escape = normal cursor
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === "v") {
        setCameraView((prev) => {
          if (prev === "overview") {
            setMouseLookLocked(true);
            return "closeup";
          }
          if (prev === "closeup") {
            setMouseLookLocked(true);
            return "firstperson";
          }
          setMouseLookLocked(false);
          setResetViewSeq((n) => n + 1);
          return "overview";
        });
      } else if (k === "1") {
        setCameraView("overview");
        setMouseLookLocked(false);
      } else if (k === "2") {
        setCameraView("closeup");
        setMouseLookLocked(true);
      } else if (k === "3") {
        setCameraView("firstperson");
        setMouseLookLocked(true);
      } else if (k === "r") {
        setCameraView("overview");
        setMouseLookLocked(false);
        setResetViewSeq((n) => n + 1);
      } else if (k === "c") {
        if (cameraView === "closeup" || cameraView === "firstperson") {
          setMouseLookLocked((prev) => !prev);
        }
      } else if (k === "escape") {
        setMouseLookLocked(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cameraView]);

  const handleStandUp = useCallback(() => {
    window.clearTimeout(zoomTimerRef.current);
    window.clearTimeout(confTimerRef.current);
    setSeatedSeat(null);
    setAskStartPresentation(false);
    setAskStartConference(false);
    setPresentationGathering(false);
    setPresentationZooming(false);
    setConferenceGathering(false);
    setHandRaised(false);
  }, []);

  const handleSeatClick = useCallback((seat: SeatSpec) => {
    setSeatedSeat((prev) => {
      if (prev?.id === seat.id) {
        setAskStartPresentation(false);
        setAskStartConference(false);
        return null;
      }
      setAskStartPresentation(seat.roomKey === "presentation");
      setAskStartConference(seat.roomKey === "conference");
      return seat;
    });
    setHandRaised(false);
    setMouseLookLocked(false);
  }, []);

  const toggleSitInRoom = useCallback(
    (roomKey: "conference" | "presentation") => {
      if (seatedSeat) {
        handleStandUp();
        return;
      }
      const roomSeats = SEAT_DEFS.filter((s) => s.roomKey === roomKey);
      const preferred =
        roomKey === "conference"
          ? roomSeats[1] || roomSeats[0]
          : roomSeats[0];
      if (preferred) {
        setSeatedSeat(preferred);
        setAskStartPresentation(roomKey === "presentation");
        setAskStartConference(roomKey === "conference");
        setMouseLookLocked(false);
      }
    },
    [seatedSeat, handleStandUp]
  );

  const openRoundtableNow = useCallback(() => {
    window.clearTimeout(confTimerRef.current);
    setConferenceGathering(false);
    setConferenceOpen(true);
  }, []);

  const startConferenceRoundtable = useCallback(() => {
    const confSeats = SEAT_DEFS.filter((s) => s.roomKey === "conference");
    const seat = seatedSeat?.roomKey === "conference" ? seatedSeat : confSeats[1] || confSeats[0];
    if (seat) setSeatedSeat(seat);
    setAskStartConference(false);
    setAskStartPresentation(false);
    setSelectedAgent(null);
    setStudioAgent(null);
    setHubOpen(false);
    setMouseLookLocked(false);
    setHandRaised(false);
    setConferenceSpeakerKey("ceo");
    window.clearTimeout(confTimerRef.current);
    setConferenceGathering(true);
    confTimerRef.current = window.setTimeout(() => {
      openRoundtableNow();
    }, 2400);
  }, [seatedSeat, openRoundtableNow]);

  const spawnDecisionHandoff = useCallback((ownerKey: string) => {
    const beam: HandoffBeamEvent = {
      id: `conf-${Date.now()}-${ownerKey}`,
      fromKey: "ceo",
      toKey: ownerKey,
      color: "#22D3EE",
      createdAt: Date.now(),
    };
    setHandoffBeams((prev) => [...prev.slice(-6), beam]);
    window.setTimeout(() => {
      setHandoffBeams((prev) => prev.filter((b) => b.id !== beam.id));
    }, 4500);
  }, []);

  const beginMovieZoom = useCallback(() => {
    window.clearTimeout(zoomTimerRef.current);
    setPresentationGathering(false);
    setPresentationZooming(true);
    zoomTimerRef.current = window.setTimeout(() => {
      setPresentationZooming(false);
      setPresentationOpen(true);
    }, 1050);
  }, []);

  const startRoomPresentation = useCallback(() => {
    const presSeats = SEAT_DEFS.filter((s) => s.roomKey === "presentation");
    const seat = seatedSeat?.roomKey === "presentation" ? seatedSeat : presSeats[0];
    if (seat) setSeatedSeat(seat);
    setAskStartPresentation(false);
    setSelectedAgent(null);
    setStudioAgent(null);
    setHubOpen(false);
    setMouseLookLocked(false);
    setHandRaised(false);
    setPresentationSpeakerKey("ceo");
    // Phase 1: all 13 bots file into the Presentation Room & take their seats (~2.9s),
    // Phase 2: cinematic dolly zoom into the back-wall OLED display (~1.05s) -> movie screen opens
    window.clearTimeout(zoomTimerRef.current);
    setPresentationGathering(true);
    zoomTimerRef.current = window.setTimeout(() => {
      beginMovieZoom();
    }, 2900);
  }, [seatedSeat, beginMovieZoom]);

  useEffect(() => {
    return () => {
      window.clearTimeout(zoomTimerRef.current);
      window.clearTimeout(confTimerRef.current);
      window.clearTimeout(propBadgeTimerRef.current);
      window.clearTimeout(propAutoClearRef.current);
      window.clearTimeout(tossTimerRef.current);
      clearCoffeeTimers();
    };
  }, [clearCoffeeTimers]);

  // [F] sit/stand, [G] put waste/cup in nearest hall dustbin, [Enter] confirm room prompt
  useEffect(() => {
    const onSitKey = (e: KeyboardEvent) => {
      if (presentationOpen || presentationZooming || conferenceOpen || conferenceGathering || mode !== "play") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Enter" && askStartPresentation && seatedSeat?.roomKey === "presentation") {
        e.preventDefault();
        startRoomPresentation();
        return;
      }
      if (e.key === "Enter" && askStartConference && seatedSeat?.roomKey === "conference") {
        e.preventDefault();
        startConferenceRoundtable();
        return;
      }
      const key = e.key.toLowerCase();
      if (key === "f" && (currentRoom?.key === "conference" || currentRoom?.key === "presentation")) {
        e.preventDefault();
        toggleSitInRoom(currentRoom.key);
        return;
      }
      if (key === "g" && (currentRoom || activeProp === "coffee" || activeProp === "notebook")) {
        e.preventDefault();
        setTossRequestSeq((n) => n + 1);
      }
    };
    window.addEventListener("keydown", onSitKey);
    return () => window.removeEventListener("keydown", onSitKey);
  }, [
    presentationOpen,
    presentationZooming,
    conferenceOpen,
    conferenceGathering,
    mode,
    currentRoom,
    activeProp,
    askStartPresentation,
    askStartConference,
    seatedSeat,
    toggleSitInRoom,
    startRoomPresentation,
    startConferenceRoundtable,
  ]);

  // Release pointer lock automatically whenever opening a chat drawer so user can type & click freely
  const openAgentChat = (ag: AgentInfo | null) => {
    setSelectedAgent(ag);
    if (ag) setMouseLookLocked(false);
  };

  useEffect(() => {
    if (!user || !backendOnline || !getStoredToken()) return;
    let active = true;
    gameApi
      .listProjects()
      .then(async (res) => {
        if (!active) return;
        setProjects(res.projects);
        if (res.projects.length > 0) {
          const detail = await gameApi.getProject(res.projects[0].id);
          if (active) setSnapshot(detail);
        }
      })
      .catch(() => {
        if (!active) return;
        clearAuth();
        setUser(null);
      });
    return () => {
      active = false;
    };
  }, [user, backendOnline]);

  const activeProjectId = snapshot?.project.id || "";

  // Real-time WebSocket subscription — syncs Play Mode & Control Mode automatically
  useEffect(() => {
    if (!activeProjectId || !user) return;
    const close = openProjectSocket(
      activeProjectId,
      (ev) => {
        if (ev?.event_type === "handoff.executed") {
          const payload = (ev.payload || {}) as Record<string, unknown>;
          const fromKey = String(payload.lead || ev.agent_key || "");
          const toKey = String(payload.reviewer || "");
          if (fromKey && toKey) {
            const beam: HandoffBeamEvent = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              fromKey,
              toKey,
              color: "#22D3EE",
              createdAt: Date.now(),
            };
            setHandoffBeams((prev) => [...prev.slice(-6), beam]);
            window.setTimeout(() => {
              setHandoffBeams((prev) => prev.filter((b) => b.id !== beam.id));
            }, 4500);
          }
        }
        void gameApi
          .getProject(activeProjectId)
          .then((fresh) => {
            setSnapshot(fresh);
            setSelectedAgent((prev) =>
              prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
            );
            setNearbyAgent((prev) =>
              prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
            );
          })
          .catch(() => {});
      },
      setWsConnected
    );
    return close;
  }, [activeProjectId, user]);

  // Cursor-based polling of persisted DB events for serverless multi-instance environments (e.g. Vercel)
  // whenever the WebSocket is temporarily disconnected.
  const lastEventIdRef = useRef<string>("");
  useEffect(() => {
    if (!activeProjectId || !user || wsConnected) return;
    const timer = window.setInterval(() => {
      if (document.hidden || busy) return;
      void gameApi
        .getEvents(activeProjectId, lastEventIdRef.current, 25)
        .then((res) => {
          if (res.last_id) lastEventIdRef.current = res.last_id;
          if (res.events.length === 0) return;
          return gameApi.getProject(activeProjectId).then((fresh) => {
            setSnapshot(fresh);
            setSelectedAgent((prev) =>
              prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
            );
            setNearbyAgent((prev) =>
              prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
            );
          });
        })
        .catch(() => {});
    }, 8000);
    return () => window.clearInterval(timer);
  }, [activeProjectId, user, wsConnected, busy]);

  const runAction = async (fn: () => Promise<ProjectSnapshot>) => {
    setBusy(true);
    setError("");
    try {
      const updated = await fn();
      setSnapshot(updated);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === updated.project.id);
        return exists
          ? prev.map((p) => (p.id === updated.project.id ? updated.project : p))
          : [updated.project, ...prev];
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    await runAction(() => gameApi.createProject(newProjName.trim(), "", ["web", "saas"]));
    setNewProjName("");
    setCreating(false);
  };

  const handleJumpRoom = (roomKey: string) => {
    setFocusRoomKey(roomKey);
    setMode("play");
    window.setTimeout(() => setFocusRoomKey(null), 150);
  };

  // Unauthenticated gate
  if (!user) {
    return (
      <AuthModal
        backendOnline={backendOnline}
        providerLabel={providerLabel}
        onAuthenticated={(u) => setUser(u)}
      />
    );
  }

  // Empty project state (create first project)
  if (!snapshot) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "radial-gradient(ellipse at 50% 40%, rgba(139,92,246,0.16) 0%, #09090B 68%)",
          color: "#F4F4F5",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: "480px",
            width: "100%",
            background: "#12121B",
            border: "1px solid rgba(139,92,246,0.35)",
            borderRadius: "10px",
            padding: "2rem",
          }}
        >
          <p style={{ fontSize: "0.66rem", fontWeight: 800, letterSpacing: "0.22em", color: "#22D3EE", textTransform: "uppercase", marginBottom: "0.5rem" }}>
            Welcome, {user.name}
          </p>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 900, marginBottom: "0.6rem" }}>
            Launch Your First AI Company Project
          </h1>
          <p style={{ fontSize: "0.86rem", color: "#A1A1AA", marginBottom: "1.25rem", lineHeight: 1.6 }}>
            We&apos;ll spawn all 13 specialists (including Siva &amp; Sarika in the CEO Cabin) across 10 futuristic rooms and connect them to your real
            persistent workspace.
          </p>
          <form onSubmit={handleCreateProject} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <input
              type="text"
              required
              minLength={2}
              placeholder="Project Name (e.g., PulseCRM AI)"
              value={newProjName}
              onChange={(e) => setNewProjName(e.target.value)}
              style={{
                padding: "0.75rem 0.9rem",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "#09090B",
                color: "#F4F4F5",
                fontSize: "0.9rem",
              }}
            />
            <button
              type="submit"
              disabled={busy}
              style={{
                padding: "0.85rem",
                borderRadius: "6px",
                background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
                color: "#FFFFFF",
                fontSize: "0.74rem",
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              {busy ? "Initializing HQ…" : "Enter 3D Virtual Office →"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeStage = snapshot.stages.find((s) => s.stage_key === snapshot.project.current_stage);
  const activeStageRoom = activeStage?.room_key || "reception";
  const waitingRooms = snapshot.stages
    .filter((s) => s.status === "WAITING_APPROVAL")
    .map((s) => s.room_key);
  const roomAgents = currentRoom
    ? snapshot.agents.filter((a) => a.current_room === currentRoom.key)
    : [];
  const primaryTalkBot =
    nearbyAgent || roomAgents[0] || snapshot.agents.find((a) => a.agent_key === "ceo") || snapshot.agents[0];
  const squadLabel = snapshot.team_topology?.label || "Cross-Functional AI Squad";
  const recommendedNext = snapshot.recommended_next || null;
  const recommendedAgent = recommendedNext
    ? snapshot.agents.find((a) => a.agent_key === recommendedNext.agent_key) || null
    : null;

  const goToAndTalk = (ag: AgentInfo, roomKey?: string) => {
    setFocusRoomKey(roomKey || ag.current_room);
    openAgentChat(ag);
    setMode("play");
    window.setTimeout(() => setFocusRoomKey(null), 150);
  };

  const refreshProjectNow = async () => {
    try {
      const fresh = await gameApi.getProject(snapshot.project.id);
      setSnapshot(fresh);
      setSelectedAgent((prev) =>
        prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
      );
      setNearbyAgent((prev) =>
        prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
      );
    } catch {
      // ignore transient refresh failure
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#09090B", color: "#F4F4F5", overflow: "hidden" }}>
      {/* Top Global Command Bar */}
      <header
        style={{
          height: "56px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0 1rem",
          background: "#0D0D14",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          zIndex: 40,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              fontSize: "0.62rem",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#A1A1AA",
            }}
          >
            <ArrowLeft size={13} />
            <span className="nsg-hide-sm">Main</span>
          </Link>
          <span style={{ color: "#3F3F46" }}>|</span>
          <select
            value={snapshot.project.id}
            onChange={(e) => {
              void runAction(() => gameApi.getProject(e.target.value));
            }}
            style={{
              background: "#181822",
              color: "#F4F4F5",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "4px",
              padding: "0.3rem 0.6rem",
              fontSize: "0.76rem",
              fontWeight: 700,
              maxWidth: "180px",
            }}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            title="New Project"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "4px",
              border: "1px solid rgba(255,255,255,0.16)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#22D3EE",
            }}
          >
            <Plus size={14} />
          </button>
          <span
            title="WebSocket real-time status"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              fontSize: "0.6rem",
              fontWeight: 700,
              color: wsConnected ? "#34D399" : "#F59E0B",
              textTransform: "uppercase",
            }}
          >
            <Radio size={11} />
            <span className="nsg-hide-sm">{wsConnected ? "Live" : "Syncing"}</span>
          </span>
        </div>

        {/* Play Mode <-> Control Mode Switch */}
        <div
          style={{
            display: "flex",
            padding: "3px",
            borderRadius: "6px",
            background: "#060609",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <button
            type="button"
            onClick={() => setMode("play")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: "0.35rem 0.85rem",
              borderRadius: "4px",
              fontSize: "0.66rem",
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              background: mode === "play" ? "#8B5CF6" : "transparent",
              color: mode === "play" ? "#FFFFFF" : "#A1A1AA",
            }}
          >
            <Gamepad2 size={13} />
            <span>Play Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("control")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: "0.35rem 0.85rem",
              borderRadius: "4px",
              fontSize: "0.66rem",
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              background: mode === "control" ? "#06B6D4" : "transparent",
              color: mode === "control" ? "#09090B" : "#A1A1AA",
            }}
          >
            <LayoutDashboard size={13} />
            <span>Control Mode</span>
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {mode === "play" && (
            <button
              type="button"
              onClick={() => setView3D((v) => !v)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.35rem 0.65rem",
                borderRadius: "4px",
                border: "1px solid rgba(255,255,255,0.16)",
                fontSize: "0.62rem",
                fontWeight: 700,
                color: "#D4D4D8",
              }}
            >
              <Map size={12} />
              <span>{view3D ? "2D Map" : "3D World"}</span>
            </button>
          )}
          <button
            type="button"
            title="Sign out"
            onClick={() => {
              clearAuth();
              setUser(null);
              setSnapshot(null);
            }}
            style={{
              padding: "0.35rem 0.5rem",
              color: "#A1A1AA",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* Inline New Project Popover */}
      {creating && (
        <form
          onSubmit={handleCreateProject}
          style={{
            display: "flex",
            gap: "0.5rem",
            padding: "0.6rem 1rem",
            background: "#13131E",
            borderBottom: "1px solid rgba(139,92,246,0.3)",
          }}
        >
          <input
            type="text"
            required
            placeholder="New project name..."
            value={newProjName}
            onChange={(e) => setNewProjName(e.target.value)}
            style={{
              flex: 1,
              padding: "0.45rem 0.75rem",
              borderRadius: "4px",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "#09090B",
              color: "#FFFFFF",
              fontSize: "0.82rem",
            }}
          />
          <button type="submit" disabled={busy} style={{ padding: "0.45rem 1rem", borderRadius: "4px", background: "#8B5CF6", color: "#FFF", fontSize: "0.7rem", fontWeight: 800 }}>
            Create
          </button>
          <button type="button" onClick={() => setCreating(false)} style={{ color: "#A1A1AA", padding: "0 0.5rem" }}>
            <X size={15} />
          </button>
        </form>
      )}

      {error && (
        <div role="alert" style={{ padding: "0.5rem 1rem", background: "rgba(239,68,68,0.16)", color: "#FCA5A5", fontSize: "0.78rem" }}>
          {error}
        </div>
      )}

      {/* Main Workspace Area */}
      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
        {mode === "play" ? (
          <>
            {view3D ? (
              <WebGLGuard
                fallback={
                  <Office2DFallback
                    agents={snapshot.agents}
                    selectedAgentKey={selectedAgent?.agent_key || null}
                    activeStageRoom={activeStageRoom}
                    onSelectAgent={(ag) => openAgentChat(ag)}
                    onJumpRoom={handleJumpRoom}
                  />
                }
              >
                <Suspense
                  fallback={
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.65rem",
                        background: "radial-gradient(ellipse at 50% 45%, #16182B 0%, #09090B 72%)",
                        color: "#A1A1AA",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                      }}
                    >
                      <span style={{ color: "#22D3EE" }}>Loading 3D Virtual Office…</span>
                    </div>
                  }
                >
                  <VirtualOffice3D
                    agents={snapshot.agents}
                    selectedAgentKey={selectedAgent?.agent_key || null}
                    nearbyAgentKey={nearbyAgent?.agent_key || null}
                    recommendedAgentKey={recommendedNext?.agent_key || null}
                    activeStageRoom={activeStageRoom}
                    waitingRooms={waitingRooms}
                    handoffBeams={handoffBeams}
                    focusRoomKey={focusRoomKey}
                    cameraView={cameraView}
                    resetViewSeq={resetViewSeq}
                    mouseLookLocked={mouseLookLocked}
                    virtualKeysRef={virtualKeysRef}
                    seatedSeat={seatedSeat}
                    handRaised={handRaised}
                    activeProp={activeProp}
                    propBadge={propBadge}
                    actionSeq={actionSeq}
                    coffeePhase={coffeePhase}
                    binCounts={binCounts}
                    tossEvent={tossEvent}
                    tossRequestSeq={tossRequestSeq}
                    presentationGathering={presentationGathering}
                    presentationActive={presentationOpen}
                    presentationZooming={presentationZooming}
                    presentationSpeakerKey={presentationSpeakerKey}
                    conferenceGathering={conferenceGathering}
                    conferenceActive={conferenceOpen}
                    conferenceSpeakerKey={conferenceSpeakerKey}
                    onMouseLookChange={setMouseLookLocked}
                    onSelectAgent={(ag) => openAgentChat(ag)}
                    onNearbyAgentChange={setNearbyAgent}
                    onRoomChange={setCurrentRoom}
                    onSeatClick={handleSeatClick}
                    onStandUp={handleStandUp}
                    onServeCoffee={() =>
                      triggerStoryProp("coffee", "Fresh Espresso Served · Ready to Build")
                    }
                    onBinClick={handleBinToss}
                  />
                </Suspense>
              </WebGLGuard>
            ) : (
              <Office2DFallback
                agents={snapshot.agents}
                selectedAgentKey={selectedAgent?.agent_key || null}
                activeStageRoom={activeStageRoom}
                onSelectAgent={(ag) => openAgentChat(ag)}
                onJumpRoom={handleJumpRoom}
              />
            )}

            {/* Minimal Corner Eye Button (cycles: Close-Up -> First-Person -> Normal Overview; hotkeys in procedure.md) */}
            {view3D && (
              <button
                type="button"
                onClick={cycleCameraView}
                aria-label="Toggle camera view"
                style={{
                  position: "absolute",
                  top: "14px",
                  right: selectedAgent ? "418px" : "14px",
                  width: "38px",
                  height: "38px",
                  borderRadius: "999px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    cameraView === "closeup"
                      ? "linear-gradient(135deg, #8B5CF6, #06B6D4)"
                      : cameraView === "firstperson"
                        ? "linear-gradient(135deg, #10B981, #06B6D4)"
                        : "rgba(10, 12, 20, 0.9)",
                  border:
                    cameraView === "overview"
                      ? "1px solid rgba(255,255,255,0.2)"
                      : "1px solid rgba(255,255,255,0.5)",
                  color: "#FFFFFF",
                  boxShadow:
                    cameraView === "closeup"
                      ? "0 0 18px rgba(139, 92, 246, 0.55)"
                      : cameraView === "firstperson"
                        ? "0 0 18px rgba(16, 185, 129, 0.55)"
                        : "0 8px 24px rgba(0,0,0,0.45)",
                  backdropFilter: "blur(12px)",
                  cursor: "pointer",
                  transition: "right 0.2s ease, background 0.2s ease, box-shadow 0.2s ease",
                  zIndex: 14,
                }}
              >
                <Eye size={17} />
              </button>
            )}

            {/* Subtle First-Person Center Gaze Reticle */}
            {view3D && cameraView === "firstperson" && !selectedAgent && (
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "6px",
                  height: "6px",
                  marginLeft: "-3px",
                  marginTop: "-3px",
                  borderRadius: "50%",
                  background: "rgba(103, 232, 249, 0.85)",
                  boxShadow: "0 0 8px #22D3EE",
                  pointerEvents: "none",
                  zIndex: 9,
                }}
              />
            )}

            {/* Smart Proximity & Room Specialist HUD (talks directly to ANY nearby/room bot, not just CEO!) */}
            <div
              style={{
                position: "absolute",
                top: "14px",
                left: "14px",
                maxWidth: "365px",
                background: "rgba(12, 12, 18, 0.88)",
                border: `1px solid ${(nearbyAgent?.accent_color || currentRoom?.accent || "#8B5CF6")}66`,
                borderRadius: "10px",
                padding: "0.85rem 1rem",
                backdropFilter: "blur(12px)",
                zIndex: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                <div style={{ fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.16em", color: "#22D3EE", textTransform: "uppercase" }}>
                  {currentRoom ? currentRoom.title : "Central Atrium Corridor"}
                </div>
              </div>
              <div style={{ fontSize: "0.56rem", fontWeight: 700, color: "#A78BFA", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: "2px" }}>
                {squadLabel}
              </div>

              <p style={{ fontSize: "0.76rem", color: "#D4D4D8", margin: "0.4rem 0 0.6rem", lineHeight: 1.48 }}>
                {nearbyAgent ? (
                  <>
                    Near <strong style={{ color: "#FFFFFF" }}>{nearbyAgent.name}</strong> ({nearbyAgent.role_title}) —{" "}
                    <span style={{ color: nearbyAgent.accent_color }}>{nearbyAgent.state.replace(/_/g, " ")}</span>.{" "}
                    Press <strong>E</strong> or click below to speak directly.
                  </>
                ) : (
                  currentRoom?.purpose || "Walk near any bot (WASD / Arrows) or click them to speak directly."
                )}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: roomAgents.length > 0 ? "0.55rem" : 0 }}>
                {(currentRoom?.key === "conference" || currentRoom?.key === "presentation") && (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleSitInRoom(currentRoom.key as "conference" | "presentation")}
                      style={{
                        padding: "0.4rem 0.72rem",
                        borderRadius: "5px",
                        border: seatedSeat ? "1px solid #22D3EE" : "1px solid rgba(167, 139, 250, 0.55)",
                        background: seatedSeat ? "rgba(8, 145, 178, 0.28)" : "rgba(139, 92, 246, 0.16)",
                        color: seatedSeat ? "#A5F3FC" : "#DDD6FE",
                        fontSize: "0.6rem",
                        fontWeight: 900,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {seatedSeat ? "[F] Stand Up" : "[F] Sit Down"}
                    </button>
                    {currentRoom?.key === "conference" && (
                      <button
                        type="button"
                        onClick={startConferenceRoundtable}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          padding: "0.4rem 0.78rem",
                          borderRadius: "5px",
                          background: "linear-gradient(90deg, #A855F7, #06B6D4)",
                          color: "#FFFFFF",
                          fontSize: "0.6rem",
                          fontWeight: 900,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          boxShadow: "0 0 14px rgba(168, 85, 247, 0.4)",
                          cursor: "pointer",
                        }}
                      >
                        <Users size={11} />
                        <span>Open Roundtable</span>
                      </button>
                    )}
                    {currentRoom?.key === "presentation" && (
                      <button
                        type="button"
                        onClick={startRoomPresentation}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          padding: "0.4rem 0.78rem",
                          borderRadius: "5px",
                          background: "linear-gradient(90deg, #F59E0B, #EA580C)",
                          color: "#09090B",
                          fontSize: "0.6rem",
                          fontWeight: 900,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          boxShadow: "0 0 14px rgba(245, 158, 11, 0.35)",
                          cursor: "pointer",
                        }}
                      >
                        <Play size={11} />
                        <span>Start Presentation</span>
                      </button>
                    )}
                  </>
                )}
                {primaryTalkBot && (
                  <button
                    type="button"
                    onClick={() => openAgentChat(primaryTalkBot)}
                    style={{
                      padding: "0.4rem 0.78rem",
                      borderRadius: "5px",
                      background: `linear-gradient(90deg, ${primaryTalkBot.accent_color}, #06B6D4)`,
                      color: "#09090B",
                      fontSize: "0.62rem",
                      fontWeight: 900,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    {nearbyAgent ? `[E] Talk to ${primaryTalkBot.name.split(" ")[0]}` : `Talk to ${primaryTalkBot.name.split(" ")[0]}`}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void runAction(() =>
                      gameApi.executeTeamScript(
                        snapshot.project.id,
                        snapshot.project.idea_text || snapshot.project.name,
                        primaryTalkBot?.agent_key || "ceo"
                      )
                    )
                  }
                  style={{
                    padding: "0.4rem 0.68rem",
                    borderRadius: "5px",
                    border: "1px solid rgba(52, 211, 153, 0.5)",
                    background: "rgba(16, 185, 129, 0.14)",
                    color: "#6EE7B7",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  {busy ? "Running…" : "Run Team Script"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (primaryTalkBot) {
                      setStudioAgent(primaryTalkBot);
                      setMouseLookLocked(false);
                    }
                  }}
                  style={{
                    padding: "0.4rem 0.68rem",
                    borderRadius: "5px",
                    border: "1px solid rgba(192, 132, 252, 0.55)",
                    background: "rgba(139, 92, 246, 0.16)",
                    color: "#DDD6FE",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  Characters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHubOpen(true);
                    setMouseLookLocked(false);
                  }}
                  style={{
                    padding: "0.4rem 0.68rem",
                    borderRadius: "5px",
                    border: "1px solid rgba(34, 211, 238, 0.55)",
                    background: "rgba(34, 211, 238, 0.14)",
                    color: "#A5F3FC",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  Studio Hub
                </button>
                <button
                  type="button"
                  onClick={() => setMode("control")}
                  style={{
                    padding: "0.4rem 0.68rem",
                    borderRadius: "5px",
                    border: "1px solid rgba(255,255,255,0.2)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#E4E4E7",
                    fontSize: "0.6rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Controls →
                </button>
                {activeProp === "coffee" && (
                  <>
                    <button
                      type="button"
                      onClick={triggerSipAction}
                      style={{
                        padding: "0.4rem 0.68rem",
                        borderRadius: "5px",
                        border: "1px solid rgba(251, 191, 36, 0.75)",
                        background: "linear-gradient(90deg, rgba(217, 119, 6, 0.35), rgba(245, 158, 11, 0.25))",
                        color: "#FEF3C7",
                        fontSize: "0.6rem",
                        fontWeight: 900,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Sip Coffee
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerStoryProp("coffee", "Fresh Espresso Served · Enjoy!")}
                      style={{
                        padding: "0.4rem 0.68rem",
                        borderRadius: "5px",
                        border: "1px solid rgba(255, 255, 255, 0.22)",
                        background: "rgba(255, 255, 255, 0.06)",
                        color: "#E4E4E7",
                        fontSize: "0.6rem",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Brew Again
                    </button>
                  </>
                )}
                {activeProp === "notebook" && (
                  <button
                    type="button"
                    onClick={() => {
                      playNotebookSfx();
                      setActionSeq((n) => n + 1);
                      showTransientBadge("Jotted down a note!", 2400);
                    }}
                    style={{
                      padding: "0.4rem 0.68rem",
                      borderRadius: "5px",
                      border: "1px solid rgba(96, 165, 250, 0.7)",
                      background: "rgba(37, 99, 235, 0.24)",
                      color: "#DBEAFE",
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Take Note
                  </button>
                )}
                {activeProp === "celebrate" && (
                  <button
                    type="button"
                    onClick={() => {
                      playCelebrateSfx();
                      setActionSeq((n) => n + 1);
                      showTransientBadge("Cheers! Launch Spirit", 3000);
                    }}
                    style={{
                      padding: "0.4rem 0.68rem",
                      borderRadius: "5px",
                      border: "1px solid rgba(52, 211, 153, 0.7)",
                      background: "rgba(16, 185, 129, 0.24)",
                      color: "#D1FAE5",
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Cheer Again
                  </button>
                )}
                {(currentRoom || activeProp === "coffee" || activeProp === "notebook") && (
                  <button
                    type="button"
                    onClick={() => setTossRequestSeq((n) => n + 1)}
                    style={{
                      padding: "0.4rem 0.68rem",
                      borderRadius: "5px",
                      border:
                        activeProp === "coffee"
                          ? "1px solid rgba(251, 191, 36, 0.78)"
                          : "1px solid rgba(52, 211, 153, 0.65)",
                      background:
                        activeProp === "coffee"
                          ? "rgba(217, 119, 6, 0.28)"
                          : "rgba(16, 185, 129, 0.18)",
                      color: activeProp === "coffee" ? "#FEF3C7" : "#D1FAE5",
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    {activeProp === "coffee"
                      ? "[G] Put Cup"
                      : activeProp === "notebook"
                        ? "[G] Put Paper"
                        : "[G] Put in Bin"}
                  </button>
                )}
                {activeProp !== "none" && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCoffeeTimers();
                      window.clearTimeout(propBadgeTimerRef.current);
                      window.clearTimeout(propAutoClearRef.current);
                      setCoffeePhase("idle");
                      setCoffeeStatus("");
                      setActiveProp("none");
                      setPropBadge("");
                    }}
                    style={{
                      padding: "0.4rem 0.68rem",
                      borderRadius: "5px",
                      border: "1px solid rgba(251, 191, 36, 0.55)",
                      background: "rgba(245, 158, 11, 0.16)",
                      color: "#FDE68A",
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    {activeProp === "coffee"
                      ? "Set Down Cup"
                      : activeProp === "notebook"
                        ? "Close Notes"
                        : activeProp === "focus"
                          ? "End Focus"
                          : "Clear"}
                  </button>
                )}
              </div>

              {recommendedNext && recommendedAgent && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.45rem",
                    marginTop: "0.45rem",
                    paddingTop: "0.45rem",
                    borderTop: "1px solid rgba(52, 211, 153, 0.25)",
                  }}
                >
                  <div style={{ fontSize: "0.6rem", color: "#A7F3D0", lineHeight: 1.35, minWidth: 0 }}>
                    <strong style={{ color: "#6EE7B7" }}>
                      {recommendedNext.is_final
                        ? "Final Review:"
                        : `Next (${recommendedNext.next_step}/${recommendedNext.total_steps}):`}
                    </strong>{" "}
                    {recommendedNext.name} · {recommendedNext.room_label}
                  </div>
                  <button
                    type="button"
                    onClick={() => goToAndTalk(recommendedAgent, recommendedNext.room_key)}
                    style={{
                      padding: "0.22rem 0.55rem",
                      borderRadius: "999px",
                      background: "rgba(16, 185, 129, 0.22)",
                      border: "1px solid #34D399",
                      color: "#D1FAE5",
                      fontSize: "0.56rem",
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    Go →
                  </button>
                </div>
              )}

              {roomAgents.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", paddingTop: "0.45rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                  <span style={{ fontSize: "0.54rem", fontWeight: 700, color: "#71717A", textTransform: "uppercase", alignSelf: "center", marginRight: "2px" }}>
                    In room:
                  </span>
                  {roomAgents.map((ag) => (
                    <button
                      key={ag.agent_key}
                      type="button"
                      onClick={() => openAgentChat(ag)}
                      style={{
                        padding: "0.18rem 0.5rem",
                        borderRadius: "999px",
                        border: `1px solid ${ag.accent_color}88`,
                        background: selectedAgent?.agent_key === ag.agent_key ? `${ag.accent_color}33` : "rgba(255,255,255,0.04)",
                        color: "#F4F4F5",
                        fontSize: "0.58rem",
                        fontWeight: 700,
                      }}
                    >
                      {ag.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Human-to-Human AI Employee Chat Drawer */}
            {selectedAgent && (
              <AgentChatDrawer
                projectId={snapshot.project.id}
                projectName={snapshot.project.name}
                projectStage={snapshot.project.current_stage}
                agent={selectedAgent}
                allAgents={snapshot.agents}
                artifacts={snapshot.artifacts}
                teamTopology={snapshot.team_topology}
                onSwitchAgent={(ag) => setSelectedAgent(ag)}
                onGoToNextAgent={(ag, roomKey) => goToAndTalk(ag, roomKey)}
                onActionExecuted={() => void refreshProjectNow()}
                onStoryMoment={(prop, badge) => triggerStoryProp(prop, badge)}
                onOpenCharacterStudio={(ag) => {
                  setStudioAgent(ag);
                  setMouseLookLocked(false);
                }}
                onClose={() => setSelectedAgent(null)}
                onOpenControl={() => {
                  setSelectedAgent(null);
                  setMode("control");
                }}
              />
            )}

            {/* 3D Character Selection & Customization Studio */}
            {studioAgent && (
              <CharacterStudioModal
                projectId={snapshot.project.id}
                agents={snapshot.agents}
                initialAgent={studioAgent}
                onClose={() => setStudioAgent(null)}
                onTalk={(ag) => openAgentChat(ag)}
                onSnapshotUpdated={(fresh) => {
                  setSnapshot(fresh);
                  setSelectedAgent((prev) =>
                    prev ? fresh.agents.find((a) => a.agent_key === prev.agent_key) || null : null
                  );
                }}
              />
            )}

            {/* Studio Hub Modal: Standup · Live Sandbox Preview · Telemetry & Memory · GitHub Export */}
            {hubOpen && (
              <StudioExtrasModal
                projectId={snapshot.project.id}
                projectName={snapshot.project.name}
                onStandupDone={() => void refreshProjectNow()}
                onClose={() => setHubOpen(false)}
              />
            )}

            {/* Seated Confirmation Prompt inside the Conference Hall */}
            {askStartConference && seatedSeat?.roomKey === "conference" && !conferenceOpen && !conferenceGathering && (
              <div
                role="dialog"
                aria-label="Convene Leadership Roundtable Confirmation"
                className="nsg-prompt-pop"
                style={{
                  position: "absolute",
                  bottom: "80px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  maxWidth: "470px",
                  width: "calc(100% - 2rem)",
                  background: "rgba(10, 12, 22, 0.94)",
                  border: "1.5px solid #C084FC",
                  borderRadius: "12px",
                  padding: "0.95rem 1.2rem",
                  boxShadow: "0 18px 50px rgba(0,0,0,0.65)",
                  backdropFilter: "blur(14px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap",
                  zIndex: 35,
                }}
              >
                <div style={{ minWidth: "180px", flex: 1 }}>
                  <div style={{ fontSize: "0.58rem", fontWeight: 900, letterSpacing: "0.16em", textTransform: "uppercase", color: "#D8B4FE" }}>
                    Conference Hall · {seatedSeat.label}
                  </div>
                  <div style={{ fontSize: "0.92rem", fontWeight: 800, color: "#FFFFFF", marginTop: "2px" }}>
                    Convene leadership roundtable?
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#CBD5E1", marginTop: "2px" }}>
                    Bring 5 core leads around the table to debate, answer discovery &amp; lock decisions.
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.45rem", flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={startConferenceRoundtable}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.5rem 0.9rem",
                      borderRadius: "7px",
                      background: "linear-gradient(90deg, #A855F7, #06B6D4)",
                      color: "#FFFFFF",
                      fontSize: "0.68rem",
                      fontWeight: 900,
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    <Users size={12} />
                    <span>Yes, Gather Team</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAskStartConference(false)}
                    style={{
                      padding: "0.5rem 0.72rem",
                      borderRadius: "7px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#E4E4E7",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Just Sit
                  </button>
                </div>
              </div>
            )}

            {/* Leadership Gathering Overlay */}
            {conferenceGathering && (
              <div
                style={{
                  position: "absolute",
                  bottom: "82px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  padding: "0.62rem 1.15rem",
                  borderRadius: "999px",
                  background: "rgba(10, 12, 22, 0.92)",
                  border: "1.5px solid rgba(192, 132, 252, 0.65)",
                  boxShadow: "0 14px 40px rgba(0,0,0,0.6)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  zIndex: 48,
                }}
              >
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#E9D5FF", letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  Core leads pulling up chairs…
                </span>
                <button
                  type="button"
                  onClick={openRoundtableNow}
                  style={{
                    padding: "0.28rem 0.65rem",
                    borderRadius: "999px",
                    background: "rgba(168, 85, 247, 0.25)",
                    border: "1px solid #C084FC",
                    color: "#FFFFFF",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    cursor: "pointer",
                  }}
                >
                  Skip →
                </button>
              </div>
            )}

            {/* Interactive Face-to-Face Conference Hall Roundtable Modal */}
            {conferenceOpen && (
              <ConferenceRoundtableModal
                projectId={snapshot.project.id}
                projectName={snapshot.project.name}
                seatLabel={seatedSeat?.roomKey === "conference" ? seatedSeat.label : "Conference Seat 2"}
                agents={snapshot.agents}
                openDiscoveryMeeting={
                  snapshot.meetings.find((m) => m.meeting_type === "FIRST_MEETING" && m.status === "OPEN") || null
                }
                onSpeakerChange={setConferenceSpeakerKey}
                onDecisionHandoff={(ownerKey) => {
                  spawnDecisionHandoff(ownerKey);
                  void refreshProjectNow();
                }}
                onDiscoverySubmitted={() => void refreshProjectNow()}
                onClose={() => {
                  window.clearTimeout(confTimerRef.current);
                  setConferenceGathering(false);
                  setConferenceOpen(false);
                  setAskStartConference(false);
                  setSeatedSeat(null);
                  void refreshProjectNow();
                }}
              />
            )}

            {/* Seated Confirmation Prompt inside the Product Presentation Room */}
            {askStartPresentation && seatedSeat?.roomKey === "presentation" && !presentationOpen && !presentationZooming && (
              <div
                role="dialog"
                aria-label="Start Presentation Confirmation"
                className="nsg-prompt-pop"
                style={{
                  position: "absolute",
                  bottom: "80px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  maxWidth: "460px",
                  width: "calc(100% - 2rem)",
                  background: "rgba(10, 12, 22, 0.94)",
                  border: "1.5px solid #F59E0B",
                  borderRadius: "12px",
                  padding: "0.95rem 1.2rem",
                  boxShadow: "0 18px 50px rgba(0,0,0,0.65)",
                  backdropFilter: "blur(14px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap",
                  zIndex: 35,
                }}
              >
                <div style={{ minWidth: "180px", flex: 1 }}>
                  <div
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 900,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: "#FBBF24",
                    }}
                  >
                    Presentation Room · {seatedSeat.label}
                  </div>
                  <div style={{ fontSize: "0.92rem", fontWeight: 800, color: "#FFFFFF", marginTop: "2px" }}>
                    Start the presentation?
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#CBD5E1", marginTop: "2px" }}>
                    Zoom into the big screen and watch with live voices &amp; Q&amp;A.
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.45rem", flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={startRoomPresentation}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.5rem 0.9rem",
                      borderRadius: "7px",
                      background: "linear-gradient(90deg, #F59E0B, #EA580C)",
                      color: "#09090B",
                      fontSize: "0.68rem",
                      fontWeight: 900,
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      boxShadow: "0 0 18px rgba(245, 158, 11, 0.45)",
                      cursor: "pointer",
                    }}
                  >
                    <Play size={12} />
                    <span>Yes, Start</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAskStartPresentation(false)}
                    style={{
                      padding: "0.5rem 0.72rem",
                      borderRadius: "7px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#E4E4E7",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Not Now
                  </button>
                </div>
              </div>
            )}

            {/* Cinematic Movie Letterbox Zoom-In Transition Overlay */}
            {presentationZooming && (
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  zIndex: 50,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div className="nsg-zoom-bar-top" style={{ height: "64px", background: "#000000" }} />
                <div
                  style={{
                    alignSelf: "center",
                    padding: "0.55rem 1.3rem",
                    borderRadius: "999px",
                    background: "rgba(0, 0, 0, 0.72)",
                    border: "1px solid rgba(245, 158, 11, 0.45)",
                    color: "#FDE68A",
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                  }}
                >
                  Starting Presentation…
                </div>
                <div className="nsg-zoom-bar-bottom" style={{ height: "64px", background: "#000000" }} />
              </div>
            )}

            {/* Live Choreographed Coffee Service Overlay Pill */}
            {coffeeStatus && (
              <div
                style={{
                  position: "absolute",
                  bottom: "82px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  padding: "0.52rem 1.15rem",
                  borderRadius: "999px",
                  background: "rgba(24, 18, 12, 0.94)",
                  border: "1.5px solid rgba(251, 191, 36, 0.72)",
                  boxShadow: "0 12px 32px rgba(0,0,0,0.58), 0 0 18px rgba(245, 158, 11, 0.3)",
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  color: "#FDE68A",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  zIndex: 42,
                }}
              >
                {coffeeStatus}
              </div>
            )}

            {/* Team Gathering Overlay while all 13 bots stream in and take their cinema seats */}
            {presentationGathering && (
              <div
                style={{
                  position: "absolute",
                  bottom: "82px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  padding: "0.62rem 1.15rem",
                  borderRadius: "999px",
                  background: "rgba(10, 12, 22, 0.92)",
                  border: "1.5px solid rgba(245, 158, 11, 0.65)",
                  boxShadow: "0 14px 40px rgba(0,0,0,0.6)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  zIndex: 48,
                }}
              >
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#FDE68A", letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  Team taking their seats… (13 specialists)
                </span>
                <button
                  type="button"
                  onClick={beginMovieZoom}
                  style={{
                    padding: "0.28rem 0.65rem",
                    borderRadius: "999px",
                    background: "rgba(245, 158, 11, 0.22)",
                    border: "1px solid #F59E0B",
                    color: "#FFFFFF",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                  }}
                >
                  Skip →
                </button>
              </div>
            )}

            {/* Big-Screen Presentation Cinema Theater with Raised-Hand Q&A */}
            {presentationOpen && (
              <ConferenceCinemaModal
                projectId={snapshot.project.id}
                projectName={snapshot.project.name}
                roomKey="presentation"
                seatLabel={seatedSeat?.roomKey === "presentation" ? seatedSeat.label : "Front Row Left"}
                agents={snapshot.agents}
                onHandRaisedChange={setHandRaised}
                onSpeakerChange={setPresentationSpeakerKey}
                onClose={() => {
                  window.clearTimeout(zoomTimerRef.current);
                  setPresentationGathering(false);
                  setPresentationZooming(false);
                  setPresentationOpen(false);
                  setAskStartPresentation(false);
                  setHandRaised(false);
                  setSeatedSeat(null);
                  void refreshProjectNow();
                }}
              />
            )}

            {/* Inline Evidence-First HITL Approval Gate inside Play Mode */}
            <ApprovalGateCard
              snapshot={snapshot}
              busy={busy}
              onApproveResearch={(notes) =>
                runAction(() => gameApi.approveResearch(snapshot.project.id, true, notes))
              }
              onApprovePlan={(notes) =>
                runAction(() => gameApi.approvePlan(snapshot.project.id, true, notes))
              }
              onDevelop={() => runAction(() => gameApi.develop(snapshot.project.id))}
              onDeliver={(notes) =>
                runAction(() => gameApi.deliver(snapshot.project.id, true, notes))
              }
              onOpenControl={() => setMode("control")}
            />

            {/* Touch Controls (visible only on mobile/tablet/coarse-pointer devices) */}
            {view3D && !selectedAgent && !studioAgent && !presentationGathering && !presentationOpen && !presentationZooming && !conferenceGathering && !conferenceOpen && (
              <MobileTouchControls
                virtualKeysRef={virtualKeysRef}
                nearbyAgent={nearbyAgent}
                onTalk={(ag) => openAgentChat(ag)}
              />
            )}

            {/* Bottom 10-Room Read-Only Progress Bar */}
            <OfficeFlowDock
              stages={snapshot.stages}
              activeStageRoom={activeStageRoom}
              currentRoomKey={currentRoom?.key || null}
            />
          </>
        ) : (
          <ControlCenter
            snapshot={snapshot}
            busy={busy}
            onSubmitIdea={(idea, url, plats) =>
              runAction(() => gameApi.submitIdea(snapshot.project.id, idea, url, plats))
            }
            onApproveResearch={(notes) =>
              runAction(() => gameApi.approveResearch(snapshot.project.id, true, notes))
            }
            onAnswerMeeting={(meetingId, ans) => {
              const mId = meetingId;
              return runAction(() => gameApi.submitMeetingAnswers(snapshot.project.id, mId, ans));
            }}
            onApprovePlan={(notes) =>
              runAction(() => gameApi.approvePlan(snapshot.project.id, true, notes))
            }
            onUpdateTheme={(theme, change) =>
              runAction(() => gameApi.updatePrototype(snapshot.project.id, theme, change))
            }
            onDevelop={() => runAction(() => gameApi.develop(snapshot.project.id))}
            onFeedback={(type, msg) =>
              runAction(() => gameApi.submitFeedback(snapshot.project.id, type, msg))
            }
            onDeliver={(notes) =>
              runAction(() => gameApi.deliver(snapshot.project.id, true, notes))
            }
            onLifecycle={(action) =>
              runAction(() => gameApi.lifecycle(snapshot.project.id, action))
            }
            onUpload={(file) => runAction(() => gameApi.uploadFile(snapshot.project.id, file))}
            onJumpToRoom={handleJumpRoom}
            onAssembleTeam={(hint) =>
              runAction(() => gameApi.assembleTeam(snapshot.project.id, hint, "ceo"))
            }
            onExecuteTeamScript={(hint) =>
              runAction(() => gameApi.executeTeamScript(snapshot.project.id, hint, "ceo"))
            }
            onTalkToAgent={(agentKey) => {
              const ag = snapshot.agents.find((a) => a.agent_key === agentKey);
              if (ag) {
                openAgentChat(ag);
                setMode("play");
              }
            }}
          />
        )}
      </div>

      <style>{`
        @media (max-width: 700px) {
          .nsg-hide-sm { display: none !important; }
        }
        @media (max-width: 900px), (hover: none) and (pointer: coarse) {
          .nsg-touch-controls { display: grid !important; }
        }
        @keyframes nsgPromptPop {
          from { opacity: 0; transform: translate(-50%, 16px) scale(0.95); }
          to { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }
        @keyframes nsgBarTop {
          from { transform: translateY(-100%); }
          to { transform: translateY(0); }
        }
        @keyframes nsgBarBottom {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes nsgMovieOpen {
          from { opacity: 0; transform: scale(0.84); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes nsgCinemaFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .nsg-prompt-pop { animation: nsgPromptPop 0.28s cubic-bezier(0.16, 1, 0.3, 1); }
        .nsg-zoom-bar-top { animation: nsgBarTop 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .nsg-zoom-bar-bottom { animation: nsgBarBottom 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .nsg-cinema-backdrop { animation: nsgCinemaFade 0.38s ease-out forwards; }
        .nsg-movie-screen { animation: nsgMovieOpen 0.52s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
}
