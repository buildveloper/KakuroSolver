"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { ACHIEVEMENTS } from "@/lib/gamification/catalog";
import type {
  DistrictId,
  WorldAchievementCode,
  WorldBuildingId,
  WorldSnapshot,
} from "@/lib/gamification/types";
import type { WorldController } from "./world-controller";

interface WorldCanvasProps {
  snapshot: WorldSnapshot;
  mode: "full" | "celebration";
  focusBuildingId?: WorldBuildingId | null;
  selectedBuildingId?: WorldBuildingId | null;
  onSelectBuilding?: (id: WorldBuildingId) => void;
  controllerRef: { current: WorldController | null };
  canvasLabel: string;
  onReady: () => void;
  onUnavailable: () => void;
  className?: string;
}

type BuildingStyle = {
  body: number;
  roof: number;
  accent: number;
  light: number;
};

const PAPER = 0xf0ede4;
const ISLAND_TOP = 0.76;
const PAD_TOP = 0.8;

const BUILDING_POSITIONS: Record<WorldBuildingId, readonly [number, number]> = {
  streetlights: [-1.6, 4.85],
  "harbor-pier": [-3.2, 4.55],
  "solar-cottage": [-4.3, 2.35],
  "market-hall": [-2.65, 3.15],
  "wind-turbine": [-5.1, 0.35],
  "water-tower": [-3.55, -0.2],
  workshop: [-2.2, 0.65],
  library: [-0.45, 1.75],
  observatory: [0.2, -0.05],
  "energy-vault": [0.95, 2.4],
  "great-bridge": [1.75, -0.7],
  "geothermal-plant": [3.35, 1.95],
  "research-lab": [4.65, 0.15],
  "signal-tower": [2.65, -1.25],
  "festival-hall": [4.0, -2.25],
  "glass-conservatory": [-1.85, -2.8],
  "sky-beacon": [0.05, -3.7],
  "aurora-citadel": [2.0, -3.65],
};

const BUILDING_STYLES: Record<WorldBuildingId, BuildingStyle> = {
  streetlights: { body: 0x59645f, roof: 0xa8462a, accent: 0xd6a346, light: 0xffd27a },
  "harbor-pier": { body: 0xb18a5c, roof: 0xc96f4a, accent: 0x876846, light: 0xffd27a },
  "solar-cottage": { body: 0xf2e7d2, roof: 0xb95536, accent: 0x3f7d73, light: 0xffd27a },
  "market-hall": { body: 0xf0d8b8, roof: 0xc86745, accent: 0x3d8675, light: 0xffce73 },
  "wind-turbine": { body: 0xece6da, roof: 0xd9a441, accent: 0xf5f0e6, light: 0x8fd3bd },
  "water-tower": { body: 0xc9a36c, roof: 0x6e9b92, accent: 0x9a7a52, light: 0xffd27a },
  workshop: { body: 0xd8b892, roof: 0x99513a, accent: 0x59645e, light: 0xffd27a },
  library: { body: 0xf1e4cb, roof: 0x527c73, accent: 0xb85b3d, light: 0xffd67f },
  observatory: { body: 0xe8dfd0, roof: 0x5d6c93, accent: 0xc98a3f, light: 0xffd27a },
  "energy-vault": { body: 0x53736d, roof: 0x3f5c58, accent: 0xd6a74a, light: 0xffd06a },
  "great-bridge": { body: 0xd1b084, roof: 0x9e6a45, accent: 0xd0a44a, light: 0xffd27a },
  "geothermal-plant": { body: 0xc9c2b3, roof: 0x8b6a52, accent: 0xc56a45, light: 0xffbe6b },
  "research-lab": { body: 0xe7ebea, roof: 0x4e7f78, accent: 0xd78c4d, light: 0x8fd3bd },
  "signal-tower": { body: 0x7e7a70, roof: 0xb65b3f, accent: 0xe0b24f, light: 0xffcf70 },
  "festival-hall": { body: 0xf0ddbe, roof: 0xbb5940, accent: 0x3d8074, light: 0xffce70 },
  "glass-conservatory": { body: 0xf3ead8, roof: 0x86b7a3, accent: 0xf3ead8, light: 0xffe19a },
  "sky-beacon": { body: 0xd7c9ae, roof: 0x7a6b9c, accent: 0xe3b658, light: 0xffe18a },
  "aurora-citadel": { body: 0xece2cf, roof: 0x5d6b9a, accent: 0xd6a64c, light: 0xffdf85 },
};

const DISTRICT_PADS: { district: DistrictId; x: number; z: number; radius: number; color: number }[] = [
  { district: "landing", x: -2.1, z: 3.85, radius: 2.0, color: 0x97ae7e },
  { district: "solar-row", x: -3.45, z: 1.25, radius: 2.25, color: 0x9db383 },
  { district: "civic-hill", x: 0.55, z: 1.0, radius: 2.1, color: 0xa3b788 },
  { district: "powerworks", x: 3.85, z: 0.15, radius: 2.2, color: 0x94ac7b },
  { district: "summit", x: 0.2, z: -3.4, radius: 2.25, color: 0xa9bd8e },
];

const BADGE_TERRACE = { x: 1.9, z: 4.35 };

const UNPOWERED = {
  body: 0xc9c3b7,
  roof: 0xafa99d,
  accent: 0xb9b3a8,
  light: 0xc6c1b7,
};

interface MaterialPair {
  mat: THREE.MeshStandardMaterial;
  from: THREE.Color;
  to: THREE.Color;
  emissiveColor?: THREE.Color;
  emissiveTo: number;
}

interface BuildingMaterials {
  body: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  light: THREE.MeshStandardMaterial;
  pairs: MaterialPair[];
}

interface BuildingVisual {
  id: WorldBuildingId;
  group: THREE.Group;
  materials: BuildingMaterials;
  power: number;
  target: number;
  rotor?: THREE.Object3D;
  beacon?: THREE.Object3D;
  bobber?: THREE.Object3D;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
}

interface Burst {
  group: THREE.Group;
  particles: BurstParticle[];
  start: number;
  life: number;
}

interface Environment {
  water?: THREE.Object3D;
  clouds: { obj: THREE.Object3D; baseX: number; phase: number }[];
  badgeCrystals: Map<WorldAchievementCode, { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }>;
  burst: Burst;
}

interface EngineOptions {
  container: HTMLDivElement;
  initialSnapshot: WorldSnapshot;
  mode: "full" | "celebration";
  focusBuildingId: WorldBuildingId | null;
  selectedBuildingId: WorldBuildingId | null;
  reducedMotion: boolean;
  controllerRef: { current: WorldController | null };
  onSelect: (id: WorldBuildingId) => void;
  onReady: () => void;
  onUnavailable: () => void;
}

interface Engine {
  update: (
    snapshot: WorldSnapshot,
    selectedBuildingId: WorldBuildingId | null,
    animate: boolean,
  ) => void;
  dispose: () => void;
}

