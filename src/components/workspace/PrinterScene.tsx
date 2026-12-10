"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import {
  MeshStandardMaterial,
  PMREMGenerator,
  type Scene,
  type Texture,
  SRGBColorSpace,
  TextureLoader,
  type Object3D,
} from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const PRINT_SECONDS = 7;
const HOVER_SECONDS = 0.9;
const HEAD_REST_X = 0.65;
const PANEL_HEIGHT = 1.22;
const GANTRY_BASE_Y = 0.916;
const BED_REST_Z = 0.15;
const MAX_STEP = 0.05;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function setupLoader(loader: GLTFLoader) {
  const draco = new DRACOLoader();
  draco.setDecoderPath("/draco/");
  loader.setDRACOLoader(draco);
}

interface Parts {
  panel: Object3D;
  gantry: Object3D;
  head: Object3D;
  bed: Object3D;
}

function applyPrint(parts: Parts, nozzle: MeshStandardMaterial | null, p: number) {
  const e = Math.max(0.001, easeOut(p));
  const turn = Math.PI * 2;
  parts.panel.scale.y = e;
  parts.gantry.position.y = GANTRY_BASE_Y + PANEL_HEIGHT * e;
  parts.head.position.x = HEAD_REST_X - 1.3 * (0.5 - 0.5 * Math.cos(turn * 10 * p));
  parts.bed.position.z = BED_REST_Z + 0.1 * Math.sin(turn * 6 * p);
  if (nozzle) nozzle.emissiveIntensity = 1 + 1.6 * Math.sin(Math.PI * p);
}

function applyHover(parts: Parts, t: number) {
  parts.head.position.x = t >= 1 ? HEAD_REST_X : HEAD_REST_X - 0.9 * Math.sin(Math.PI * t);
}

function setEnvironment(scene: Scene, env: Texture | null) {
  scene.environment = env;
  scene.environmentIntensity = 0.3;
}

function prepareScreen(mat: MeshStandardMaterial, tex: Texture) {
  tex.colorSpace = SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  mat.map = tex;
  mat.color.set(0xffffff);
  mat.needsUpdate = true;
}

function Studio() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    setEnvironment(scene, env);
    pmrem.dispose();
    invalidate();
    return () => {
      setEnvironment(scene, null);
      env.dispose();
    };
  }, [gl, scene, invalidate]);
  return (
    <>
      <hemisphereLight args={["#aebbd6", "#12151b", 0.4]} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#c9d4ee" />
      <directionalLight position={[-5, 3, -4]} intensity={0.55} color="#6f8fe0" />
      <directionalLight position={[-3, 2, 6]} intensity={0.25} color="#b8c4de" />
    </>
  );
}

interface ModelProps {
  paused: boolean;
  hoverTick: number;
  visible: boolean;
  onReady: () => void;
}

function Model({ paused, hoverTick, visible, onReady }: ModelProps) {
  const gltf = useLoader(GLTFLoader, "/models/printer.glb", setupLoader);
  const screen = useLoader(TextureLoader, "/sites/solace-desk-print.webp");
  const { invalidate } = useThree();

  const parts = useMemo<Parts>(() => {
    const find = (n: string) => gltf.scene.getObjectByName(n) as Object3D;
    return { panel: find("PrintPanel"), gantry: find("Gantry"), head: find("PrintHead"), bed: find("Bed") };
  }, [gltf]);

  const nozzle = useMemo(() => {
    let m: MeshStandardMaterial | null = null;
    gltf.scene.traverse((o) => {
      const mat = (o as { material?: MeshStandardMaterial }).material;
      if (mat?.name === "NozzleAmber") m = mat;
      if (mat?.name === "ScreenMaterial") {
        prepareScreen(mat, screen);
      }
    });
    return m as MeshStandardMaterial | null;
  }, [gltf, screen]);

  const state = useRef({ print: 0, hover: -1, done: false });

  const apply = (p: number) => applyPrint(parts, nozzle, p);

  useEffect(() => {
    if (paused || !visible) {
      state.current.print = 1;
      state.current.done = true;
      apply(1);
    } else {
      apply(0);
    }
    onReady();
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (paused) {
      state.current.print = 1;
      state.current.done = true;
      state.current.hover = -1;
      apply(1);
    }
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  useEffect(() => {
    if (hoverTick > 0 && !paused && state.current.done && state.current.hover < 0) {
      state.current.hover = 0;
      invalidate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoverTick]);

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, MAX_STEP);
    if (!s.done) {
      s.print = Math.min(1, s.print + dt / (PRINT_SECONDS));
      apply(s.print);
      if (s.print >= 1) {
        s.done = true;
      }
      invalidate();
    } else if (s.hover >= 0) {
      s.hover = Math.min(1, s.hover + dt / HOVER_SECONDS);
      applyHover(parts, s.hover);
      if (s.hover >= 1) s.hover = -1;
      else invalidate();
    }
  });

  return <primitive object={gltf.scene} rotation={[0, -0.55, 0]} position={[0, -1.35, 0]} />;
}

export default function PrinterScene(props: ModelProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      camera={{ fov: 30, position: [3.6, 2.7, 8.3], near: 0.1, far: 50 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      style={{ background: "transparent", pointerEvents: "none" }}
    >
      <Studio />
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </Canvas>
  );
}
