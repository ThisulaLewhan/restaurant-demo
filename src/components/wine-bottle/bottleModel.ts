import * as THREE from "three";

/**
 * Procedural premium wine bottle for Three.js.
 *
 * The bottle is built around its long axis (local Y) and centred on the
 * origin, so callers can roll it by rotating `roll.rotation.y` and tilt or
 * move `root` freely. Units: the bottle is 3.1 tall (BOTTLE_HEIGHT).
 *
 * Parts: a thick-based glass shell with a punt, wine filled into the lower
 * neck with a meniscus, a wrapped paper label, a crimped foil capsule with a
 * gold band, and a soft contact shadow (`shadow`, kept out of the roll group).
 */

export const BOTTLE_HEIGHT = 3.1;
/** Radius of the body, the part that touches the floor when the bottle lies down. */
export const BODY_RADIUS = 0.42;
const BASE_Y = -BOTTLE_HEIGHT / 2;
const SEGMENTS = 128;

export interface BottleLabel {
  brand: string;
  title: string;
  detail: string;
}

/** Outer glass silhouette (radius, height) from the punt's apex up to the lip. */
function glassProfile() {
  const path = new THREE.Path();
  // Punt: a domed kick-up under the base, then the thick heel the bottle stands on.
  path.moveTo(0, 0.34);
  path.quadraticCurveTo(0.2, 0.33, 0.29, 0.05);
  path.quadraticCurveTo(0.31, 0, 0.35, 0);
  path.quadraticCurveTo(0.415, 0.004, 0.42, 0.09);
  // Body.
  path.lineTo(0.42, 1.92);
  // Rounded Bordeaux shoulder into the neck.
  path.bezierCurveTo(0.42, 2.2, 0.2, 2.26, 0.15, 2.48);
  path.quadraticCurveTo(0.128, 2.58, 0.126, 2.7);
  // Neck, then the bead (string ring) and lip.
  path.lineTo(0.122, 2.94);
  path.quadraticCurveTo(0.146, 2.95, 0.146, 2.99);
  path.lineTo(0.146, 3.06);
  path.quadraticCurveTo(0.145, 3.1, 0.12, 3.1);
  // Down into the mouth so the opening has a real rim.
  path.lineTo(0.098, 3.1);
  path.lineTo(0.096, 3.0);
  return path.getPoints(24).map((p) => new THREE.Vector2(p.x, p.y + BASE_Y));
}

/** Wine volume: sits on the punt, a wall's width inside the glass, filled into the lower neck. */
function wineProfile(fill: number) {
  const wall = 0.03;
  const path = new THREE.Path();
  path.moveTo(0, 0.4);
  path.quadraticCurveTo(0.2, 0.39, 0.27, 0.13);
  path.quadraticCurveTo(0.29, 0.08, 0.33, 0.075);
  path.quadraticCurveTo(0.39, 0.08, 0.42 - wall, 0.16);
  path.lineTo(0.42 - wall, 1.92);
  path.bezierCurveTo(0.42 - wall, 2.19, 0.2 - wall, 2.25, 0.15 - wall, 2.47);
  path.quadraticCurveTo(0.128 - wall, 2.58, 0.126 - wall, fill);
  const points = path.getPoints(20).filter((p) => p.y <= fill);
  const edge = points[points.length - 1].x;
  // Meniscus: the surface creeps up the glass at the wall, flat across the middle.
  points.push(new THREE.Vector2(edge, fill + 0.012), new THREE.Vector2(edge - 0.02, fill), new THREE.Vector2(0, fill));
  return points.map((p) => new THREE.Vector2(p.x, p.y + BASE_Y));
}