function mulberry32(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addMesh(
  group: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  group.add(mesh);
  return mesh;
}

function addBox(
  group: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  return addMesh(group, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
}

function addCylinder(
  group: THREE.Object3D,
  rTop: number,
  rBottom: number,
  h: number,
  segments: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  return addMesh(
    group,
    new THREE.CylinderGeometry(rTop, rBottom, h, segments),
    mat,
    x,
    y,
    z,
    rx,
    ry,
    rz,
  );
}

function addCone(
  group: THREE.Object3D,
  radius: number,
  h: number,
  segments: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  return addMesh(group, new THREE.ConeGeometry(radius, h, segments), mat, x, y, z, rx, ry, rz);
}

function addPyramid(
  group: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  yBase: number,
  z: number,
) {
  const mesh = addMesh(
    group,
    new THREE.ConeGeometry(1, h, 4),
    mat,
    x,
    yBase + h / 2,
    z,
    0,
    Math.PI / 4,
    0,
  );
  mesh.scale.set(w * 0.707, 1, d * 0.707);
  return mesh;
}

function addOcta(
  group: THREE.Object3D,
  radius: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  scaleY = 1,
) {
  const mesh = addMesh(group, new THREE.OctahedronGeometry(radius, 0), mat, x, y, z);
  mesh.scale.y = scaleY;
  return mesh;
}

function addTorus(
  group: THREE.Object3D,
  radius: number,
  tube: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
  tubularSegments = 12,
) {
  return addMesh(
    group,
    new THREE.TorusGeometry(radius, tube, 4, tubularSegments),
    mat,
    x,
    y,
    z,
    rx,
    ry,
    rz,
  );
}

function createBuildingMaterials(style: BuildingStyle): BuildingMaterials {
  const pairs: MaterialPair[] = [];

  const create = (
    fromColor: number,
    toColor: number,
    isLight: boolean,
  ): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial({
      color: fromColor,
      roughness: isLight ? 0.5 : 0.96,
      metalness: 0,
      flatShading: true,
    });
    if (isLight) {
      mat.emissive = new THREE.Color(toColor);
      mat.emissiveIntensity = 0;
    }
    pairs.push({
      mat,
      from: new THREE.Color(fromColor),
      to: new THREE.Color(toColor),
      emissiveColor: isLight ? new THREE.Color(toColor) : undefined,
      emissiveTo: isLight ? 1.45 : 0,
    });
    return mat;
  };

  return {
    body: create(UNPOWERED.body, style.body, false),
    roof: create(UNPOWERED.roof, style.roof, false),
    accent: create(UNPOWERED.accent, style.accent, false),
    light: create(UNPOWERED.light, style.light, true),
    pairs,
  };
}

function applyPower(visual: BuildingVisual, value: number) {
  const p = Math.max(0, Math.min(1, value));
  const eased = p * p * (3 - 2 * p);
  for (const pair of visual.materials.pairs) {
    pair.mat.color.copy(pair.from).lerp(pair.to, eased);
    if (pair.emissiveColor) {
      pair.mat.emissiveIntensity = eased * pair.emissiveTo;
    }
  }
}

function buildBuildingModel(
  group: THREE.Group,
  id: WorldBuildingId,
  m: BuildingMaterials,
): { rotor?: THREE.Object3D; beacon?: THREE.Object3D } {
  const extras: { rotor?: THREE.Object3D; beacon?: THREE.Object3D } = {};

  switch (id) {
    case "streetlights": {
      for (const [x, z, h] of [
        [-0.42, 0.1, 0.82],
        [0.02, -0.18, 0.94],
        [0.42, 0.14, 0.78],
      ] as const) {
        addCylinder(group, 0.032, 0.046, h, 5, m.body, x, h / 2, z);
        addCone(group, 0.11, 0.09, 5, m.roof, x, h + 0.09, z);
        addOcta(group, 0.095, m.light, x, h + 0.005, z);
      }
      break;
    }
    case "harbor-pier": {
      for (let i = 0; i < 5; i += 1) {
        addBox(group, 0.92, 0.06, 0.25, m.body, 0, 0.12, 0.1 + i * 0.3);
      }
      for (const x of [-0.42, 0.42]) {
        for (const z of [0.15, 1.35]) {
          addCylinder(group, 0.045, 0.055, 0.52, 5, m.accent, x, 0.22, z);
          addOcta(group, 0.065, m.light, x, 0.52, z);
        }
      }
      addBox(group, 0.5, 0.15, 0.8, m.roof, 0.92, 0.06, 0.82);
      addBox(group, 0.34, 0.1, 0.55, m.accent, 0.92, 0.17, 0.82);
      addCylinder(group, 0.018, 0.022, 0.85, 5, m.accent, 0.92, 0.58, 0.65);
      const sail = addCone(group, 0.26, 0.55, 3, m.light, 0.78, 0.64, 0.66, 0, 0, -0.16);
      sail.scale.z = 0.35;
      break;
    }
    case "solar-cottage": {
      addBox(group, 0.86, 0.6, 0.76, m.body, 0, 0.3, 0);
      addPyramid(group, 1.08, 0.42, 0.98, m.roof, 0, 0.6, 0);
      addBox(group, 0.14, 0.32, 0.14, m.accent, 0.24, 0.78, -0.14);
      addBox(group, 0.46, 0.05, 0.33, m.accent, -0.12, 0.77, 0.13, -0.5, 0, 0);
      addBox(group, 0.16, 0.2, 0.03, m.light, -0.22, 0.34, 0.385);
      addBox(group, 0.16, 0.2, 0.03, m.light, 0.22, 0.34, 0.385);
      addBox(group, 0.17, 0.3, 0.03, m.accent, 0, 0.18, 0.39);
      break;
    }
    case "market-hall": {
      addBox(group, 1.32, 0.5, 0.76, m.body, 0, 0.25, 0);
      addPyramid(group, 1.58, 0.34, 0.98, m.roof, 0, 0.5, 0);
      for (let i = 0; i < 4; i += 1) {
        addBox(
          group,
          0.26,
          0.07,
          0.26,
          i % 2 === 0 ? m.accent : m.light,
          -0.45 + i * 0.3,
          0.66,
          0.34,
          -0.28,
        );
      }
      addBox(group, 0.2, 0.2, 0.2, m.accent, -0.52, 0.13, 0.56);
      addBox(group, 0.17, 0.17, 0.17, m.body, -0.3, 0.11, 0.6);
      addBox(group, 0.3, 0.18, 0.03, m.light, 0.28, 0.3, 0.386);
      break;
    }
    case "wind-turbine": {
      addBox(group, 0.38, 0.12, 0.38, m.roof, 0, 0.06, 0);
      addCylinder(group, 0.065, 0.13, 1.55, 6, m.body, 0, 0.83, 0);
      addBox(group, 0.17, 0.14, 0.26, m.roof, 0, 1.62, 0.04);
      const rotor = new THREE.Group();
      rotor.position.set(0, 1.62, 0.2);
      group.add(rotor);
      addMesh(rotor, new THREE.SphereGeometry(0.085, 6, 4), m.roof, 0, 0, 0);
      for (let i = 0; i < 3; i += 1) {
        const blade = new THREE.Group();
        blade.rotation.z = (i * Math.PI * 2) / 3;
        addBox(blade, 0.075, 0.66, 0.035, m.accent, 0, 0.35, 0);
        rotor.add(blade);
      }
      extras.rotor = rotor;
      break;
    }
    case "water-tower": {
      for (const x of [-0.24, 0.24]) {
        for (const z of [-0.24, 0.24]) {
          addCylinder(group, 0.035, 0.05, 0.58, 5, m.body, x, 0.29, z);
        }
      }
      addCylinder(group, 0.39, 0.39, 0.54, 8, m.roof, 0, 0.83, 0);
      addTorus(group, 0.4, 0.035, m.accent, 0, 0.83, 0, Math.PI / 2);
      addCone(group, 0.45, 0.28, 8, m.roof, 0, 1.24, 0);
      addBox(group, 0.16, 0.16, 0.03, m.light, 0, 0.84, 0.395);
      addBox(group, 0.08, 0.3, 0.08, m.body, 0, 0.16, 0.41);
      break;
    }
    case "workshop": {
      addBox(group, 1.0, 0.62, 0.78, m.body, 0, 0.31, 0);
      addBox(group, 1.12, 0.09, 0.95, m.roof, -0.04, 0.7, 0, 0, 0, 0.18);
      addCylinder(group, 0.085, 0.105, 0.52, 6, m.body, 0.36, 0.83, -0.16);
      addBox(group, 0.42, 0.4, 0.04, m.accent, 0.24, 0.2, 0.41);
      addBox(group, 0.19, 0.19, 0.03, m.light, -0.28, 0.39, 0.41);
      addBox(group, 0.16, 0.16, 0.03, m.light, -0.55, 0.39, 0.2, 0, Math.PI / 2, 0);
      break;
    }
    case "library": {
      addBox(group, 1.5, 0.08, 0.27, m.body, 0, 0.04, 0.53);
      addBox(group, 1.35, 0.66, 0.85, m.body, 0, 0.33, 0);
      addPyramid(group, 1.48, 0.33, 0.94, m.roof, 0, 0.66, 0);
      for (const x of [-0.46, -0.16, 0.16, 0.46]) {
        addCylinder(group, 0.05, 0.062, 0.55, 6, m.accent, x, 0.35, 0.49);
      }
      addBox(group, 0.82, 0.12, 0.05, m.light, 0, 0.43, 0.34);
      addBox(group, 0.3, 0.36, 0.04, m.accent, 0, 0.2, 0.435);
      break;
    }
    case "observatory": {
      addCylinder(group, 0.5, 0.56, 0.34, 10, m.body, 0, 0.17, 0);
      addCylinder(group, 0.39, 0.43, 0.3, 10, m.roof, 0, 0.49, 0);
      const dome = addMesh(
        group,
        new THREE.SphereGeometry(0.42, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
        m.roof,
        0,
        0.64,
        0,
      );
      dome.scale.y = 0.86;
      addCylinder(group, 0.06, 0.08, 0.55, 6, m.accent, 0.06, 0.88, 0.14, 1.02, 0, 0.18);
      addBox(group, 0.14, 0.16, 0.03, m.light, 0, 0.3, 0.555);
      addOcta(group, 0.055, m.light, 0.23, 1.08, 0.4);
      break;
    }
    case "energy-vault": {
      addCylinder(group, 0.52, 0.6, 0.28, 8, m.body, 0, 0.14, 0);
      addCylinder(group, 0.42, 0.46, 0.1, 8, m.roof, 0, 0.33, 0);
      addOcta(group, 0.29, m.light, 0, 0.7, 0, 1.25);
      for (const y of [0.46, 0.7, 0.94]) {
        addTorus(group, 0.4, 0.03, m.accent, 0, y, 0, Math.PI / 2);
      }
      for (const [x, z] of [
        [-0.45, 0.2],
        [0.45, 0.2],
        [-0.45, -0.2],
        [0.45, -0.2],
      ] as const) {
        addCylinder(group, 0.04, 0.05, 0.95, 5, m.roof, x, 0.48, z);
      }
      break;
    }
    case "great-bridge": {
      addBox(group, 1.55, 0.08, 0.52, m.body, 0, 0.36, 0);
      for (const x of [-0.74, 0.74]) {
        addBox(group, 0.14, 0.72, 0.18, m.body, x, 0.36, 0);
        addCone(group, 0.12, 0.14, 4, m.roof, x, 0.79, 0);
        addOcta(group, 0.065, m.light, x, 0.88, 0);
      }
      for (const x of [-0.42, 0, 0.42]) {
        addTorus(group, 0.35, 0.032, m.roof, x, 0.36, 0.02, 0, 0, 0, 10).scale.set(1, 0.78, 1);
      }
      addBox(group, 1.25, 0.04, 0.04, m.accent, 0, 0.58, 0.24);
      addBox(group, 1.25, 0.04, 0.04, m.accent, 0, 0.58, -0.24);
      break;
    }
    case "geothermal-plant": {
      addCylinder(group, 0.32, 0.47, 0.76, 8, m.body, 0.08, 0.38, 0);
      addCylinder(group, 0.35, 0.35, 0.06, 8, m.roof, 0.08, 0.78, 0);
      addCylinder(group, 0.07, 0.07, 0.72, 6, m.accent, -0.35, 0.28, 0.16, 0, 0, Math.PI / 2);
      addBox(group, 0.46, 0.34, 0.46, m.roof, -0.62, 0.17, 0.16);
      addBox(group, 0.2, 0.14, 0.03, m.light, -0.62, 0.21, 0.4);
      addOcta(group, 0.13, m.light, 0.08, 0.86, 0, 1.1);
      addBox(group, 0.16, 0.1, 0.03, m.light, 0.08, 0.44, 0.42);
      break;
    }
    case "research-lab": {
      addBox(group, 1.2, 0.54, 0.82, m.body, 0, 0.27, 0);
      addBox(group, 1.28, 0.07, 0.9, m.roof, 0, 0.575, 0);
      addBox(group, 0.78, 0.34, 0.58, m.body, 0, 0.78, -0.04);
      addBox(group, 0.86, 0.06, 0.66, m.accent, 0, 0.98, -0.04);
      addCylinder(group, 0.022, 0.028, 0.52, 5, m.roof, 0.24, 1.24, -0.12);
      addOcta(group, 0.09, m.light, 0.24, 1.54, -0.12);
      addBox(group, 0.2, 0.18, 0.03, m.light, -0.28, 0.34, 0.42);
      addBox(group, 0.2, 0.18, 0.03, m.light, 0.08, 0.34, 0.42);
      addBox(group, 0.24, 0.32, 0.03, m.accent, -0.38, 0.17, 0.42);
      break;
    }
    case "signal-tower": {
      addBox(group, 0.6, 0.16, 0.6, m.body, 0, 0.08, 0);
      for (const x of [-0.17, 0.17]) {
        for (const z of [-0.17, 0.17]) {
          addCylinder(group, 0.026, 0.036, 1.58, 5, m.body, x, 0.88, z);
        }
      }
      for (const y of [0.54, 0.96, 1.38]) {
        addBox(group, 0.4, 0.04, 0.04, m.accent, 0, y, 0.17);
        addBox(group, 0.4, 0.04, 0.04, m.accent, 0, y, -0.17);
        addBox(group, 0.04, 0.04, 0.4, m.accent, 0.17, y, 0);
        addBox(group, 0.04, 0.04, 0.4, m.accent, -0.17, y, 0);
      }
      addCylinder(group, 0.2, 0.23, 0.08, 8, m.roof, 0, 1.7, 0);
      addCylinder(group, 0.022, 0.03, 0.45, 5, m.accent, 0, 1.96, 0);
      const beacon = addOcta(group, 0.11, m.light, 0, 2.26, 0, 1.15);
      extras.beacon = beacon;
      break;
    }
    case "festival-hall": {
      addBox(group, 1.15, 0.54, 0.82, m.body, 0, 0.27, 0);
      addPyramid(group, 1.36, 0.4, 1.0, m.roof, 0, 0.54, 0);
      addBox(group, 0.28, 0.36, 0.04, m.accent, 0, 0.2, 0.42);
      for (const x of [-0.38, 0.38]) {
        addBox(group, 0.2, 0.18, 0.03, m.light, x, 0.34, 0.42);
      }
      for (const x of [-0.68, 0.68]) {
        addCylinder(group, 0.018, 0.022, 0.82, 5, m.body, x, 0.42, 0.34);
        addBox(group, 0.25, 0.17, 0.03, x < 0 ? m.accent : m.light, x + (x < 0 ? 0.13 : -0.13), 0.78, 0.34);
      }
      for (const x of [-0.32, 0, 0.32]) {
        addOcta(group, 0.06, m.light, x, 0.66, 0.44);
      }
      break;
    }
    case "glass-conservatory": {
      addBox(group, 1.12, 0.22, 0.82, m.body, 0, 0.11, 0);
      addBox(group, 0.98, 0.46, 0.68, m.light, 0, 0.45, 0);
      for (const x of [-0.49, 0, 0.49]) {
        addBox(group, 0.045, 0.5, 0.045, m.accent, x, 0.45, 0.34);
        addBox(group, 0.045, 0.5, 0.045, m.accent, x, 0.45, -0.34);
      }
      for (const z of [-0.34, 0.34]) {
        addBox(group, 1.0, 0.045, 0.045, m.accent, 0, 0.67, z);
      }
      const dome = addMesh(
        group,
        new THREE.SphereGeometry(0.52, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
        m.light,
        0,
        0.68,
        0,
      );
      dome.scale.set(1, 0.76, 0.72);
      addBox(group, 0.05, 0.4, 0.05, m.accent, 0, 1.0, 0);
      addOcta(group, 0.07, m.light, 0, 1.22, 0);
      break;
    }
    case "sky-beacon": {
      addCylinder(group, 0.38, 0.48, 0.24, 8, m.body, 0, 0.12, 0);
      addCylinder(group, 0.16, 0.24, 0.9, 6, m.roof, 0, 0.61, 0);
      addOcta(group, 0.25, m.light, 0, 1.42, 0, 1.75);
      addTorus(group, 0.35, 0.03, m.accent, 0, 1.15, 0, Math.PI / 2);
      addTorus(group, 0.29, 0.025, m.accent, 0, 1.6, 0, Math.PI / 2);
      for (let i = 0; i < 4; i += 1) {
        const angle = (i * Math.PI) / 2;
        addBox(group, 0.08, 0.42, 0.2, m.accent, Math.cos(angle) * 0.4, 0.36, Math.sin(angle) * 0.4, 0, -angle, 0);
      }
      break;
    }
    case "aurora-citadel": {
      addBox(group, 1.45, 0.26, 1.2, m.body, 0, 0.13, 0);
      addBox(group, 1.12, 0.26, 0.9, m.roof, 0, 0.39, 0);
      addCylinder(group, 0.27, 0.4, 1.0, 8, m.body, 0, 0.95, 0);
      addCone(group, 0.4, 0.55, 8, m.roof, 0, 1.72, 0);
      for (const x of [-0.64, 0.64]) {
        addCylinder(group, 0.17, 0.24, 0.72, 8, m.roof, x, 0.7, 0);
        addCone(group, 0.26, 0.38, 8, m.roof, x, 1.25, 0);
        addBox(group, 0.14, 0.18, 0.03, m.light, x, 0.72, 0.22);
      }
      for (const x of [-0.22, 0.22]) {
        addBox(group, 0.12, 0.18, 0.03, m.light, x, 0.95, 0.34);
      }
      addBox(group, 0.3, 0.38, 0.04, m.accent, 0, 0.34, 0.46);
      addBox(group, 0.36, 0.05, 0.05, m.accent, 0, 1.06, 0.36);
      addCylinder(group, 0.022, 0.04, 0.46, 5, m.accent, 0, 2.22, 0);
      addTorus(group, 0.23, 0.03, m.accent, 0, 2.08, 0, Math.PI / 2);
      const beacon = addOcta(group, 0.22, m.light, 0, 2.55, 0, 1.2);
      extras.beacon = beacon;
      break;
    }
  }

  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.buildingId = id;
    }
  });

  return extras;
}

