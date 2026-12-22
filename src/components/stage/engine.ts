/**
 * 3D-Szene der Startseite: ein Steeldart-Board unter einem Lichtring.
 *
 * throwAt()/throwAim(): Würfe der Besucher, mit Flugbahn, Streuung und Wertung.
 *
 * Gerendert wird nur, wenn sich etwas bewegt; außerhalb des Sichtfelds ruht alles.
 */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {COLORS, R, RING_ART, SEGMENTS, scatter, scoreAt, type Point} from './board';

type Options = {
  reducedMotion: boolean;
};

type DartState = 'idle' | 'flying' | 'stuck' | 'leaving';
type Dart = {
  group: THREE.Group;
  state: DartState;
  t: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  rest: THREE.Quaternion;
  roll: number;
};

type Pose = {
  radius: number;
  yaw: number;
  pitch: number;
  /** Verschiebung der Bildmitte, als Anteil der Breite bzw. Höhe */
  sx: number;
  sy: number;
  /** Anteil der Höhe, den das Board füllen darf */
  fy: number;
};

/** Freier Streifen für das Board in Pixeln von oben; beside: rechts neben dem Text */
export type Zone = {top: number; bottom: number; beside: boolean};

const FOV = 30;
const FLIGHT_TIME = 0.4;
const Z = new THREE.Vector3(0, 0, 1);
const FONT = '"Sofia Sans Condensed Variable", "Arial Narrow", sans-serif';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ---------- Texturen ---------- */

function canvas2d(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d') as CanvasRenderingContext2D];
}