function noiseCanvas(size: number, scale: number, alpha = 255) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(size, size);
  // Smooth value noise: a coarse random grid, bilinearly sampled.
  const grid = Math.max(2, Math.round(size / scale));
  const cells = Array.from({ length: (grid + 1) * (grid + 1) }, () => Math.random());
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = (x / size) * grid;
      const gy = (y / size) * grid;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const fx = gx - x0;
      const fy = gy - y0;
      const at = (i: number, j: number) => cells[(j % (grid + 1)) * (grid + 1) + (i % (grid + 1))];
      const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
      const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
      const v = (top * (1 - fy) + bottom * fy) * 255;
      const i = (y * size + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
      image.data[i + 3] = alpha;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Ivory laid paper with burgundy type and gold rules. Middle of the canvas faces forward. */
function drawLabel(label: BottleLabel) {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const styles = getComputedStyle(document.body);
  const serif = styles.getPropertyValue("--font-cormorant").trim() || "Georgia, serif";
  const sans = styles.getPropertyValue("--font-dm-sans").trim() || "system-ui, sans-serif";

  const paper = ctx.createLinearGradient(0, 0, 0, H);
  paper.addColorStop(0, "#f3ead9");
  paper.addColorStop(1, "#e4d6bd");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  // Laid-paper texture: fine horizontal lines and grain.
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = "#6b5a3a";
  for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);
  ctx.globalAlpha = 1;
  const grain = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < grain.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    grain.data[i] += n;
    grain.data[i + 1] += n;
    grain.data[i + 2] += n;
  }
  ctx.putImageData(grain, 0, 0);

  const cx = W / 2;
  const burgundy = "#6a1220";
  const gold = "#a8814f";

  // Double frame on the front panel.
  ctx.strokeStyle = burgundy;
  ctx.lineWidth = 5;
  ctx.strokeRect(cx - 440, 70, 880, 884);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 420, 90, 840, 844);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = burgundy;
  ctx.font = `500 52px ${sans}`;
  ctx.letterSpacing = "22px";
  ctx.fillText(label.brand.toUpperCase(), cx + 11, 230);

  // Gold rule with a centred diamond.
  ctx.fillStyle = gold;
  ctx.fillRect(cx - 250, 318, 200, 3);
  ctx.fillRect(cx + 50, 318, 200, 3);
  ctx.beginPath();
  ctx.moveTo(cx, 300);
  ctx.lineTo(cx + 20, 320);
  ctx.lineTo(cx, 340);
  ctx.lineTo(cx - 20, 320);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#3a0a10";
  ctx.letterSpacing = "0px";
  ctx.font = `italic 500 200px ${serif}`;
  ctx.fillText(label.title, cx, 520);

  ctx.fillStyle = burgundy;
  ctx.font = `500 34px ${sans}`;
  ctx.letterSpacing = "14px";
  ctx.fillText(label.detail.toUpperCase(), cx + 7, 740);

  ctx.fillStyle = gold;
  ctx.fillRect(cx - 60, 830, 120, 3);

  // Burgundy bands along the edges, wrapping round to the back.
  ctx.fillStyle = "#4a0c14";
  ctx.fillRect(0, 0, W, 26);
  ctx.fillRect(0, H - 26, W, 26);
  ctx.fillStyle = gold;
  ctx.fillRect(0, 30, W, 3);
  ctx.fillRect(0, H - 33, W, 3);

  return canvas;
}

/** Fine vertical crimp lines for the foil capsule. */
function drawCrimp() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  for (let x = 0; x < 512; x += 4) {
    const v = 110 + Math.random() * 60;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 2, 64);
    ctx.fillStyle = "rgb(150,150,150)";
    ctx.fillRect(x + 2, 0, 2, 64);
  }
  return canvas;
}