function createBuildingVisual(
  id: WorldBuildingId,
  position: [number, number, number],
  scale = 1,
): BuildingVisual {
  const group = new THREE.Group();
  group.position.set(...position);
  group.scale.setScalar(scale);
  const materials = createBuildingMaterials(BUILDING_STYLES[id]);
  const extras = buildBuildingModel(group, id, materials);
  return {
    id,
    group,
    materials,
    power: 0,
    target: 0,
    rotor: extras.rotor,
    beacon: extras.beacon,
  };
}

function createBurst(scene: THREE.Scene): Burst {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const geometry = new THREE.OctahedronGeometry(0.11, 0);
  const colors = [0xe4b24f, 0x6fb39b, 0xd97652, 0xf2d38a];
  const materials = colors.map(
    (color) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.4,
        metalness: 0.05,
        flatShading: true,
        emissive: color,
        emissiveIntensity: 0.45,
      }),
  );
  const particles: BurstParticle[] = [];
  for (let i = 0; i < 16; i += 1) {
    const mesh = new THREE.Mesh(geometry, materials[i % materials.length]);
    mesh.visible = false;
    group.add(mesh);
    const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.2;
    const speed = 0.55 + (i % 4) * 0.2;
    particles.push({
      mesh,
      velocity: new THREE.Vector3(Math.cos(angle) * speed, 1.5 + (i % 5) * 0.27, Math.sin(angle) * speed),
      spin: new THREE.Vector3((i % 3) - 1, (i % 5) - 2, (i % 4) - 1.5),
    });
  }
  return { group, particles, start: -1, life: 1.8 };
}

