// The pop-up book itself. Every leaf hinges on one fold; every pop-up stays parallel to the page behind it,
// which is how a real 90 degree pop-up works. Nothing is drawn while nothing moves.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Piece, Spread } from "./scenes";

const W = 10, D = 6.4, TH = 0.05;
const HALF = Math.PI / 2;

export type Stage = { set: (p: number) => void; open: () => void; dispose: () => void };

export async function createStage(canvas: HTMLCanvasElement, SPREADS: Spread[], opts: { reduced: boolean; onReady: () => void }): Promise<Stage> {
  const N = SPREADS.length;
  performance.mark("book-start");
  await Promise.all([document.fonts.load('800 40px "Gabarito Variable"'), new Promise((r) => setTimeout(r, 0))]).catch(() => {});
  const small = innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  let dprCap = small ? 2 : 1.5;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 1, 80);
  scene.add(new THREE.HemisphereLight("#ffffff", "#eadfce", 2.35));
  const sun = new THREE.DirectionalLight("#fff6e6", 2.45);
  sun.position.set(-6, 13, 12); sun.target.position.set(0, 1, 2.4); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 1536);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -7, near: 3, far: 32 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  // paper grain, shared by everything
  const gc = document.createElement("canvas"); gc.width = gc.height = 128;
  { const g = gc.getContext("2d")!, im = g.createImageData(128, 128); for (let i = 0; i < im.data.length; i += 4) { const v = 243 + Math.random() * 12; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
  const grain = new THREE.CanvasTexture(gc); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(0.8, 0.8); grain.colorSpace = THREE.SRGBColorSpace;
  const paper = new THREE.MeshLambertMaterial({ vertexColors: true, map: grain });

  const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const edge = new THREE.Color("#fffaf0");
  const pieceGeo = (p: Piece) => {
    const parts = p.layers.map(({ s, c, z = 0, t = TH }) => {
      const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 18 }); g.translate(0, 0, z);
      const n = g.attributes.normal, col = new Float32Array(n.count * 3), k = new THREE.Color(c);
      for (let i = 0; i < n.count; i++) (Math.abs(n.getZ(i)) > 0.5 ? k : edge).toArray(col, i * 3);
      g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
    });
    const m = mergeGeometries(parts); parts.forEach((g) => g.dispose()); return m;
  };

  const book = new THREE.Group(); scene.add(book);
  const sheet = (w: number, d: number, t: number) => { const s = new THREE.Shape(), r = 0.22; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, d - r); s.quadraticCurveTo(w / 2, d, w / 2 - r, d); s.lineTo(-w / 2 + r, d); s.quadraticCurveTo(-w / 2, d, -w / 2, d - r); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -t); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / w + 0.5, ps.getY(i) / d); return g; };
  const face = new THREE.ShapeGeometry(new THREE.Shape([[-W / 2, 0], [W / 2, 0], [W / 2, D - 0.06], [-W / 2, D - 0.06]].map(([x, y]) => new THREE.Vector2(x * 0.994, y + 0.03))));
  { const uv = face.attributes.uv, ps = face.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / W + 0.5, ps.getY(i) / D); }
  const leafGeo = sheet(W, D, TH), white = new THREE.MeshLambertMaterial({ color: "#fffaf0" });
  const px = small ? 768 : 1024, py = Math.round((px * D) / W);

  // leaf j: its front is the wall of spread j-1, its back is the floor of spread j
  const leaves: THREE.Group[] = [];
  const mats: THREE.Material[] = [paper, white];
  const breathe = () => new Promise<void>((r) => setTimeout(r, 0)); // build in small steps so the page never locks up
  for (let j = 0; j <= N; j++) {
    await breathe();
    const g = new THREE.Group(), body = new THREE.Mesh(leafGeo, white); body.castShadow = body.receiveShadow = true; g.add(body);
    if (j > 0) { const m = new THREE.MeshLambertMaterial({ map: tex(px, py, SPREADS[j - 1].wall) }); mats.push(m); const f = new THREE.Mesh(face, m); f.position.z = 0.012; f.receiveShadow = true; g.add(f); }
    if (j < N) { const m = new THREE.MeshLambertMaterial({ map: tex(px, py, (c, w, h) => { c.translate(w, h); c.rotate(Math.PI); SPREADS[j].floor(c, w, h); }) }); mats.push(m); const f = new THREE.Mesh(face, m); f.rotation.y = Math.PI; f.position.z = -TH - 0.012; f.receiveShadow = true; g.add(f); }
    book.add(g); leaves.push(g);
  }
  // covers
  const coverGeo = sheet(W + 0.5, D + 0.28, 0.14), coverMat = new THREE.MeshLambertMaterial({ color: "#0f6e4c" }); mats.push(coverMat);
  const base = new THREE.Mesh(coverGeo, coverMat), lid = new THREE.Group(), lidBody = new THREE.Mesh(coverGeo, coverMat);
  [base, lidBody].forEach((m) => { m.castShadow = m.receiveShadow = true; }); base.receiveShadow = true;
  const art = new THREE.MeshLambertMaterial({ map: tex(1024, 655, (g, w, h) => {
    g.fillStyle = "#0f6e4c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffc22e"; g.lineWidth = 7; g.beginPath(); g.roundRect(36, 36, w - 72, h - 72, 26); g.stroke();
    const k = 3.3, ox = w / 2 - 50 * k, oy = 62; g.strokeStyle = "#f3d9a4"; g.lineWidth = 5 * k; g.lineCap = "round"; g.stroke(new Path2D(`M${ox + 50 * k} ${oy + 92 * k} L${ox + 50 * k} ${oy + 56 * k} M${ox + 50 * k} ${oy + 74 * k} L${ox + 32 * k} ${oy + 60 * k} M${ox + 50 * k} ${oy + 68 * k} L${ox + 68 * k} ${oy + 57 * k}`));
    ([[50, 18, 7, "#f2603f"], [36, 22, 6.5, "#ffc22e"], [64, 22, 6.5, "#3aa5e8"], [26, 32, 6, "#c3a5f0"], [43, 31, 6.5, "#5cb878"], [57, 31, 6.5, "#f2603f"], [74, 32, 6, "#ffc22e"], [20, 45, 5.5, "#3aa5e8"], [33, 43, 6, "#f2603f"], [50, 43, 7, "#ffc22e"], [67, 43, 6, "#c3a5f0"], [80, 45, 5.5, "#5cb878"], [27, 56, 5, "#ffc22e"], [40, 54, 5.5, "#3aa5e8"], [60, 54, 5.5, "#5cb878"], [73, 56, 5, "#f2603f"]] as [number, number, number, string][]).forEach(([x, y, r, c]) => { g.fillStyle = c; g.beginPath(); g.arc(ox + x * k, oy + y * k, r * k, 0, 7); g.fill(); });
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = '800 74px "Gabarito Variable", sans-serif'; g.fillText("Valencia Islamic School", w / 2, 478); g.fillStyle = "#ffc22e"; g.font = '700 42px "Gabarito Variable", sans-serif'; g.fillText("A school day", w / 2, 548);
  }) }); mats.push(art);
  const artMesh = new THREE.Mesh(face, art); artMesh.rotation.set(0, Math.PI, Math.PI); artMesh.position.set(0, D, -0.155); artMesh.receiveShadow = true;
  lid.add(lidBody, artMesh); book.add(base, lid);

  // pop-ups
  const pops: { g: THREE.Group; items: { o: THREE.Group; d: number; i: number; ph: number }[] }[] = [];
  for (const sp of SPREADS) {
    await breathe();
    const g = new THREE.Group(); book.add(g);
    pops.push({ g, items: sp.pieces.map((p, i) => {
      const o = new THREE.Group();
      if (p.layers.length) { const m = new THREE.Mesh(pieceGeo(p), paper); m.castShadow = m.receiveShadow = true; o.add(m); }
      p.prints?.forEach((r) => { const k = 150; const m = new THREE.MeshLambertMaterial({ map: tex(Math.round(r.w * k), Math.round(r.h * k), r.draw), transparent: true, alphaTest: 0.05 }); mats.push(m); const q = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), m); q.position.set(r.x, r.y, r.z ?? 0.1); q.receiveShadow = true; o.add(q); });
      o.position.x = p.x; g.add(o); return { o, d: p.d, i, ph: i * 1.7 };
    }) });
  }

  let cur = 0, target = 0, lidA = opts.reduced ? 1 : 0, opening = false, wob = 0, raf = 0, last = 0, seen = true, dead = false;
  const ptr = { x: 0, y: 0, cx: 0, cy: 0 };
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const back = (t: number) => { const c = 1.15; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  const pose = (now: number) => {
    const L = HALF * (0.0 + back(lidA));
    const A: number[] = [];
    for (let j = 0; j <= N; j++) A[j] = j === 0 ? 0 : Math.min(L, j < N ? HALF * (1 - ease(Math.min(1, Math.max(0, (cur - (j - 1) - 0.12) / 0.76)))) : L);
    leaves.forEach((g, j) => {
      const a = A[j], down = j < 1 ? 0 : 1 - a / HALF;
      // rotation.x of 0 is upright, 90 degrees is flat towards the reader
      g.rotation.x = HALF - a; g.position.set(0, down * j * 0.055 + (j === 0 ? 0.0 : 0), -(1 - down) * j * 0.055);
      const top = Math.floor(cur + 1e-4); g.visible = j >= top - 1 && j <= top + 3;
    });
    base.rotation.x = HALF; base.position.y = -0.155;
    lid.rotation.x = HALF - L; lid.position.z = -(N * 0.055 + 0.06) * Math.min(1, L / HALF); lid.position.y = 0.45 * (1 - Math.min(1, L / HALF));
    pops.forEach(({ g, items }, k) => {
      const f = A[k], w = A[k + 1];
      g.visible = w > 0.1 && f < HALF - 0.04;
      if (!g.visible) return;
      const y0 = leaves[k].position.y + TH + 0.02, z0 = leaves[k].position.z, sf = Math.sin(f), cf = Math.cos(f);
      for (const it of items) {
        const sway = wob ? Math.sin(now / 90 + it.ph) * wob * 0.09 : 0;
        // the paper thins while the page is nearly shut, so nothing pushes through it
        const thin = Math.max(0.04, Math.min(cf, Math.sin(w)));
        it.o.scale.z = thin;
        it.o.position.y = y0 * cf + it.d * sf; it.o.position.z = z0 + it.d * cf - (0.05 + 0.4 * thin) * sf;
        it.o.rotation.x = HALF - w + sway;
      }
    });
  };

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const r = Math.min(dprCap, devicePixelRatio || 1);
    if (canvas.width !== Math.floor(w * r) || canvas.height !== Math.floor(h * r)) { renderer.setPixelRatio(r); renderer.setSize(w, h, false); }
    cam.aspect = w / h; cam.updateProjectionMatrix(); wake();
  };
  const frame = () => {
    // fit the book's width or height, whichever is tighter
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), dist = Math.max((small ? 11.9 : 11.6) / 2 / (t * cam.aspect), (small ? 9 : 10.2) / 2 / t) + 3.4;
    const cy = small ? 2.3 : 2.65, yaw = -0.16 + ptr.cx * 0.13, pitch = 0.42 - ptr.cy * 0.07;
    cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, cy + Math.sin(pitch) * dist, 2.2 + Math.cos(yaw) * Math.cos(pitch) * dist);
    cam.lookAt(0, cy, 2.2);
  };
  let slow = 0, level = 0;
  const tick = (now: number) => {
    raf = 0; if (dead) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), gap = last ? now - last : 0; last = now;
    let busy = false, moved = false;
    if (opening && lidA < 1) { lidA = Math.min(1, lidA + dt / 1.5); busy = moved = true; }
    const dc = target - cur;
    if (Math.abs(dc) > 0.0008) { cur += opts.reduced ? dc : dc * (1 - Math.exp(-dt * 9)); busy = moved = true; } else if (cur !== target) { cur = target; moved = true; }
    if (wob > 0.01) { wob *= Math.exp(-dt * 3.2); busy = moved = true; } else if (wob) { wob = 0; moved = true; }
    const ex = ptr.x - ptr.cx, ey = ptr.y - ptr.cy;
    if (Math.abs(ex) + Math.abs(ey) > 0.002) { const k = 1 - Math.exp(-dt * 5); ptr.cx += ex * k; ptr.cy += ey * k; busy = true; }
    // slow device: first shadows wait until the page has settled, then the picture is drawn a little smaller
    if (gap > 30) { if (++slow > 14 && level < 3) { level++; slow = 0; if (level > 1) { dprCap = Math.max(0.75, Math.min(dprCap, devicePixelRatio || 1) - 0.25); size(); } } } else if (slow > 0) slow -= 0.25;
    pose(now); frame(); odd = !odd; if (moved || first) stale = true; if (stale && (first || !busy || (odd && !level))) { renderer.shadowMap.needsUpdate = true; stale = false; } first = false;
    renderer.render(scene, cam);
    if (busy && seen) wake(); else last = 0;
  };
  let stale = true, first = true , odd = false;
  const wake = () => { if (!raf && seen && !dead) raf = requestAnimationFrame(tick); };

  const onPtr = (e: PointerEvent) => { if (e.pointerType !== "mouse" || opts.reduced) return; ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; wake(); };
  const onTap = () => { if (!opts.reduced) { wob = 1; wake(); } };
  addEventListener("pointermove", onPtr, { passive: true }); canvas.addEventListener("click", onTap);
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(canvas);

  // upload every page and shape now, one spread at a time, so the first scroll does not stall
  size(); pose(0); frame();
  if (raf) { cancelAnimationFrame(raf); raf = 0; }
  // Show the first spread as soon as it is ready, then rehearse the rest in the gaps while the visitor reads.
  // Each rehearsal is drawn and the real picture is drawn over it before the browser shows either.
  // (An off-screen target would prepare a different version of each shader and stall the first scroll.)
  performance.mark("book-built");
  renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
  performance.mark("book-first");
  opts.onReady(); wake();
  const rest = () => new Promise<void>((r) => ("requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 60)));
  const rehearse = async () => {
    await new Promise((r) => setTimeout(r, opts.reduced ? 200 : 1700)); // let the book finish opening
    const gl = renderer.getContext(), px1 = new Uint8Array(4);
    for (let k = 0.5; k <= N - 1; k += 0.5) {
      await rest(); if (dead) return;
      if (opening && lidA < 1) continue;
      const c = cur;
      cur = k; pose(0); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1); // make the graphics chip finish now, not on the first scroll
      cur = c; pose(performance.now()); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
    }
    performance.mark("book-all");
  };
  void rehearse();

  return {
    set: (p) => { target = Math.min(N - 1, Math.max(0, p)); wake(); },
    open: () => { opening = true; wake(); },
    dispose: () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", onPtr); canvas.removeEventListener("click", onTap); scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); mats.forEach((m) => { (m as THREE.MeshLambertMaterial).map?.dispose(); m.dispose(); }); renderer.dispose(); },
  };
}
