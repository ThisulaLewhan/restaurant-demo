"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import {
  BODY_RADIUS,
  BOTTLE_HEIGHT,
  createBottle,
  createStudioEnvironment,
  type BottleLabel,
} from "./bottleModel";
import { createWineGlass, GLASS_HEIGHT } from "./wineGlassModel";

/** The glass's size relative to the bottle's units. */
const GLASS_SCALE = 0.92;

/** A scroll position: when `selector`'s point at `elementAt` (0 top, 1 bottom) reaches `viewportAt` (0 top, 1 bottom). */
export interface ScrollMark {
  selector: string;
  elementAt: number;
  viewportAt: number;
}

export interface WineBottleJourneyProps {
  /** Scroll position where the bottle starts rolling down from the top edge. */
  start: ScrollMark;
  /** Element marking the rest spot inside the sticky `[data-wine-stage]`: the bottle's length is its width, the contact line its bottom edge. */
  restSlot: string;
  label: BottleLabel;
}

/**
 * One persistent 3D wine bottle that lies on its side on a floor and rolls
 * there, driven by scroll.
 *
 * The turn about the long axis follows the distance travelled on screen over
 * the body's on-screen radius, so it never spins faster than it moves,
 * scrolling either way. Travel eases in and out like a push that friction
 * slows to a stop. It rolls straight down the screen, towards the viewer, into
 * the Wine section, stands up there beside a 3D wine glass that stays at its
 * own place in that section, and leaves with it. Soft contact shadows stay on
 * the floor.
 */
export default function WineBottleJourney(props: WineBottleJourneyProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cleanup = () => {};
    let cancelled = false;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!cancelled) cleanup = mount(host, props);
    });
    return () => {
      cancelled = true;
      cleanup();
    };
    // The props are static configuration; mount once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-lvh w-full" />;
}

function markScroll(mark: ScrollMark) {
  const el = document.querySelector(mark.selector);
  if (!el) return NaN;
  const r = el.getBoundingClientRect();
  return window.scrollY + r.top + r.height * mark.elementAt - window.innerHeight * mark.viewportAt;
}