function triggerBurst(burst: Burst, position: THREE.Vector3, now: number) {
  burst.group.position.copy(position);
  burst.group.visible = true;
  burst.start = now;
  for (const particle of burst.particles) {
    particle.mesh.visible = true;
    particle.mesh.position.set(0, 0.15, 0);
    particle.mesh.scale.setScalar(1);
    particle.mesh.rotation.set(0, 0, 0);
  }
}

function buildFullEnvironment(
  scene: THREE.Scene,
  reducedMotion: boolean,
): Environment {
  const environment: Environment = {
    clouds: [],
    badgeCrystals: new Map(),
    burst: createBurst(scene),
  };

  const staticMat = (color: number, roughness = 0.95) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, flatShading: true });

  // Water and island layers.
  const waterMat = staticMat(0x8fb2ac, 0.85);
  environment.water = addMesh(
    scene,
    new THREE.CircleGeometry(11.4, 14),
    waterMat,
    -0.1,
    -0.18,
    -0.1,
    -Math.PI / 2,
  );
  addMesh(
    scene,
    new THREE.RingGeometry(8.45, 9.25, 14),
    staticMat(0xa7c7c1, 0.9),
    0,
    -0.16,
    0,
    -Math.PI / 2,
  );
  const sandMat = staticMat(0xd9c7a4);
  addCylinder(scene, 8.05, 8.5, 0.3, 12, sandMat, 0, 0.08, 0);
  const grassMat = staticMat(0x90a878);
  addCylinder(scene, 7.05, 7.75, 0.64, 12, grassMat, 0, 0.44, 0);

  // District pads.
  for (const pad of DISTRICT_PADS) {
    addCylinder(scene, pad.radius, pad.radius * 0.97, 0.04, 9, staticMat(pad.color), pad.x, 0.78, pad.z);
  }

  // Ring path and spokes.
  const pathMat = staticMat(0xdfcfae);
  addMesh(
    scene,
    new THREE.RingGeometry(2.85, 3.16, 28),
    pathMat,
    0.4,
    0.804,
    0.55,
    -Math.PI / 2,
  );
  addBox(scene, 0.24, 0.018, 3.7, pathMat, 0.6, 0.806, -2.1);
  addBox(scene, 0.24, 0.018, 3.3, pathMat, -2.1, 0.806, 2.55, 0, 0.35, 0);
  addBox(scene, 0.24, 0.018, 3.1, pathMat, 3.1, 0.806, 1.45, 0, -0.55, 0);

  // Decorative low-poly hills at the outer edge.
  const hillMatA = staticMat(0x839d6d);
  const hillMatB = staticMat(0x96ac7e);
  for (const [x, z, r, h, mat] of [
    [-5.3, -2.7, 1.05, 0.6, hillMatA],
    [5.35, -3.75, 0.95, 0.52, hillMatB],
    [5.75, 2.95, 0.85, 0.45, hillMatA],
    [-5.85, 2.6, 0.8, 0.38, hillMatB],
  ] as const) {
    addCylinder(scene, r * 0.55, r, h, 7, mat, x, ISLAND_TOP + h / 2, z);
    addCone(scene, r * 0.62, h * 0.6, 7, mat, x, ISLAND_TOP + h + h * 0.3 - 0.05, z);
  }

  // Instanced trees.
  const rng = mulberry32(20261215);
  const treePositions: [number, number, number][] = [];
  let guard = 0;
  while (treePositions.length < 34 && guard < 600) {
    guard += 1;
    const angle = rng() * Math.PI * 2;
    const radius = 4.15 + rng() * 2.45;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (z > 5.5 && x > -4 && x < 3.6) continue;
    let ok = true;
    for (const [bx, bz] of Object.values(BUILDING_POSITIONS)) {
      if (Math.hypot(x - bx, z - bz) < 0.9) {
        ok = false;
        break;
      }
    }
    if (Math.hypot(x - BADGE_TERRACE.x, z - BADGE_TERRACE.z) < 1.35) ok = false;
    for (const [tx, tz] of treePositions) {
      if (Math.hypot(x - tx, z - tz) < 0.48) ok = false;
    }
    if (ok) treePositions.push([x, z, 0.86 + rng() * 0.32]);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.045, 0.065, 0.24, 5);
  const trunkMat = staticMat(0x87694f);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  const leafGeo = new THREE.ConeGeometry(0.26, 0.62, 5);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    flatShading: true,
  });
  const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, treePositions.length);
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const scaleVec = new THREE.Vector3();
  const posVec = new THREE.Vector3();
  const leafColors = [0x5d8864, 0x6e9671, 0x4f7b5d, 0x7ca07b];
  if (treePositions.length > 0) {
    treePositions.forEach(([x, z, s], index) => {
      quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (index * 1.7) % (Math.PI * 2));
      posVec.set(x, PAD_TOP + 0.12 * s, z);
      scaleVec.set(s, s, s);
      matrix.compose(posVec, quat, scaleVec);
      trunkMesh.setMatrixAt(index, matrix);

      posVec.set(x, PAD_TOP + (0.24 + 0.3) * s, z);
      matrix.compose(posVec, quat, scaleVec);
      leafMesh.setMatrixAt(index, matrix);
      leafMesh.setColorAt(index, new THREE.Color(leafColors[index % leafColors.length]));
    });
    trunkMesh.instanceMatrix.needsUpdate = true;
    leafMesh.instanceMatrix.needsUpdate = true;
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
    trunkMesh.frustumCulled = false;
    leafMesh.frustumCulled = false;
    scene.add(trunkMesh, leafMesh);
  }

  // Instanced rocks near the shoreline.
  const rockMat = staticMat(0xb7ad99);
  const rockMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.19, 0), rockMat, 14);
  const rockRng = mulberry32(99);
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2 + rockRng() * 0.25;
    const radius = 6.65 + rockRng() * 0.45;
    const s = 0.7 + rockRng() * 0.7;
    quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rockRng() * Math.PI);
    posVec.set(Math.cos(angle) * radius, ISLAND_TOP + 0.08, Math.sin(angle) * radius);
    scaleVec.set(s, s * 0.7, s);
    matrix.compose(posVec, quat, scaleVec);
    rockMesh.setMatrixAt(i, matrix);
  }
  rockMesh.instanceMatrix.needsUpdate = true;
  scene.add(rockMesh);

  // Badge terrace.
  addCylinder(scene, 0.88, 0.96, 0.06, 10, staticMat(0xd6c8ac), BADGE_TERRACE.x, 0.83, BADGE_TERRACE.z);
  const crystalGeo = new THREE.OctahedronGeometry(0.105, 0);
  ACHIEVEMENTS.forEach((achievement, index) => {
    const angle = (index / ACHIEVEMENTS.length) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({
      color: UNPOWERED.light,
      roughness: 0.45,
      metalness: 0.05,
      flatShading: true,
      emissive: new THREE.Color(achievement.color),
      emissiveIntensity: 0,
    });
    const mesh = new THREE.Mesh(crystalGeo, mat);
    mesh.position.set(
      BADGE_TERRACE.x + Math.cos(angle) * 0.56,
      1.07,
      BADGE_TERRACE.z + Math.sin(angle) * 0.56,
    );
    mesh.scale.y = 1.9;
    scene.add(mesh);
    environment.badgeCrystals.set(achievement.code, { mesh, mat });
  });
  addOcta(scene, 0.12, staticMat(0xe0b655, 0.5), BADGE_TERRACE.x, 1.22, BADGE_TERRACE.z, 1.8);

  // Low clouds at the back.
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xfbf9f4,
    roughness: 1,
    metalness: 0,
    flatShading: true,
    transparent: true,
    opacity: 0.9,
  });
  for (const [x, y, z, scale, phase] of [
    [-5.2, 5.6, -4.9, 0.9, 0.3],
    [5.6, 6.0, -4.2, 0.78, 1.7],
    [-6.4, 5.1, 1.6, 0.6, 2.8],
  ] as const) {
    const cloud = new THREE.Group();
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(scale);
    for (const [cx, cy, cz, r] of [
      [0, 0, 0, 0.55],
      [0.55, -0.06, 0.05, 0.42],
      [-0.5, -0.08, -0.04, 0.38],
    ] as const) {
      const mesh = addMesh(
        cloud,
        new THREE.SphereGeometry(r, 6, 4),
        cloudMat,
        cx,
        cy,
        cz,
      );
      mesh.scale.y = 0.58;
    }
    scene.add(cloud);
    environment.clouds.push({ obj: cloud, baseX: x, phase });
  }

  // Keep tree/rock count deterministic in reduced motion too; no special case.
  void reducedMotion;
  return environment;
}

