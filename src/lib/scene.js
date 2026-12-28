// Full screen for every 3D scene. The figure moves into a native <dialog>, which works on iPhones too
// (they have no Fullscreen API for elements) and brings focus handling, Escape and the Android back button.
import { SCENE } from './ui.js';

const ICON = {
  open: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
};
const button = (icon, label, cls) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.title = label;
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`;
  return b;
};

export function fullscreen(figure) {
  if (figure.dataset.ready) return;
  figure.dataset.ready = '1';
  const t = SCENE[document.documentElement.lang] ?? SCENE.en;
  const canvas = figure.querySelector('canvas');
  const open = button('open', t.open, 'scene-open');
  open.append(Object.assign(document.createElement('span'), { textContent: t.open }));
  figure.append(open);

  const show = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'scene-dialog';
    dialog.setAttribute('aria-label', canvas.getAttribute('aria-label') ?? t.open);
    const place = document.createComment('scene');
    figure.replaceWith(place);
    const tools = document.createElement('div');
    tools.className = 'scene-tools';
    const plus = button('plus', t.zoomIn, 'round'), minus = button('minus', t.zoomOut, 'round'), close = button('close', t.close, 'round');
    plus.onclick = () => canvas._zoom?.(1.3);
    minus.onclick = () => canvas._zoom?.(1 / 1.3);
    close.onclick = () => dialog.close();
    tools.append(plus, minus, close);
    const hint = Object.assign(document.createElement('p'), { className: 'scene-hint', textContent: matchMedia('(pointer: coarse)').matches ? t.touchHint : t.mouseHint });
    dialog.append(figure, tools, hint);
    document.body.append(dialog);
    // The back button closes full screen instead of leaving the page.
    const back = () => dialog.close();
    history.pushState({ scene: 1 }, '');
    addEventListener('popstate', back);
    dialog.addEventListener('close', () => {
      removeEventListener('popstate', back);
      if (history.state?.scene) history.back();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      canvas._zoom?.(0);
      place.replaceWith(figure);
      dialog.remove();
      open.focus({ preventScroll: true });
    });
    dialog.showModal();
    if (figure.matches('.wide') && innerHeight > innerWidth) requestAnimationFrame(() => canvas._zoom?.(1.6)); // tall screens: start closer to the inner planets
    close.focus();
    dialog.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); // hides the browser bars where possible
    dialog.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && dialog.open) dialog.close(); });
  };
  open.addEventListener('click', show);
  canvas.addEventListener('click', () => { if (!canvas.closest('dialog') && matchMedia('(pointer: coarse)').matches) show(); });
}

/** Runs start(canvas) once the figure comes close to the screen, and adds the full screen button. */
export function lazyScene(figure, start) {
  fullscreen(figure);
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    start(figure.querySelector('canvas'));
  }, { rootMargin: '300px' }).observe(figure);
}
