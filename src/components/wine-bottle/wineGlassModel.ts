import * as THREE from "three";
import { drawShadow } from "./bottleModel";

/**
 * A stemmed red-wine glass that wine can be poured into, in the same units and
 * materials as the bottle (1 unit is about 10 cm): about 22 cm tall, with a
 * wide bowl that narrows to the rim. The origin is the centre of the foot's
 * underside, so `root` stands on the floor at its position.
 */
export const GLASS_HEIGHT = 2.2;
const SEGMENTS = 128;
/** Inside bottom of the bowl, and how high the wine comes when the glass is poured. */
const BOWL_FLOOR = 0.955;
const WINE_LEVEL = 1.3;

/** Height of the wine's surface above the foot for a fill from 0 (empty) to 1 (poured), or a little over. */
export const wineSurfaceY = (fill: number) => BOWL_FLOOR + (WINE_LEVEL - BOWL_FLOOR) * fill;

/** Thin-walled profile: up the outside from the foot to the rim, then down the inside of the bowl. */
function glassProfile() {
  const path = new THREE.Path();
  path.moveTo(0, 0);
  path.lineTo(0.42, 0);
  path.quadraticCurveTo(0.43, 0.01, 0.415, 0.02);
  path.quadraticCurveTo(0.2, 0.04, 0.06, 0.08);
  path.quadraticCurveTo(0.032, 0.11, 0.03, 0.2);
  path.lineTo(0.028, 0.78);
  path.quadraticCurveTo(0.03, 0.9, 0.12, 0.93);
  path.bezierCurveTo(0.42, 1.0, 0.5, 1.35, 0.47, 1.6);
  path.bezierCurveTo(0.45, 1.85, 0.39, 2.05, 0.37, GLASS_HEIGHT);
  path.quadraticCurveTo(0.365, GLASS_HEIGHT + 0.008, 0.358, GLASS_HEIGHT);
  path.bezierCurveTo(0.378, 2.05, 0.438, 1.85, 0.458, 1.6);
  path.bezierCurveTo(0.488, 1.35, 0.41, 1.01, 0.12, BOWL_FLOOR);
  path.lineTo(0, BOWL_FLOOR);
  return path.getPoints(24);
}

/** The wine: the inside of the bowl up to `level`, with a flat surface. */
function wineProfile(level: number) {
  const inner = new THREE.Path();
  inner.moveTo(0.12, BOWL_FLOOR);
  inner.bezierCurveTo(0.41, 1.01, 0.488, 1.35, 0.458, 1.6);
  const wall = inner.getPoints(40);
  const points = [new THREE.Vector2(0, BOWL_FLOOR + 0.002)];
  for (let i = 0; i < wall.length; i++) {
    const p = wall[i];
    if (p.y > level) {
      // Interpolate the wall's radius at the wine level, then close across the top.
      const q = wall[i - 1];
      const r = q.x + ((p.x - q.x) * (level - q.y)) / (p.y - q.y);
      points.push(new THREE.Vector2(r - 0.006, level));
      break;
    }
    points.push(new THREE.Vector2(Math.max(0, p.x - 0.006), p.y + 0.002));
  }
  points.push(new THREE.Vector2(0, level));
  return points;
}

/**
 * Clear glass shows its outline where the surface turns away from the eye:
 * light grazing the walls brightens the rim, the bowl's sides and the stem.
 * Adds that edge light to the glass shader.
 */
const addEdgeGlow = (strength: number) => (shader: THREE.WebGLProgramParametersWithUniforms) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
    outgoingLight += vec3(${strength.toFixed(2)}) * pow(1.0 - facing, 4.0);
    #include <opaque_fragment>`
  );
  // Light only: coverage equals brightness, so where the glass reflects nothing
  // the page shows through untouched.
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <dithering_fragment>",
    `#include <dithering_fragment>
    gl_FragColor.a = clamp(max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)), 0.0, 1.0);`
  );
};