function buildCelebrationEnvironment(scene: THREE.Scene): Environment {
  const environment: Environment = {
    clouds: [],
    badgeCrystals: new Map(),
    burst: createBurst(scene),
  };
  const staticMat = (color: number) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, flatShading: true });

  addCylinder(scene, 2.55, 2.7, 0.18, 12, staticMat(0x8fb2ac), 0, -0.32, 0);
  addCylinder(scene, 2.0, 2.25, 0.24, 10, staticMat(0x8fa878), 0, -0.13, 0);
  addCylinder(scene, 1.15, 1.25, 0.07, 10, staticMat(0xd6c8ac), 0, 0.045, 0);

  for (const [x, z, s] of [
    [-1.55, 0.9, 0.9],
    [1.5, 1.05, 0.78],
    [-1.25, -1.2, 0.72],
    [1.4, -1.05, 0.94],
  ] as const) {
    addCylinder(scene, 0.04 * s, 0.06 * s, 0.24 * s, 5, staticMat(0x87694f), x, 0.12, z);
    addCone(scene, 0.28 * s, 0.62 * s, 5, staticMat(0x638c69), x, 0.52 * s, z);
  }
  for (const [x, z, s] of [
    [-1.4, -0.35, 0.75],
    [1.65, 0.15, 0.6],
    [0.2, 1.25, 0.5],
  ] as const) {
    const rock = addMesh(
      scene,
      new THREE.DodecahedronGeometry(0.2, 0),
      staticMat(0xb7ad99),
      x,
      0.1,
      z,
    );
    rock.scale.setScalar(s);
    rock.rotation.y = x * 2;
  }
  return environment;
}

