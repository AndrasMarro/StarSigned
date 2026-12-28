// A tiny 3D engine on a 2D canvas: rotating camera, perspective, depth sorting.
// ponytail: canvas 2D is plenty for ~150 objects; switch to WebGL if scenes need thousands or textures.

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const FONT = getComputedStyle(document.documentElement).getPropertyValue('--sans') || 'sans-serif';
export const GLYPHS = "'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols',sans-serif";

/**
 * Mounts a draggable scene. draw(ctx, view) is called per frame; view.at([x,y,z]) projects a point
 * (world: x/y plane is the ground, z up) to {x, y, s, z} with s = pixels per unit, z = distance towards the viewer.
 */
export function mount(canvas, { draw, yaw = 0, pitch = 1.1, spin = 0.05, sway = 0, size = 1, distance = 4 }) {
  canvas._stop?.();
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, visible = false, raf = 0, last = 0, clock = 0, velocity = 0, drag = null;
  const base = yaw;

  const view = { at([x, y, z]) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
    const up = y1 * cp + z * sp, depth = -y1 * sp + z * cp; // depth: towards the viewer
    const s = ((Math.min(w, h) / 2) * size * distance) / Math.max(0.2, distance - depth);
    return { x: w / 2 + x1 * s, y: h / 2 - up * s, s, z: depth };
  } };

  const paint = () => { ctx.clearRect(0, 0, w, h); draw(ctx, view, { w, h }); };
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

  // touch-action: pan-y in CSS keeps vertical page scrolling; horizontal drags turn the scene.
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; velocity = 0; canvas.setPointerCapture(e.pointerId); run(); };
  const move = (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.x) * 0.006, dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    yaw += dx;
    velocity = Math.max(-6, Math.min(6, dx / dt));
    pitch = Math.max(0.15, Math.min(1.57, pitch + (e.clientY - drag.y) * 0.004));
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const up = () => { drag = null; run(); };
  const key = (e) => {
    const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
    if (!d) return;
    e.preventDefault();
    yaw += d[0]; pitch = Math.max(0.15, Math.min(1.57, pitch + d[1]));
    paint();
  };
  const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, keydown: key };
  for (const [k, f] of Object.entries(events)) canvas.addEventListener(k, f);
  canvas._stop = () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); visible = false; for (const [k, f] of Object.entries(events)) canvas.removeEventListener(k, f); };
  return { repaint: () => w && paint() };
}

/** Draws labels in the order given and skips any that would overlap an earlier one. */
export function labeler(ctx) {
  const taken = [];
  return (str, x, y, font, color, height = 13) => {
    ctx.font = font;
    const w = ctx.measureText(str).width / 2 + 4;
    if (taken.some((t) => Math.abs(t.x - x) < t.w + w && Math.abs(t.y - y) < (t.h + height) / 2)) return false;
    taken.push({ x, y, w, h: height });
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    return true;
  };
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
