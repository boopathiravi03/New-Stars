import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { AgentState } from "../types";

interface GlbCharacterProps {
  url: string;
  state: AgentState;
  walking: boolean;
  heightScale?: number;
  fallback: ReactNode;
}

class GlbErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidUpdate(prevProps: { fallback: ReactNode; children: ReactNode }) {
    if (prevProps.children !== this.props.children && this.state.err) {
      this.setState({ err: false });
    }
  }
  render() {
    return this.state.err ? this.props.fallback : this.props.children;
  }
}

function GlbInner({
  url,
  state,
  walking,
  heightScale = 1,
}: {
  url: string;
  state: AgentState;
  walking: boolean;
  heightScale?: number;
}) {
  const gltf = useGLTF(url);
  const { cloned, mixer, actions } = useMemo(() => {
    const obj = cloneSkinned(gltf.scene);
    const mx = new THREE.AnimationMixer(obj);
    const map: Record<string, THREE.AnimationAction> = {};
    for (const clip of gltf.animations || []) {
      map[clip.name.toLowerCase()] = mx.clipAction(clip);
    }
    return { cloned: obj, mixer: mx, actions: map };
  }, [gltf]);

  useEffect(() => {
    const names = Object.keys(actions);
    if (names.length === 0) return;
    const find = (terms: string[]) => names.find((n) => terms.some((t) => n.includes(t)));
    const targetName = walking
      ? find(["walk", "run", "move"]) || names[0]
      : state === "WORKING" || state === "TESTING"
        ? find(["type", "sit", "work", "idle"]) || names[0]
        : state === "COLLABORATING" || state === "IN_MEETING"
          ? find(["talk", "wave", "gesture", "idle"]) || names[0]
          : find(["idle", "stand", "breath"]) || names[0];

    const target = actions[targetName];
    if (!target) return;
    Object.values(actions).forEach((a) => {
      if (a !== target) a.fadeOut(0.26);
    });
    target.reset().fadeIn(0.26).play();
  }, [actions, walking, state]);

  useEffect(() => {
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer]);

  useFrame((_, delta) => {
    mixer.update(Math.min(delta, 0.05));
  });

  return <primitive object={cloned} scale={heightScale} />;
}

/**
 * Drop-in GLB/GLTF character loader supporting SkeletonUtils cloning &
 * cross-faded AnimationMixer blending with graceful fallback to procedural avatars.
 */
export default function GlbCharacterModel({
  url,
  state,
  walking,
  heightScale = 1,
  fallback,
}: GlbCharacterProps) {
  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GlbInner url={url} state={state} walking={walking} heightScale={heightScale} />
      </Suspense>
    </GlbErrorBoundary>
  );
}