function createEngine(options: EngineOptions): Engine {
  const {
    container,
    initialSnapshot,
    mode,
    focusBuildingId,
    selectedBuildingId,
    reducedMotion,
    controllerRef,
    onSelect,
    onReady,
    onUnavailable,
  } = options;

  const width = Math.max(1, container.clientWidth || 640);
  const height = Math.max(1, container.clientHeight || 420);
  const isCompactScreen =
    window.innerWidth < 640 ||
    (typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 8) <= 4);
  const lowPower = isCompactScreen || reducedMotion;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !lowPower,
      alpha: false,
      powerPreference: lowPower ? "low-power" : "default",
    });
  } catch {
    onUnavailable();
    return { update: () => undefined, dispose: () => undefined };
  }

  if (!renderer.getContext()) {
    onUnavailable();
    renderer.dispose();
    return { update: () => undefined, dispose: () => undefined };
  }

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.touchAction = "none";
  container.appendChild(canvas);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = new THREE.Fog(PAPER, 22, 40);

  const camera = new THREE.PerspectiveCamera(
    mode === "celebration" ? 29 : 32,
    width / height,
    0.1,
    80,
  );

  const hemi = new THREE.HemisphereLight(0xfff8ea, 0x8f8b7d, 1.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.35);
  sun.position.set(-5.5, 10.5, 7.5);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbfd8e0, 0.55);
  fill.position.set(6, 4.5, -4.5);
  scene.add(fill);

  const environment =
    mode === "full"
      ? buildFullEnvironment(scene, reducedMotion)
      : buildCelebrationEnvironment(scene);
  const staticMat = (color: number) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, flatShading: true });
  const plinthMat = staticMat(0xd6c7a8);

  const visuals = new Map<WorldBuildingId, BuildingVisual>();
  const hitMeshes: THREE.Mesh[] = [];

  const focusId: WorldBuildingId | null =
    mode === "celebration"
      ? (focusBuildingId ??
        initialSnapshot.buildings.find((building) => building.powered)?.id ??
        initialSnapshot.buildings[0]?.id ??
        null)
      : null;

  if (mode === "full") {
    for (const building of initialSnapshot.buildings) {
      const [x, z] = BUILDING_POSITIONS[building.id] ?? [0, 0];
      addCylinder(scene, 0.72, 0.8, 0.06, 8, plinthMat, x, PAD_TOP - 0.03, z);
      const visual = createBuildingVisual(building.id, [x, PAD_TOP, z]);
      scene.add(visual.group);
      visuals.set(building.id, visual);
      visual.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) hitMeshes.push(child as THREE.Mesh);
      });
    }
  } else if (focusId) {
    const visual = createBuildingVisual(focusId, [0, 0.085, 0], 1.28);
    scene.add(visual.group);
    visuals.set(focusId, visual);
  }

  const selectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.035, 5, 28),
    new THREE.MeshBasicMaterial({ color: 0xa8462a, transparent: true, opacity: 0.82 }),
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.visible = false;
  scene.add(selectionRing);

  const burst = environment.burst;

  let controls: OrbitControls | null = null;
  const baseFullPos = new THREE.Vector3(10.1, 8.9, 12.3);
  const baseFullTarget = new THREE.Vector3(0, 1.0, 0.15);
  const startTime = performance.now();
  let lastTime = startTime;
  let initialized = false;
  let lastSelected: WorldBuildingId | null = null;
  let cameraAnimating = false;
  const cameraPosGoal = new THREE.Vector3();
  const cameraTargetGoal = baseFullTarget.clone();
  let celebrationSettled = false;
  let celebrationStopAt = Number.POSITIVE_INFINITY;
  let destroyed = false;
  let visible = true;
  let running = false;
  let rafId = 0;
  let celebrationCameraGoal = new THREE.Vector3();
  let celebrationLookGoal = new THREE.Vector3();

  const aspectScale = (() => {
    const aspect = width / height;
    if (aspect < 0.9) return 1.48;
    if (aspect < 1.15) return 1.3;
    if (aspect < 1.45) return 1.12;
    return 1;
  })();

  if (mode === "full") {
    const initialPos = baseFullPos.clone().multiplyScalar(aspectScale);
    camera.position.copy(initialPos);
    camera.lookAt(baseFullTarget);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.08;
    controls.minDistance = 7;
    controls.maxDistance = 26;
    controls.minPolarAngle = 0.5;
    controls.maxPolarAngle = 1.36;
    controls.rotateSpeed = 0.58;
    controls.zoomSpeed = 0.72;
    controls.target.copy(baseFullTarget);
    controls.update();
    cameraPosGoal.copy(initialPos);
    cameraTargetGoal.copy(baseFullTarget);
    controls.addEventListener("start", () => {
      cameraAnimating = false;
    });
  }

  function positionForBuilding(id: WorldBuildingId): THREE.Vector3 {
    const visual = visuals.get(id);
    if (!visual) return baseFullTarget.clone();
    if (mode === "celebration") return new THREE.Vector3(0, 0.95, 0);
    return new THREE.Vector3(visual.group.position.x, 1.1, visual.group.position.z);
  }

  function focusBuilding(id: string) {
    if (mode === "celebration") return;
    const buildingId = id as WorldBuildingId;
    const visual = visuals.get(buildingId);
    if (!visual) return;
    const target = new THREE.Vector3(
      visual.group.position.x,
      1.05,
      visual.group.position.z,
    );
    const offset = camera.position.clone().sub(controls?.target ?? baseFullTarget);
    if (offset.lengthSq() < 0.01) offset.set(0.55, 0.52, 0.78);
    offset.normalize().multiplyScalar(6.4);
    if (offset.y < 2.2) offset.y = 2.2;
    const goalPos = target.clone().add(offset);
    cameraTargetGoal.copy(target);
    cameraPosGoal.copy(goalPos);
    if (reducedMotion || !controls) {
      camera.position.copy(goalPos);
      if (controls) controls.target.copy(target);
      cameraAnimating = false;
      renderOnce();
    } else {
      cameraAnimating = true;
    }
  }

  function resetView() {
    if (mode === "celebration") return;
    const goalPos = baseFullPos.clone().multiplyScalar(aspectScale);
    cameraTargetGoal.copy(baseFullTarget);
    cameraPosGoal.copy(goalPos);
    if (reducedMotion || !controls) {
      camera.position.copy(goalPos);
      if (controls) controls.target.copy(baseFullTarget);
      cameraAnimating = false;
      renderOnce();
    } else {
      cameraAnimating = true;
    }
  }

  controllerRef.current = { resetView, focusBuilding };

  function renderOnce() {
    if (destroyed) return;
    renderer.render(scene, camera);
  }

  function updateSnapshot(
    snapshot: WorldSnapshot,
    nextSelected: WorldBuildingId | null,
    animate: boolean,
  ) {
    const isInitial = !initialized;
    const newlyPowered: BuildingVisual[] = [];

    let targetPowerForFocus = 0;
    for (const building of snapshot.buildings) {
      const visual = visuals.get(building.id);
      if (!visual) continue;
      const target = building.powered ? 1 : 0;
      if (isInitial) {
        if (mode === "celebration") {
          visual.power = 0;
          visual.target = target;
          if (building.id === focusId) {
            targetPowerForFocus = target;
            animate = true;
          }
        } else {
          visual.power = target;
          visual.target = target;
          applyPower(visual, target);
        }
      } else {
        if (visual.target === 0 && target === 1) newlyPowered.push(visual);
        visual.target = target;
      }
    }

    // Badge crystals.
    const unlockedCodes = new Set(
      snapshot.achievements.filter((item) => item.unlocked).map((item) => item.code),
    );
    for (const def of ACHIEVEMENTS) {
      const crystal = environment.badgeCrystals.get(def.code);
      if (!crystal) continue;
      const unlocked = unlockedCodes.has(def.code);
      crystal.mat.color.set(unlocked ? def.color : UNPOWERED.light);
      crystal.mat.emissive.set(def.color);
      crystal.mat.emissiveIntensity = unlocked ? 1.05 : 0;
      crystal.mesh.scale.setScalar(unlocked ? 1.1 : 0.85);
      crystal.mesh.scale.y = unlocked ? 2.1 : 1.6;
    }

    // Aurora Citadel's bonus beacon only appears with world-complete.
    const citadel = visuals.get("aurora-citadel");
    if (citadel?.beacon) {
      citadel.beacon.visible = unlockedCodes.has("world-complete");
    }

    if (mode === "full") {
      if (nextSelected && visuals.has(nextSelected)) {
        const visual = visuals.get(nextSelected)!;
        selectionRing.position.set(visual.group.position.x, PAD_TOP + 0.05, visual.group.position.z);
        selectionRing.visible = true;
      } else {
        selectionRing.visible = false;
      }

      if (!isInitial && newlyPowered.length > 0) {
        const focus = newlyPowered[newlyPowered.length - 1];
        const pos = new THREE.Vector3(
          focus.group.position.x,
          PAD_TOP + 0.3,
          focus.group.position.z,
        );
        if (!reducedMotion) {
          triggerBurst(burst, pos, (performance.now() - startTime) / 1000);
        }
      }

      if (!isInitial && animate && nextSelected && nextSelected !== lastSelected) {
        focusBuilding(nextSelected);
      }
    } else {
      // Celebration mode: always burst around the focused building.
      if (isInitial) {
        const focusVisual = focusId ? visuals.get(focusId) : null;
        if (focusVisual) {
          const target = positionForBuilding(focusVisual.id).add(
            new THREE.Vector3(0, 0.25, 0),
          );
          if (!reducedMotion) {
            triggerBurst(burst, target, 0);
          }
          const box = new THREE.Box3().setFromObject(focusVisual.group);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const distance = Math.max(4.1, Math.max(size.x, size.y, size.z) * 2.35);
          const targetY = Math.max(0.95, center.y);
          const finalPos = new THREE.Vector3(
            distance * 0.52,
            targetY + distance * 0.32,
            distance * 0.76,
          );
          const introPos = finalPos.clone().multiplyScalar(1.2);
          introPos.y = finalPos.y + distance * 0.16;
          celebrationLookGoal.set(0, targetY, 0);
          celebrationCameraGoal.copy(finalPos);
          if (reducedMotion) {
            camera.position.copy(finalPos);
            camera.lookAt(celebrationLookGoal);
            burst.group.visible = false;
            celebrationSettled = true;
          } else {
            camera.position.copy(introPos);
            camera.lookAt(celebrationLookGoal);
            celebrationStopAt = 3.4;
            if (targetPowerForFocus > 0) {
              burst.group.visible = true;
            }
          }
        }
      }
    }

    initialized = true;
    lastSelected = nextSelected;

    if (!reducedMotion) {
      if (mode === "full") {
        if (!running) startLoop();
      } else if (!celebrationSettled) {
        if (!running) startLoop();
      }
    }
    renderOnce();
  }

  function animateBurst(t: number) {
    if (burst.start < 0) return;
    const elapsed = t - burst.start;
    if (elapsed >= burst.life) {
      burst.group.visible = false;
      burst.start = -1;
      return;
    }
    const progress = elapsed / burst.life;
    for (const particle of burst.particles) {
      const { mesh, velocity, spin } = particle;
      mesh.position.set(
        velocity.x * elapsed,
        0.15 + velocity.y * elapsed - 1.75 * elapsed * elapsed,
        velocity.z * elapsed,
      );
      mesh.rotation.set(spin.x * elapsed, spin.y * elapsed, spin.z * elapsed);
      mesh.scale.setScalar(Math.max(0.001, 1 - progress * 0.9));
    }
  }

  function tick(nowMs: number) {
    if (destroyed) return;
    running = false;
    if (!visible || document.hidden) return;

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) / 1000));
    lastTime = nowMs;
    const t = (nowMs - startTime) / 1000;

    for (const visual of visuals.values()) {
      const diff = visual.target - visual.power;
      if (Math.abs(diff) > 0.001) {
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.45);
        visual.power = Math.max(0, Math.min(1, visual.power + step));
        applyPower(visual, visual.power);
      }
      if (visual.rotor && !reducedMotion && visual.power > 0.1) {
        visual.rotor.rotation.z -= dt * 1.25 * visual.power;
      }
      if (visual.beacon && visual.beacon.visible && !reducedMotion) {
        visual.beacon.rotation.y += dt * 0.8;
      }
    }

    if (mode === "full" && controls) {
      if (cameraAnimating) {
        const k = 1 - Math.exp(-dt * 5.2);
        camera.position.lerp(cameraPosGoal, k);
        controls.target.lerp(cameraTargetGoal, k);
        if (
          camera.position.distanceTo(cameraPosGoal) < 0.025 &&
          controls.target.distanceTo(cameraTargetGoal) < 0.02
        ) {
          camera.position.copy(cameraPosGoal);
          controls.target.copy(cameraTargetGoal);
          cameraAnimating = false;
        }
      }
      controls.update();
    } else if (mode === "celebration") {
      if (fullCameraIntroActive) {
        const k = 1 - Math.exp(-dt * 4.5);
        camera.position.lerp(celebrationCameraGoal, k);
        camera.lookAt(celebrationLookGoal);
        if (camera.position.distanceTo(celebrationCameraGoal) < 0.02) {
          camera.position.copy(celebrationCameraGoal);
          fullCameraIntroActive = false;
        }
      }
    }

    if (environment.water && !reducedMotion) {
      environment.water.position.y = -0.18 + Math.sin(t * 0.65) * 0.018;
    }
    if (!reducedMotion) {
      for (const cloud of environment.clouds) {
        cloud.obj.position.x = cloud.baseX + Math.sin(t * 0.12 + cloud.phase) * 0.42;
      }
      if (selectionRing.visible) {
        const s = 1 + Math.sin(t * 2.8) * 0.035;
        selectionRing.scale.setScalar(s);
      }
    }

    animateBurst(t);
    renderer.render(scene, camera);

    if (mode === "celebration" && !reducedMotion) {
      const burstDone = burst.start < 0 || t - burst.start >= burst.life;
      if (t >= celebrationStopAt && burstDone && !fullCameraIntroActive) {
        celebrationSettled = true;
        return;
      }
    }

    if (visible && !document.hidden && !destroyed) {
      running = true;
      rafId = requestAnimationFrame(tick);
    }
  }

  let fullCameraIntroActive = mode === "celebration" && !reducedMotion;

  function startLoop() {
    if (destroyed || reducedMotion || running) return;
    if (!visible || document.hidden) return;
    if (mode === "celebration" && celebrationSettled) return;
    running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (running) cancelAnimationFrame(rafId);
    running = false;
  }

  const onContextLost = (event: Event) => {
    event.preventDefault();
    onUnavailable();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  let visibilityObserver: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        visible = entry.isIntersecting;
        if (visible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );
    visibilityObserver.observe(container);
  }

  const onDocumentVisibility = () => {
    if (document.hidden) stopLoop();
    else startLoop();
  };
  document.addEventListener("visibilitychange", onDocumentVisibility);

  const raycaster = new THREE.Raycaster();
  const pointerDown = { x: 0, y: 0, active: false };

  const onPointerDown = (event: PointerEvent) => {
    if (mode !== "full") return;
    pointerDown.x = event.clientX;
    pointerDown.y = event.clientY;
    pointerDown.active = true;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (mode !== "full" || !pointerDown.active) return;
    pointerDown.active = false;
    if (Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 7) return;
    const rect = canvas.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    const hitId = hits[0]?.object.userData.buildingId as WorldBuildingId | undefined;
    if (hitId) onSelect(hitId);
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);

  const resizeObserver = new ResizeObserver(() => {
    if (destroyed) return;
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderOnce();
  });
  resizeObserver.observe(container);

  const onControlsChange = () => {
    if (reducedMotion) renderOnce();
  };
  controls?.addEventListener("change", onControlsChange);

  updateSnapshot(initialSnapshot, selectedBuildingId, false);
  onReady();
  if (reducedMotion) {
    renderOnce();
  } else if (mode === "full") {
    startLoop();
  } else if (!celebrationSettled) {
    startLoop();
  }

  function update(
    snapshot: WorldSnapshot,
    nextSelected: WorldBuildingId | null,
    animate: boolean,
  ) {
    updateSnapshot(snapshot, nextSelected, animate);
  }

  function dispose() {
    if (destroyed) return;
    destroyed = true;
    stopLoop();
    visibilityObserver?.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", onDocumentVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerup", onPointerUp);
    controls?.removeEventListener("change", onControlsChange);
    controls?.dispose();
    if (controllerRef.current) controllerRef.current = null;

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      const material = mesh.material;
      if (Array.isArray(material)) {
        for (const item of material) materials.add(item);
      } else if (material) {
        materials.add(material);
      }
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    if (canvas.parentElement === container) container.removeChild(canvas);
  }

  return { update, dispose };
}