export function drawShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.9)");
  g.addColorStop(0.4, "rgba(0,0,0,0.45)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

/**
 * Studio lighting for reflections: tall softboxes either side give the
 * vertical edge highlights of a product photograph, a top panel lights the
 * shoulder, and a dim card behind adds a glow through the glass. All neutral
 * white, so no orange tint on the glass.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0a0a");
  const box = new THREE.BoxGeometry(1, 1, 1);
  const panels: THREE.MeshBasicMaterial[] = [];
  const panel = (color: string, intensity: number, size: [number, number, number], pos: [number, number, number]) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });
    panels.push(material);
    const mesh = new THREE.Mesh(box, material);
    mesh.scale.set(...size);
    mesh.position.set(...pos);
    scene.add(mesh);
  };
  panel("#ffffff", 16, [0.7, 8, 0.1], [-4.5, 0.5, 2.5]);
  panel("#ffffff", 10, [0.45, 8, 0.1], [4.5, 0.5, 1.5]);
  panel("#ffffff", 5, [4, 0.2, 3], [0, 5, 0]);
  panel("#ffffff", 0.5, [6, 4, 0.1], [0, 0, -6]);
  panel("#2a2624", 1, [30, 0.1, 30], [0, -4, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.02).texture;
  pmrem.dispose();
  box.dispose();
  panels.forEach((m) => m.dispose());
  return texture;
}

export function createBottle(label: BottleLabel) {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
    geometries.push(g);
    materials.push(m);
    return new THREE.Mesh(g, m);
  };
  const canvasTexture = (canvas: HTMLCanvasElement, srgb = false) => {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    textures.push(t);
    return t;
  };

  // Faint waviness in the glass: low-frequency bumps, as in moulded bottles.
  const ripple = canvasTexture(noiseCanvas(256, 24));
  ripple.wrapS = ripple.wrapT = THREE.RepeatWrapping;
  ripple.repeat.set(3, 2);

  const glass = mesh(
    new THREE.LatheGeometry(glassProfile(), SEGMENTS),
    new THREE.MeshPhysicalMaterial({
      color: "#6aa47c",
      metalness: 0,
      roughness: 0.035,
      transmission: 1,
      thickness: 0.5,
      ior: 1.52,
      attenuationColor: "#0f3a1f",
      attenuationDistance: 2.4,
      specularIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      bumpMap: ripple,
      bumpScale: 0.6,
      envMapIntensity: 1.25,
    })
  );
  glass.renderOrder = 2;

  // Wine stays opaque so it shows through the glass's transmission pass; the
  // clearcoat gives the liquid its own highlight, separate from the glass's.
  const wine = mesh(
    new THREE.LatheGeometry(wineProfile(2.62), SEGMENTS),
    new THREE.MeshPhysicalMaterial({
      color: "#5c0b19",
      roughness: 0.12,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      sheen: 0.5,
      sheenColor: "#8f1424",
      sheenRoughness: 0.4,
      envMapIntensity: 0.8,
    })
  );

  const labelCanvas = drawLabel(label);
  const labelMap = canvasTexture(labelCanvas, true);
  const labelBump = canvasTexture(noiseCanvas(512, 3));
  labelBump.wrapS = labelBump.wrapT = THREE.RepeatWrapping;
  labelBump.repeat.set(4, 2);
  // Follows the body's curvature: a cylinder a hair outside the glass, wrapping 230 degrees.
  const labelArc = Math.PI * 1.28;
  const labelMesh = mesh(
    new THREE.CylinderGeometry(0.4235, 0.4235, 1.02, SEGMENTS, 1, true, -labelArc / 2, labelArc),
    new THREE.MeshStandardMaterial({
      map: labelMap,
      bumpMap: labelBump,
      bumpScale: 0.4,
      roughness: 0.82,
      metalness: 0,
    })
  );
  labelMesh.position.y = BASE_Y + 1.0;

  const crimp = canvasTexture(drawCrimp());
  crimp.wrapS = THREE.RepeatWrapping;
  crimp.repeat.set(3, 1);
  const capsuleMaterial = new THREE.MeshPhysicalMaterial({
    color: "#7a1828",
    metalness: 0.8,
    roughness: 0.26,
    roughnessMap: crimp,
    bumpMap: crimp,
    bumpScale: 0.5,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  });
  const lathe = (path: THREE.Path, divisions: number) =>
    new THREE.LatheGeometry(
      path.getPoints(divisions).map((p) => new THREE.Vector2(p.x, p.y + BASE_Y)),
      SEGMENTS
    );
  // The foil capsule in two parts, as when a bottle is opened: the long sleeve
  // down the neck stays on the bottle, and the head over the lip comes off.
  const sleevePath = new THREE.Path();
  sleevePath.moveTo(0.132, 2.62);
  sleevePath.lineTo(0.13, 2.9);
  const capsule = mesh(lathe(sleevePath, 4), capsuleMaterial);
  const headPath = new THREE.Path();
  headPath.moveTo(0.13, 2.9);
  headPath.lineTo(0.13, 2.93);
  headPath.quadraticCurveTo(0.153, 2.94, 0.153, 2.99);
  headPath.lineTo(0.153, 3.08);
  headPath.quadraticCurveTo(0.152, 3.115, 0.12, 3.115);
  headPath.lineTo(0, 3.118);
  const capHead = mesh(lathe(headPath, 10), capsuleMaterial);
  const band = mesh(
    new THREE.CylinderGeometry(0.1345, 0.1335, 0.035, SEGMENTS, 1, true),
    new THREE.MeshStandardMaterial({ color: "#c49b61", metalness: 1, roughness: 0.22 })
  );
  band.position.y = BASE_Y + 2.68;

  // The cap: only the capsule's head, in the bottle's own coordinates, so it
  // can be lifted off and put back. The sleeve and gold band stay on the neck.
  const cap = new THREE.Group();
  cap.add(capHead);

  const roll = new THREE.Group();
  roll.add(wine, labelMesh, capsule, band, cap, glass);

  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: canvasTexture(drawShadow()),
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const shadow = mesh(new THREE.PlaneGeometry(1.6, 1.6), shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = BASE_Y - 0.04;
  shadow.scale.set(1.1, 0.5, 1);

  const root = new THREE.Group();
  root.add(roll, shadow);

  return {
    root,
    roll,
    cap,
    shadow,
    shadowMaterial,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