function faceTexture(size: number): THREE.CanvasTexture {
  const [c, g] = canvas2d(size, size);
  const s = size / 2 / R.board;
  g.translate(size / 2, size / 2);
  g.fillStyle = COLORS.black;
  g.fillRect(-size, -size, size * 2, size * 2);

  const wedge = (inner: number, outer: number, i: number, color: string) => {
    const a = ((i * 18 - 9 - 90) * Math.PI) / 180;
    const b = a + Math.PI / 10;
    g.beginPath();
    g.arc(0, 0, outer * s, a, b);
    g.arc(0, 0, inner * s, b, a, true);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  SEGMENTS.forEach((_, i) => {
    const dark = i % 2 === 0;
    wedge(R.outerBull, R.doubleIn, i, dark ? COLORS.black : COLORS.white);
    const ring = dark ? COLORS.red : COLORS.darkRed;
    wedge(R.trebleIn, R.trebleOut, i, ring);
    wedge(R.doubleIn, R.doubleOut, i, ring);
  });
  g.beginPath();
  g.arc(0, 0, R.outerBull * s, 0, 7);
  g.fillStyle = COLORS.darkRed;
  g.fill();
  g.beginPath();
  g.arc(0, 0, R.bull * s, 0, 7);
  g.fillStyle = COLORS.red;
  g.fill();

  // Sisalfasern: kurze helle und dunkle Punkte
  const n = size > 1024 ? 70000 : 26000;
  const px = size / 1024;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * R.board * s;
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,225,0.07)' : 'rgba(0,0,0,0.13)';
    g.fillRect(Math.cos(a) * r, Math.sin(a) * r, px * (0.8 + Math.random()), px * (0.8 + Math.random()));
  }

  // Zahlenring
  g.fillStyle = '#f4efe8';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${0.4 * s}px ${FONT}`;
  SEGMENTS.forEach((num, i) => {
    const deg = i * 18;
    g.save();
    g.rotate((deg * Math.PI) / 180);
    g.translate(0, -1.965 * s);
    if (deg > 95 && deg < 265) g.rotate(Math.PI);
    g.fillText(String(num), 0, 0.02 * s);
    g.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Ringförmiger Schein des Lichtrings an der Wand */
function haloTexture(): THREE.CanvasTexture {
  const [c, g] = canvas2d(512, 512);
  const grad = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  // Die Fläche ist so groß, dass der Lichtring bei 0.495 liegt
  grad.addColorStop(0.0, 'rgba(120,20,32,0)');
  grad.addColorStop(0.44, 'rgba(120,20,32,0)');
  grad.addColorStop(0.495, 'rgba(255,214,208,0.62)');
  grad.addColorStop(0.53, 'rgba(200,49,62,0.34)');
  grad.addColorStop(0.68, 'rgba(110,18,30,0.16)');
  grad.addColorStop(1, 'rgba(60,8,14,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Flight mit dem Stern vom Tussberch */
function flightTexture(bg: string, fg: string): THREE.CanvasTexture {
  const [c, g] = canvas2d(256, 128);
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = fg;
  g.translate(118, 62);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 17 : 42;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------- Dartpfeil: Spitze im Ursprung, Schaft entlang +z ---------- */

function dartParts() {
  const lathe = (pts: [number, number][], seg = 20) => {
    const geo = new THREE.LatheGeometry(
      pts.map(([r, z]) => new THREE.Vector2(r, z)),
      seg,
    );
    geo.rotateX(Math.PI / 2);
    return geo;
  };
  const tip = lathe([[0.0015, 0], [0.011, 0.06], [0.012, 0.36]], 10);

  const barrel: [number, number][] = [[0.012, 0.34], [0.03, 0.37], [0.037, 0.42]];
  for (let z = 0.44; z < 0.8; z += 0.026) {
    barrel.push([0.038, z], [0.038, z + 0.013], [0.031, z + 0.015], [0.031, z + 0.024]);
  }
  barrel.push([0.036, 0.83], [0.026, 0.86]);

  const shaft = lathe([[0.024, 0.85], [0.018, 0.9], [0.018, 1.15], [0.022, 1.17], [0.014, 1.5]], 12);

  // Standard-Flight, in der Ebene (Länge, Abstand von der Achse)
  const L = 0.46;
  const W = 0.215;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.012);
  shape.lineTo(0.12, W * 0.93);
  shape.quadraticCurveTo(0.14, W, 0.18, W);
  shape.lineTo(L - 0.03, W);
  shape.quadraticCurveTo(L, W, L, W - 0.04);
  shape.lineTo(L - 0.05, 0.012);
  const fins: THREE.BufferGeometry[] = [0, 1, 2, 3].map((k) => {
    const geo = new THREE.ShapeGeometry(shape, 6);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, 1 - pos.getX(i) / L, pos.getY(i) / W);
    const a = (k * Math.PI) / 2;
    const radial = new THREE.Vector3(Math.sin(a), Math.cos(a), 0);
    geo.applyMatrix4(
      new THREE.Matrix4().makeBasis(Z, radial, new THREE.Vector3().crossVectors(Z, radial)).setPosition(0, 0, 1.16),
    );
    geo.computeVertexNormals();
    return geo;
  });
  return {tip, barrel: lathe(barrel), shaft, fins};
}

/* ---------- Szene ---------- */

export class StageEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  private parts = dartParts();
  private userDarts: Dart[] = [];
  private flash: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private flashLife = 0;
  private shake = 0;
  private led: THREE.MeshBasicMaterial;
  private halo: THREE.MeshBasicMaterial;
  private spot: THREE.SpotLight;
  private fill: THREE.PointLight;
  private light = 0;
  private lightTime = -0.15;
  private cam = {px: 0, py: 0, intro: 1};
  private pointer = {x: 0, y: 0};
  private pose: Pose = {radius: 3.4, yaw: 0, pitch: 0, sx: 0, sy: 0, fy: 1};
  private zone: Zone | null = null;
  private w = 1;
  private h = 1;
  private raf = 0;
  private last = 0;
  private dirty = true;
  private running = false;
  private disposed = false;
  private next = 0;
  private raycaster = new THREE.Raycaster();
  private plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: Options,
  ) {
    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75));
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    this.scene.environmentIntensity = 0;
    room.dispose();
    pmrem.dispose();

    /* Board */
    const face = faceTexture(small ? 1024 : 2048);
    face.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const add = <T extends THREE.Object3D>(o: T, shadow = false): T => {
      o.receiveShadow = shadow;
      this.scene.add(o);
      return o;
    };
    add(
      new THREE.Mesh(
        new THREE.CircleGeometry(R.board, 96),
        new THREE.MeshStandardMaterial({map: face, roughness: 0.92, metalness: 0}),
      ),
      true,
    );
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(R.board, 0.03, 10, 120),
      new THREE.MeshStandardMaterial({color: 0x1a1a1a, metalness: 0.9, roughness: 0.35}),
    );
    add(rim);

    /* Spinne aus Draht */
    const wire = new THREE.MeshStandardMaterial({color: 0xd9d6d2, metalness: 1, roughness: 0.28});
    for (const r of [R.bull, R.outerBull, R.trebleIn, R.trebleOut, R.doubleIn, R.doubleOut]) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0065, 6, r < 0.3 ? 40 : 120), wire);
      t.position.z = 0.006;
      add(t);
    }
    const len = R.doubleOut - R.outerBull;
    const spokes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.009, len, 0.016), wire, 20);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 20; i++) {
      const a = ((i * 18 + 9) * Math.PI) / 180;
      const mid = R.outerBull + len / 2;
      m.makeRotationZ(-a).setPosition(Math.sin(a) * mid, Math.cos(a) * mid, 0.006);
      spokes.setMatrixAt(i, m);
    }
    add(spokes);

    /* Auffangring in Dunkelrot */
    const ringProfile = [
      [R.board + 0.03, -0.1],
      [R.board + 0.05, 0.1],
      [R.board + 0.1, 0.14],
      [R.surround - 0.05, 0.14],
      [R.surround, 0.09],
      [R.surround, -0.3],
    ].map(([r, z]) => new THREE.Vector2(r, z));
    const surroundGeo = new THREE.LatheGeometry(ringProfile, 128);
    surroundGeo.rotateX(Math.PI / 2);
    add(
      new THREE.Mesh(
        surroundGeo,
        new THREE.MeshStandardMaterial({color: 0x3f0810, roughness: 0.85, metalness: 0, side: THREE.DoubleSide}),
      ),
      true,
    );

    /* Schriftzug und Zeichen aus dem Vereinslogo, auf den Ring gedruckt */
    const art = new THREE.Mesh(
      new THREE.RingGeometry(R.board + 0.1, R.surround - 0.05, 128),
      new THREE.MeshStandardMaterial({transparent: true, roughness: 0.85, metalness: 0}),
    );
    art.position.z = 0.142;
    art.visible = false;
    add(art, true);
    this.loadRingArt(art, small ? 1536 : 2560);

    /* Lichtring */
    this.led = new THREE.MeshBasicMaterial({color: 0x000000, toneMapped: false});
    const led = new THREE.Mesh(new THREE.TorusGeometry(R.led, 0.032, 10, 160), this.led);
    led.position.z = 0.1;
    add(led);
    this.halo = new THREE.MeshBasicMaterial({
      map: haloTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry((2 * R.led) / 0.495, (2 * R.led) / 0.495), this.halo);
    halo.position.z = -0.32;
    add(halo);

    this.spot = new THREE.SpotLight(0xfff8f2, 0, 0, 0.62, 0.5, 0);
    this.spot.position.set(-1.8, 5, 6.2);
    this.spot.castShadow = true;
    this.spot.shadow.mapSize.setScalar(small ? 1024 : 2048);
    this.spot.shadow.camera.near = 3;
    this.spot.shadow.camera.far = 12;
    this.spot.shadow.bias = -0.0006;
    this.spot.shadow.radius = 3;
    add(this.spot);
    add(this.spot.target);
    this.fill = new THREE.PointLight(0xffd9d2, 0, 0, 0);
    this.fill.position.set(3.4, -2.4, 3.2);
    add(this.fill);

    this.flash = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    this.flash.position.z = 0.012;
    this.flash.visible = false;
    add(this.flash);

    /* Pfeile */
    const starTex = flightTexture('#c8313e', '#ffffff');
    for (let i = 0; i < 3; i++) this.userDarts.push(this.makeDart(starTex, 0x111111));

    this.resize();
    if (opts.reducedMotion) {
      this.lightTime = 2;
      this.cam.intro = 0;
    }
  }

  /** Der Ring erscheint, sobald die Datei da ist; ohne sie bleibt er schlicht rot */
  private loadRingArt(mesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshStandardMaterial>, size: number): void {
    const uv = mesh.geometry.attributes.uv;
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, 0.5 + pos.getX(i) / (2 * RING_ART.half), 0.5 + pos.getY(i) / (2 * RING_ART.half));
    }
    const img = new Image();
    img.onload = () => {
      if (this.disposed) return;
      const [c, g] = canvas2d(size, size);
      g.drawImage(img, 0, 0, size, size);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
      mesh.visible = true;
      this.dirty = true;
    };
    img.src = RING_ART.src;
  }

  private makeDart(tex: THREE.Texture, shaftColor: number): Dart {
    const group = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({color: 0xc9c6c2, metalness: 1, roughness: 0.26});
    const back = tex.clone();
    back.wrapS = THREE.RepeatWrapping;
    back.repeat.x = -1;
    back.needsUpdate = true;
    const front = new THREE.MeshStandardMaterial({map: back, roughness: 0.6, side: THREE.FrontSide});
    const rear = new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, side: THREE.BackSide});
    const shaft = new THREE.MeshStandardMaterial({color: shaftColor, roughness: 0.4});
    const meshes = [
      new THREE.Mesh(this.parts.tip, steel),
      new THREE.Mesh(this.parts.barrel, steel),
      new THREE.Mesh(this.parts.shaft, shaft),
      ...this.parts.fins.flatMap((f) => [new THREE.Mesh(f, front), new THREE.Mesh(f, rear)]),
    ];
    for (const mesh of meshes) {
      mesh.castShadow = true;
      group.add(mesh);
    }
    group.visible = false;
    this.scene.add(group);
    return {
      group,
      state: 'idle',
      t: 0,
      from: new THREE.Vector3(),
      to: new THREE.Vector3(),
      rest: new THREE.Quaternion(),
      roll: 0,
    };
  }

  /* ---------- Steuerung von außen ---------- */

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  setPointer(x: number, y: number): void {
    this.pointer.x = x;
    this.pointer.y = y;
    this.dirty = true;
  }

  /** Wurf auf eine Stelle im Bild; false, wenn sie neben dem Board liegt */
  throwAt(clientX: number, clientY: number): boolean {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const p = this.raycaster.ray.intersectPlane(this.plane, new THREE.Vector3());
    if (!p || Math.hypot(p.x, p.y) > R.surround) return false;
    return this.throwAim({x: p.x, y: p.y}, 0.055);
  }

  throwAim(aim: Point, sigma: number): boolean {
    if (this.userDarts.some((d) => d.state === 'flying')) return false;
    if (this.next === 3) this.clearDarts();
    const p = sigma ? scatter(aim, sigma) : aim;
    const r = Math.hypot(p.x, p.y);
    if (r > R.board - 0.08) {
      p.x *= (R.board - 0.08) / r;
      p.y *= (R.board - 0.08) / r;
    }
    const dart = this.userDarts[this.next];
    this.next += 1;
    this.launch(dart, p, (Math.random() - 0.5) * 0.9);
    return true;
  }

  clearDarts(): void {
    this.next = 0;
    this.userDarts.forEach((d) => d.state !== 'idle' && this.leave(d));
  }

  /* ---------- Pfeile ---------- */

  private launch(d: Dart, p: Point, roll: number): void {
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    d.from.copy(this.camera.position).addScaledVector(right, 0.7).add(new THREE.Vector3(0, -0.9, -0.6));
    d.to.set(p.x, p.y, -0.07);
    const tail = new THREE.Vector3((Math.random() - 0.5) * 0.12, 0.13 + Math.random() * 0.06, 1).normalize();
    d.rest.setFromUnitVectors(Z, tail);
    d.roll = roll;
    d.t = 0;
    d.state = 'flying';
    d.group.visible = true;
    d.group.scale.setScalar(1);
    if (this.opts.reducedMotion) d.t = FLIGHT_TIME;
    this.dirty = true;
  }

  private leave(d: Dart): void {
    if (d.state === 'leaving') return;
    d.state = 'leaving';
    d.t = 0;
    d.from.copy(d.group.position);
    this.dirty = true;
  }

  private stepDart(d: Dart, dt: number): boolean {
    if (d.state === 'idle') return false;
    if (d.state === 'stuck' && d.t > 1) return false;
    d.t += dt;
    const q = d.group.quaternion;
    const spin = new THREE.Quaternion().setFromAxisAngle(Z, d.roll);

    if (d.state === 'flying') {
      const t = Math.min(1, d.t / FLIGHT_TIME);
      const arc = 0.55;
      d.group.position.lerpVectors(d.from, d.to, t);
      d.group.position.y += arc * 4 * t * (1 - t) * 0.5;
      const v = new THREE.Vector3().subVectors(d.to, d.from);
      v.y += arc * 2 * (1 - 2 * t);
      const heading = new THREE.Quaternion().setFromUnitVectors(Z, v.negate().normalize());
      q.slerpQuaternions(heading, d.rest, t * t * t).multiply(spin);
      if (t >= 1) {
        d.state = 'stuck';
        d.t = 0;
        d.group.position.copy(d.to);
        this.impact(d);
      }
    }
    if (d.state === 'stuck') {
      const wobble = this.opts.reducedMotion ? 0 : 0.13 * Math.exp(-8 * d.t) * Math.sin(58 * d.t);
      q.copy(d.rest)
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0.2, 0).normalize(), wobble))
        .multiply(spin);
    }
    if (d.state === 'leaving') {
      // Erst aus dem Sisal lösen, dann fallen
      const t = d.t;
      d.group.position.set(d.from.x, d.from.y - 9 * t * t, d.from.z + Math.min(0.5, t * 2.4));
      if (t > 0.75 || this.opts.reducedMotion) {
        d.state = 'idle';
        d.group.visible = false;
      }
    }
    this.renderer.shadowMap.needsUpdate = true;
    return true;
  }

  private impact(d: Dart): void {
    const hit = scoreAt({x: d.to.x, y: d.to.y});
    const {inner, outer, index} = hit.field;
    if (outer > 0) {
      this.flash.geometry.dispose();
      this.flash.geometry =
        index === null
          ? new THREE.RingGeometry(inner, outer, 40)
          : new THREE.RingGeometry(inner, outer, 14, 1, Math.PI / 2 - ((index * 18 + 9) * Math.PI) / 180, Math.PI / 10);
      this.flash.visible = true;
      this.flashLife = 1;
    }
    this.shake = this.opts.reducedMotion ? 0 : 1;
  }

  /* ---------- Kamera ---------- */

  setZone(zone: Zone): void {
    this.zone = zone;
    this.resize();
  }

  resize(): void {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const {top, bottom, beside} = this.zone ?? {top: 0, bottom: h, beside: w > h};
    this.pose = {
      radius: beside ? 3.42 : 3.3,
      yaw: beside ? -0.42 : -0.2,
      pitch: beside ? 0.05 : 0.04,
      sx: beside ? 0.235 : 0,
      sy: 0.5 - (top + bottom) / 2 / h,
      fy: Math.max(0.15, (bottom - top) / h),
    };
    this.placeCamera();
    this.dirty = true;
  }

  private placeCamera(): void {
    const p = this.pose;
    const tan = Math.tan((FOV * Math.PI) / 360);
    // Freie Fläche für das Board: gestapelt oben über die ganze Breite, sonst rechts
    const fx = p.sx === 0 ? 0.98 : 0.54;
    const radius = p.radius * (1 + this.cam.intro * 0.35);
    const dist = Math.max(radius / (tan * p.fy), radius / (tan * (this.w / this.h) * fx));
    const yaw = p.yaw + this.cam.px * 0.16 - this.cam.intro * 0.5;
    const pitch = p.pitch - this.cam.py * 0.1;
    const s = this.shake > 0 ? Math.sin(this.shake * 40) * this.shake * this.shake * 0.012 : 0;
    this.camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist + s,
      Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    this.camera.lookAt(0, s, 0);
    this.camera.setViewOffset(this.w, this.h, -p.sx * this.w, p.sy * this.h, this.w, this.h);
    this.camera.updateMatrixWorld();
  }

  /* ---------- Schleife ---------- */

  private applyLight(dt: number): boolean {
    if (this.light === 1) return false;
    this.lightTime += dt;
    const t = this.lightTime;
    // Röhre zündet: zwei kurze Aussetzer, dann steht das Licht
    let v = 0;
    if (t > 0) v = t < 0.08 ? 0.5 : t < 0.16 ? 0.08 : t < 0.24 ? 0.8 : t < 0.32 ? 0.25 : clamp(0.5 + (t - 0.32) * 1.6, 0, 1);
    this.light = v;
    this.led.color.setRGB(v, v * 0.97, v * 0.94);
    this.halo.opacity = v;
    this.spot.intensity = v * 2.5;
    this.fill.intensity = v * 0.55;
    this.scene.environmentIntensity = v * 0.42;
    this.renderer.shadowMap.needsUpdate = true;
    return true;
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.2, (now - this.last) / 1000);
    this.last = now;

    let moving = this.applyLight(dt);
    const damp = (key: 'px' | 'py' | 'intro', to: number, speed: number) => {
      const diff = to - this.cam[key];
      if (Math.abs(diff) < 0.0004) {
        this.cam[key] = to;
        return;
      }
      this.cam[key] += this.opts.reducedMotion ? diff : diff * (1 - Math.exp(-speed * dt));
      moving = true;
    };
    damp('px', this.opts.reducedMotion ? 0 : this.pointer.x, 4);
    damp('py', this.opts.reducedMotion ? 0 : this.pointer.y, 4);
    if (this.lightTime > 0.2) damp('intro', 0, 2.6);

    for (const d of this.userDarts) moving = this.stepDart(d, dt) || moving;

    if (this.flashLife > 0) {
      this.flashLife = Math.max(0, this.flashLife - dt * 1.5);
      this.flash.material.opacity = this.flashLife * 0.75;
      this.flash.visible = this.flashLife > 0;
      moving = true;
    }
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 4);
      moving = true;
    }

    if (moving || this.dirty) {
      this.dirty = false;
      this.placeCamera();
      this.renderer.render(this.scene, this.camera);
    }
  };

  dispose(): void {
    this.disposed = true;
    this.stop();
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
