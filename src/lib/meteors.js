// A shooting star crosses the background now and then. Rare on purpose: every one to three minutes, also across page changes.
export function meteors() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wait = (from, spread) => { const due = Date.now() + from + Math.random() * spread; try { sessionStorage.setItem('meteor', due); } catch {} return due; };
  let due = 0;
  try { due = +sessionStorage.getItem('meteor'); } catch {}
  const next = () => setTimeout(fly, Math.max(5000, due - Date.now()));
  const fly = () => {
    if (!document.hidden) {
      const m = document.createElement('i');
      m.className = 'meteor';
      const left = Math.random() < 0.5; // direction
      m.style.cssText = `left:${10 + Math.random() * 80}vw;top:${Math.random() * 45}vh;--a:${left ? 180 - 20 - Math.random() * 25 : 20 + Math.random() * 25}deg;--l:${90 + Math.random() * 120}px;--t:${0.7 + Math.random() * 0.7}s`;
      m.addEventListener('animationend', () => m.remove());
      document.body.append(m);
    }
    due = wait(60000, 120000);
    next();
  };
  due ||= wait(15000, 45000);
  next();
}