export default function WorldCanvas({
  snapshot,
  mode,
  focusBuildingId = null,
  selectedBuildingId = null,
  onSelectBuilding,
  controllerRef,
  canvasLabel,
  onReady,
  onUnavailable,
  className = "",
}: WorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  const selectedRef = useRef(selectedBuildingId);
  selectedRef.current = selectedBuildingId;
  const onSelectRef = useRef(onSelectBuilding);
  onSelectRef.current = onSelectBuilding;
  const skipNextUpdate = useRef(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let engine: Engine | null = null;
    try {
      engine = createEngine({
        container,
        initialSnapshot: snapshotRef.current,
        mode,
        focusBuildingId,
        selectedBuildingId: selectedRef.current,
        reducedMotion,
        controllerRef,
        onSelect: (id) => onSelectRef.current?.(id),
        onReady,
        onUnavailable,
      });
      engineRef.current = engine;
      skipNextUpdate.current = true;
    } catch {
      onUnavailable();
    }
    return () => {
      engine?.dispose();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [mode, focusBuildingId, reducedMotion, controllerRef, onReady, onUnavailable]);

  useEffect(() => {
    if (skipNextUpdate.current) {
      skipNextUpdate.current = false;
      return;
    }
    engineRef.current?.update(snapshot, selectedBuildingId, true);
  }, [snapshot, selectedBuildingId]);

  return (
    <div
      ref={containerRef}
      className={className}
      role="img"
      aria-label={canvasLabel}
    />
  );
}