function mount(host: HTMLDivElement, props: WineBottleJourneyProps) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth >= 1024 ? 1.5 : 1.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;visibility:hidden";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const envMap = createStudioEnvironment(renderer);
  scene.environment = envMap;
  // Neutral white lights only, so no warm or red tint on the glass edges.
  const key = new THREE.DirectionalLight("#ffffff", 1.8);
  key.position.set(3, 9, 8);
  const rim = new THREE.DirectionalLight("#ffffff", 1.2);
  rim.position.set(-5, 3, -4);
  scene.add(key, rim);

  // A long-lens camera looks along a floor plane (y = 0) from just above it, like
  // an eye at table height: a bottle rolling towards it moves down the screen and
  // shows its side and label. The very narrow field keeps perspective gentle, so
  // the bottle is almost as big at the top of the window as at the bottom.
  const PITCH = 0.22;
  const DISTANCE = 240;
  const camera = new THREE.PerspectiveCamera(2.5, 1, 100, 400);
  camera.position.set(0, DISTANCE * Math.sin(PITCH), DISTANCE * Math.cos(PITCH));
  camera.lookAt(0, 0, 0);
  // Floor raycasts run before the first render, so the camera's matrices must be current now.
  camera.updateMatrixWorld();
  const cameraForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const raycaster = new THREE.Raycaster();
  const UP = new THREE.Vector3(0, 1, 0);

  // root: position on the floor. lie: points the long axis across the floor. roll: turns about that axis.
  const bottle = createBottle(props.label);
  const lie = new THREE.Group();
  bottle.roll.removeFromParent();
  lie.add(bottle.roll);
  bottle.root.add(lie);
  scene.add(bottle.root);
  // The contact shadow lives on the floor, not on the bottle, so it never turns.
  bottle.shadow.removeFromParent();
  scene.add(bottle.shadow);
  bottle.shadowMaterial.opacity = 0.85;

  // The glass it comes to rest beside, in the same units, so it scales with the
  // bottle. It sits in its own scene, drawn first, so the bottle rolling and
  // standing up beside it always passes in front and never cuts through it.
  const glass = createWineGlass(envMap);
  const glassScene = new THREE.Scene();
  glassScene.add(glass.root, key.clone(), rim.clone());
  renderer.autoClear = false;

  // A faint pool of light on the floor around the rest spot, so the two contact
  // shadows show against the section's near-black background.
  const poolCanvas = document.createElement("canvas");
  poolCanvas.width = poolCanvas.height = 128;
  const poolCtx = poolCanvas.getContext("2d")!;
  const poolGradient = poolCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  poolGradient.addColorStop(0, "rgba(255,255,255,1)");
  poolGradient.addColorStop(0.5, "rgba(255,255,255,0.45)");
  poolGradient.addColorStop(1, "rgba(255,255,255,0)");
  poolCtx.fillStyle = poolGradient;
  poolCtx.fillRect(0, 0, 128, 128);
  const poolTexture = new THREE.CanvasTexture(poolCanvas);
  const poolMaterial = new THREE.MeshBasicMaterial({
    map: poolTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.09,
    toneMapped: false,
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), poolMaterial);
  pool.rotation.x = -Math.PI / 2;
  pool.renderOrder = -1;
  glassScene.add(pool);

  // Pending animation frame, and layout measured on resize.
  let frame = 0;
  let vw = 1;
  let vh = 1;
  let scale = 1;
  let radius = 1;
  let lengthPx = 1;

  /** The floor point under a screen position, or null above the horizon. */
  const floorAt = (px: number, py: number) => {
    raycaster.setFromCamera(new THREE.Vector2((px / vw) * 2 - 1, -((py / vh) * 2 - 1)), camera);
    return raycaster.ray.intersectPlane(floorPlane, new THREE.Vector3());
  };
  /** World units per screen pixel at a point's depth. */
  const worldPerPx = (point: THREE.Vector3) => {
    const depth = point.clone().sub(camera.position).dot(cameraForward);
    return (2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / vh;
  };

  /**
   * Where the bottle stands at the end: base centre x and standing height in
   * window pixels, the glass's base centre x, and how the base line moves with
   * the scroll. Values are read from layout, so they don't change as the page
   * scrolls.
   */
  const standSpot = () => {
    const spotEl = document.querySelector(props.restSlot);
    const stageEl = spotEl?.closest("[data-wine-stage]");
    const sectionEl = stageEl?.parentElement;
    if (!spotEl || !stageEl || !sectionEl) return null;
    const spot = spotEl.getBoundingClientRect();
    const stage = stageEl.getBoundingClientRect();
    const section = sectionEl.getBoundingClientRect();
    const glassSpot = spotEl.parentElement?.querySelector("[data-wine-glass-spot]")?.getBoundingClientRect();
    // The stage sticks when the section's top reaches the window's top, and
    // scrolls away once the section's bottom reaches the stage's bottom.
    const stickAt = window.scrollY + section.top;
    const unstickAt = stickAt + section.height - stage.height;
    const stuckY = spot.bottom - stage.top;
    return {
      x: spot.left + spot.width / 2,
      glassX: glassSpot ? glassSpot.left + glassSpot.width / 2 : spot.right + spot.height * 0.4,
      height: spot.height,
      stuckY,
      stickAt,
      /** The base line's y in the window at a given scroll value. */
      yAt: (scroll: number) => stuckY + Math.max(0, stickAt - scroll) - Math.max(0, scroll - unstickAt),
    };
  };

  const measure = () => {
    vw = host.clientWidth;
    vh = host.clientHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    // One fixed physical size: standing at the end, the bottle is as tall as its spot.
    const spot = standSpot();
    lengthPx = spot?.height || Math.min(vw * 0.8, vh * 0.6);
    const reference = floorAt(vw / 2, spot ? spot.stuckY : vh * 0.8) ?? new THREE.Vector3();
    scale = (lengthPx * worldPerPx(reference)) / BOTTLE_HEIGHT;
    radius = BODY_RADIUS * scale;
  };

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  const rollEase = gsap.parseEase("sine.inOut");
  const moveEase = gsap.parseEase("power2.inOut");
  const tiltEase = gsap.parseEase("back.out(1.2)");
  const axis = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const spin = new THREE.Vector3();
  const tiltAxis = new THREE.Vector3();

  function render() {
    frame = 0;
    // Locked to the real scroll (no smoothing), so the bottle never lags behind
    // the page it rests on and nothing catches up after the scroll stops.
    const s = window.scrollY;
    const startAt = markScroll(props.start);
    const spot = standSpot();
    if (Number.isNaN(startAt) || !spot) return;

    // Phase 1, roll: lying on its side, the bottle rolls straight down the screen
    // (towards the viewer) from just above the window to its lowest line near the
    // bottom edge, landing as the Wine section's base line scrolls up to meet it.
    // Phase 2, stand up: riding up with the section, it hops, swings upright and
    // settles beside the glass.
    // Both phases are tied to fixed scroll values, so scrolling back plays them
    // in reverse exactly; nothing moves above the start.
    const lowest = vh - Math.min(40, vh * 0.05);
    const landAt = spot.stickAt - Math.max(0, lowest - spot.stuckY);
    const standEnd = Math.max(spot.stickAt, landAt + vh * 1.1);
    const t = gsap.utils.clamp(0, 1, (s - startAt) / Math.max(1, landAt - startAt));
    const u = reduceMotion ? 1 : gsap.utils.clamp(0, 1, (s - landAt) / Math.max(1, standEnd - landAt));
    const e = reduceMotion ? 1 : rollEase(t);

    const baseY = Math.min(spot.yAt(s), lowest);
    const lieX = gsap.utils.clamp(lengthPx / 2 + 12, Math.max(lengthPx / 2 + 12, vw - lengthPx / 2 - 12), spot.x);
    const from = floorAt(lieX, -lengthPx * 0.12);
    const land = floorAt(lieX, baseY);
    const stand = floorAt(spot.x, baseY);
    if (!from || !land || !stand) return;

    // Lying across the direction of travel, neck to the left, so standing up it
    // swings away from the glass on its right.
    direction.copy(land).sub(from).setY(0).normalize();
    axis.set(direction.z, 0, -direction.x);
    if (axis.x > 0) axis.negate();
    tiltAxis.crossVectors(UP, axis).normalize();

    // Rolling: the turn is the distance still to go on screen over the body's
    // on-screen radius, so it turns as far as it visibly travels (under two turns
    // on a desktop window) and is zero, label forward, on landing.
    const radiusPx = (lengthPx * BODY_RADIUS) / BOTTLE_HEIGHT;
    const remaining = (baseY + lengthPx * 0.12) * (1 - e);
    spin.crossVectors(UP, direction);
    const rollAngle = (Math.sign(spin.dot(axis)) * -remaining) / radiusPx;

    // Standing up: tilt from lying (90 degrees) to upright, overshooting a little and settling.
    const k = moveEase(u);
    const tilt = (Math.PI / 2) * (1 - tiltEase(u));
    lie.quaternion.setFromAxisAngle(tiltAxis, tilt);
    bottle.roll.rotation.y = u > 0 ? 0 : rollAngle;

    const height = BOTTLE_HEIGHT * scale;
    const hop = Math.sin(Math.PI * k) * height * 0.1;
    const point = u > 0 ? land.clone().lerp(stand, k) : from.clone().lerp(land, e);
    // Height of the centre so the lowest point of the tilted bottle just touches the floor.
    const lean = Math.abs(tilt);
    bottle.root.position.copy(point).y += (height / 2) * Math.cos(lean) + radius * Math.sin(lean) + hop;
    bottle.root.scale.setScalar(scale);

    // Shadow: flat on the floor, long while lying, round when standing, fainter mid-hop.
    const lying = Math.sin(Math.min(lean, Math.PI / 2));
    bottle.shadow.position.copy(point).y += 0.002;
    bottle.shadow.rotation.set(-Math.PI / 2, Math.atan2(-axis.z, axis.x), 0, "YXZ");
    bottle.shadow.scale.set(
      (radius * 3.2 + (height * 1.05 - radius * 3.2) * lying) / 1.6,
      (radius * 3.2 - radius * 0.2 * lying) / 1.6,
      1
    );
    bottle.shadowMaterial.opacity = 0.85 * (1 - 0.55 * Math.sin(Math.PI * k));
    bottle.shadow.visible = true;

    // The glass never moves on its own: it stands at its spot in the section and
    // scrolls with it, shown whenever that spot is on screen.
    const glassY = spot.yAt(s);
    const glassPoint = floorAt(spot.glassX, glassY);
    const glassTop = glassY - (lengthPx * GLASS_HEIGHT * GLASS_SCALE) / BOTTLE_HEIGHT;
    glass.root.visible = !!glassPoint && glassY > 0 && glassTop < vh;
    if (glassPoint) glass.root.position.copy(glassPoint);
    glass.root.scale.setScalar(scale * GLASS_SCALE);
    const poolPoint = floorAt((spot.x + spot.glassX) / 2, glassY);
    pool.visible = glass.root.visible && !!poolPoint;
    if (poolPoint) {
      const poolWidth = (spot.glassX - spot.x + lengthPx * 0.6) * worldPerPx(poolPoint);
      pool.position.copy(poolPoint).y += 0.001;
      pool.scale.set(poolWidth, poolWidth * 0.45, 1);
    }

    const screenY = (1 - point.clone().project(camera).y) * 0.5 * vh;
    const bottleVisible = (reduceMotion ? s >= landAt : s > startAt) && screenY > -lengthPx * 0.2;
    bottle.root.visible = bottle.shadow.visible = bottleVisible;
    const visible = bottleVisible || glass.root.visible;
    canvas.style.visibility = visible ? "visible" : "hidden";
    if (!visible) return;
    renderer.clear();
    renderer.render(glassScene, camera);
    renderer.clearDepth();
    renderer.render(scene, camera);
  }

  const resize = () => {
    measure();
    requestRender();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const onScroll = () => requestRender();
  window.addEventListener("scroll", onScroll, { passive: true });
  measure();
  requestRender();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    window.removeEventListener("scroll", onScroll);
    bottle.dispose();
    glass.dispose();
    pool.geometry.dispose();
    poolMaterial.dispose();
    poolTexture.dispose();
    envMap.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