/**
 * `envMap` is set on each material rather than left to `scene.environment`:
 * three.js applies a material's `envMapIntensity` only to its own envMap, and
 * the glass needs different reflection strengths for bowl, foot and wine.
 */
export function createWineGlass(envMap: THREE.Texture) {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
    geometries.push(g);
    materials.push(m);
    return new THREE.Mesh(g, m);
  };

  // The foot is turned separately: seen almost edge-on, its flat top mirrors the
  // studio's back card as a solid disc, so it reflects less than the bowl.
  const profile = glassProfile();
  const footEnd = profile.findIndex((p) => p.y >= 0.08);
  // Clear glass: no body colour, only its reflections, added on top of whatever
  // is behind (the page included), so the glass is fully see-through. Each
  // pixel's coverage is its brightness (see addEdgeGlow), so the browser lays
  // the reflections over the page like light.
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: "#000000",
    metalness: 0,
    roughness: 0,
    ior: 1.5,
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0,
    envMapIntensity: 1.0,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  glassMaterial.onBeforeCompile = addEdgeGlow(0.2);
  // Both materials share the hook's source text, so each needs its own shader cache key.
  glassMaterial.customProgramCacheKey = () => "wine-glass-edge-0.20";
  const glass = mesh(new THREE.LatheGeometry(profile.slice(footEnd), SEGMENTS), glassMaterial);
  glass.renderOrder = 2;
  const footMaterial = glassMaterial.clone();
  // Seen almost edge-on, the whole foot grazes the eye: a weaker edge light keeps it from reading as a flat disc.
  footMaterial.onBeforeCompile = addEdgeGlow(0.1);
  footMaterial.customProgramCacheKey = () => "wine-glass-edge-0.10";
  footMaterial.envMapIntensity = 0.2;
  const foot = mesh(new THREE.LatheGeometry(profile.slice(0, footEnd + 1), SEGMENTS), footMaterial);
  foot.renderOrder = 2;

  // Opaque, like the bottle's wine; the glass's reflections add over it.
  const wineMaterial = new THREE.MeshPhysicalMaterial({
    // Deep, glossy and nearly black-red, like wine in a glass; no velvety sheen.
    color: "#3a0610",
    roughness: 0.05,
    metalness: 0,
    clearcoat: 0.4,
    clearcoatRoughness: 0.02,
    envMapIntensity: 0.35,
    side: THREE.DoubleSide,
  });
  materials.push(wineMaterial);
  // Rebuilt as the glass fills (see setFill); starts empty.
  const wine = new THREE.Mesh(new THREE.BufferGeometry(), wineMaterial);
  wine.visible = false;
  let fill = -1;

  // The stream poured from the bottle: a slim tapering column, one unit long
  // along its own y axis and centred, placed and stretched by the caller.
  // Brighter than the wine in the glass, as a thin stream lets light through.
  const streamMaterial = wineMaterial.clone();
  streamMaterial.color.set("#5a0c1a");
  streamMaterial.side = THREE.FrontSide;
  const stream = mesh(new THREE.CylinderGeometry(0.045, 0.032, 1, 24, 1, true), streamMaterial);
  stream.visible = false;

  const shadowTexture = new THREE.CanvasTexture(drawShadow());
  textures.push(shadowTexture);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const shadow = mesh(new THREE.PlaneGeometry(1.25, 1.25), shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;

  for (const m of [glassMaterial, footMaterial, wineMaterial, streamMaterial]) m.envMap = envMap;

  const root = new THREE.Group();
  root.add(wine, glass, foot, shadow);

  return {
    root,
    stream,
    /** How full the glass is, from 0 (empty) to 1 (poured); up to 1.5 for a top-up. */
    setFill(next: number) {
      const f = Math.round(Math.min(1.5, Math.max(0, next)) * 200) / 200;
      if (f === fill) return;
      fill = f;
      wine.visible = f > 0;
      if (!wine.visible) return;
      wine.geometry.dispose();
      wine.geometry = new THREE.LatheGeometry(wineProfile(wineSurfaceY(f)), SEGMENTS);
    },
    dispose() {
      wine.geometry.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
