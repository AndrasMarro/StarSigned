// A tiny 3D engine on a 2D canvas: rotating camera, perspective, depth sorting.
// ponytail: canvas 2D is plenty for ~150 objects; switch to WebGL if scenes need thousands or textures.

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const FONT = getComputedStyle(document.documentElement).getPropertyValue('--sans') || 'sans-serif';
export const GLYPHS = "'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols',sans-serif";

/**
 * Mounts a draggable scene. draw(ctx, view) is called per frame; view.at([x,y,z]) projects a point
 * (world: x/y plane is the ground, z up) to {x, y, s, z} with s = pixels per unit, z = distance towards the viewer.
 */
export function mount(canvas, { draw, yaw = 0, pitch = 1.1, spin = 0.05, sway = 0, size = 1, distance = 4, minPitch = 0.15, maxPitch = 1.57, onTap }) {
  canvas._stop?.();
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, visible = false, raf = 0, last = 0, clock = 0, velocity = 0, drag = null, zoom = 1, pinch = 0;
  const fingers = new Map();
  const full = () => !!canvas.closest('dialog');
  const base = yaw;

  const view = { at([x, y, z]) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
    const up = y1 * cp + z * sp, depth = -y1 * sp + z * cp; // depth: towards the viewer
    const s = ((Math.min(w, h) / 2) * size * zoom * distance) / Math.max(0.2, distance - depth);
    return { x: w / 2 + x1 * s, y: h / 2 - up * s, s, z: depth };
  } };

  const paint = () => { if (!w || !h) return; ctx.clearRect(0, 0, w, h); draw(ctx, view, { w, h }); };
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!drag) {
      yaw += velocity * dt;
      velocity *= Math.exp(-2.5 * dt);
      if (!reduced.matches) { clock += dt; if (sway) yaw += (base + Math.sin(clock * 0.5) * sway - yaw) * Math.min(1, dt * 1.5); else yaw += spin * dt; }
    }
    paint();
    if (visible && (!reduced.matches || drag || Math.abs(velocity) > 0.01)) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const ro = new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (w) paint();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
  io.observe(canvas);

  const setZoom = (z) => { zoom = Math.max(0.6, Math.min(5, z)); if (!raf) paint(); };
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  // On a page, touch never grabs the scene, so scrolling always works; a tap opens full screen (see scene.js).
  // In full screen: one finger turns, two fingers zoom.
  const down = (e) => {
    if (e.pointerType !== 'mouse' && !full()) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    velocity = 0;
    if (fingers.size === 2) { pinch = spread() / zoom; drag = null; return; }
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 };
    run();
  };
  const move = (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) return setZoom(spread() / pinch);
    if (!drag) return;
    const px = e.clientX - drag.x, py = e.clientY - drag.y, dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    const dx = (px * 0.006) / Math.sqrt(zoom);
    yaw += dx;
    velocity = Math.max(-6, Math.min(6, dx / dt));
    pitch = Math.max(minPitch, Math.min(maxPitch, pitch - (py * 0.004) / Math.sqrt(zoom)));
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: drag.moved + Math.abs(px) + Math.abs(py) };
  };
  const up = (e) => {
    fingers.delete(e.pointerId);
    if (drag && e.type === 'pointerup' && drag.moved < 8 && onTap) { velocity = 0; const box = canvas.getBoundingClientRect(); onTap(e.clientX - box.left, e.clientY - box.top); }
    drag = null; run();
  };
  const wheel = (e) => { if (!full()) return; e.preventDefault(); setZoom(zoom * Math.exp(-e.deltaY * 0.0015)); };
  const key = (e) => {
    if (e.key === '+' || e.key === '-') return setZoom(zoom * (e.key === '+' ? 1.2 : 1 / 1.2));
    const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!d) return;
    e.preventDefault();
    yaw += d[0]; pitch = Math.max(minPitch, Math.min(maxPitch, pitch + d[1]));
    paint();
  };
  const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, wheel, keydown: key };
  for (const [k, f] of Object.entries(events)) canvas.addEventListener(k, f, { passive: false });
  canvas._zoom = (k) => setZoom(k ? zoom * k : 1);
  canvas._stop = () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); visible = false; for (const [k, f] of Object.entries(events)) canvas.removeEventListener(k, f); };
  return { repaint: () => w && paint(), turn(to) { yaw = to.yaw; pitch = to.pitch; velocity = 0; if (w) paint(); } };
}

/** Draws labels in the order given and skips any that would overlap an earlier one. */
export function labeler(ctx) {
  const taken = [], W = ctx.canvas.clientWidth;
  const label = (str, x, y, font, color, height = 13) => {
    ctx.font = font;
    const w = ctx.measureText(str).width / 2 + 4;
    if (x < 0 || x > W) return false;
    x = Math.max(w, Math.min(W - w, x)); // never cut off at the edge
    if (taken.some((t) => Math.abs(t.x - x) < t.w + w && Math.abs(t.y - y) < (t.h + height) / 2)) return false;
    taken.push({ x, y, w, h: height });
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    return true;
  };
  label.block = (x, y, r) => taken.push({ x, y, w: r, h: 2 * r }); // keeps labels off things
  return label;
}

/** A lit sphere: the bright side faces `light` (another projected point). */
export function sphere(ctx, p, r, light, [bright, dark]) {
  let lx = light.x - p.x, ly = light.y - p.y, lz = (light.z - p.z) * p.s;
  const n = Math.hypot(lx, ly, lz) || 1;
  lx /= n; ly /= n; lz /= n;
  const g = ctx.createRadialGradient(p.x + lx * r * 0.7, p.y + ly * r * 0.7, 0, p.x + lx * r * 0.3, p.y + ly * r * 0.3, r * (1.25 + 0.35 * lz));
  g.addColorStop(0, bright);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
}

export function glow(ctx, p, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'transparent');
  ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}
