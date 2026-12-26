import { thermalWave } from './lib/thermal-wave.js';
import { createAsciiReveal, asciiSkeletonHTML, animateSkeletons, SKELETON_CSS } from './lib/ascii-reveal.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Runs fn(true) when an element comes into view and fn(false) when it leaves
const watch = (el, fn, at = .35) => new IntersectionObserver(e => fn(e.at(-1).isIntersecting), { threshold: at }).observe(el);

// ---- the name, in heat
try {
  // on phones the name sits higher, clear of the box below it
  const small = matchMedia('(max-width: 760px)'), place = () => small.matches ? { x: .5, y: .385, width: .86, height: .56 } : { x: .5, y: .46, width: .9, height: .7 };
  const name = thermalWave($('name'), { text: 'quan', preset: 'pollen', fontFamily: 'Bagel', fontWeight: 400, uppercase: false, letterSpacing: -.03, melt: .8, softness: .45, seed: 4, speed: .8, warp: 1.6, fit: place() });
  small.addEventListener('change', () => name.set({ fit: place() }));
  let wait;
  $('word').addEventListener('input', e => { clearTimeout(wait); wait = setTimeout(() => name.set({ text: e.target.value.trim() || 'quan' }), 220); });
} catch (e) { console.warn(e); }

// ---- the library section. On wide screens it holds still while you scroll: each preview slides up over the one before it,
// and the name, text and buttons follow. Phones show the libraries one after the other.
const phone = matchMedia('(max-width: 760px)'), track = $('track'), libs = [...document.querySelectorAll('.lib')], picks = [...document.querySelectorAll('.list button')], shown = [];
const seen = libs.map((_, i) => i ? 0 : 1); // how much of each preview has slid in, 0 to 1
const live = i => phone.matches || (seen[i] > .02 && !(seen[i + 1] > .98));
{
  let now = 0, at = -1;
  const span = () => track.offsetHeight - track.firstElementChild.offsetHeight;
  const goal = () => Math.max(0, Math.min(1, (parseFloat(getComputedStyle(track.firstElementChild).top) - track.getBoundingClientRect().top) / span()));
  const draw = p => libs.forEach((l, i) => {
    if (!i) return;
    const x = Math.max(0, Math.min(1, (p * libs.length - i + .36) / .72)), k = calm ? +(x >= .5) : x * x * (3 - 2 * x);
    if (seen[i] <= .02 && k > .02) shown[i]?.();
    seen[i] = k; l.querySelector('.cover').style.setProperty('--cut', `${(1 - k) * 100}%`);
  });
  const name = () => {
    const n = seen.findLastIndex(k => k >= .5); if (n === now) return; now = n;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); libs.forEach((l, i) => l.classList.toggle('on', i === n));
  };
  const run = () => {
    requestAnimationFrame(run); if (phone.matches || !span()) return;
    const g = goal(); if (Math.abs(g - at) < .0005) return;
    at = at < 0 || calm ? g : at + (g - at) * .16; draw(at); name();
  };
  run();
  // a click on a name scrolls to its place
  picks.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: scrollY + track.getBoundingClientRect().top - parseFloat(getComputedStyle(track.firstElementChild).top) + span() * (i ? (i + .55) / libs.length : 0), behavior: calm ? 'auto' : 'smooth' })));
}

// ---- Thermal Wave: the heat travels, the source circles, the letters breathe, and the word changes
try {
  const looks = [['HOT', 'infrared', 'flow'], ['LOUD', 'acid', 'rings'], ['COLD', 'ice', 'swirl'], ['MELT', 'iron', 'flames'], ['WAVE', 'sonar', 'ripple']];
  const look = ([text, preset, pattern]) => ({ text, preset, pattern, variant: 'filled', textHeat: 1, origin: null });
  const heat = thermalWave($('heat'), { ...look(looks[0]), fontFamily: 'Bagel', fontWeight: 400, letterSpacing: -.02, seed: 7, speed: 1.15, warp: 1.9, scale: 1.25, melt: 1.3, softness: .55, cursorHeat: .9, fit: { x: .5, y: .5, width: .84, height: .66 } });
  let i = 0, on = false, since = 0, last = 0;
  const next = () => { heat.set(look(looks[++i % looks.length])); since = performance.now(); };
  watch($('hot'), v => on = v);
  $('hot').addEventListener('click', next);
  if (!calm) (function run(ms) {
    requestAnimationFrame(run); if (!on || !live(0) || ms - last < 30) return; last = ms;
    if (ms - since > 3600) next();
    const t = ms / 1000, moves = /rings|swirl/.test(looks[i % looks.length][2]);
    heat.set({ melt: 1.25 + .65 * Math.sin(t * 1.7), backgroundHeat: .46 + .16 * Math.sin(t * .9), ...(moves && { origin: { x: .5 + .22 * Math.cos(t * .8), y: .5 + .2 * Math.sin(t * 1.1) } }) });
  })(0);
} catch (e) { console.warn(e); }

// ---- ASCII Reveal: four small pieces of interface, each with its own loader and reveal
try {
  await Promise.all([...document.querySelectorAll('#board img')].map(i => i.decode().catch(() => {})));
  const sleep = ms => new Promise(r => setTimeout(r, ms)), board = $('board');
  const css = document.createElement('style'); css.textContent = SKELETON_CSS; document.head.append(css);
  const uis = [...board.querySelectorAll('.ui')].map((el, n) => {
    const wait = el.querySelector('.wait'), fx = createAsciiReveal(el.querySelector('.real'), { preset: 'dither', duration: 'cinematic', speed: 1.3, lazy: false });
    // data-wait lists the parts of the loader: 2 for two lines of text, or a number of rows for a picture
    const lines = i => asciiSkeletonHTML({ lines: 2, widths: ['78%', '55%'], seed: n * 9 + i, css: false });
    const parts = el.dataset.wait.split(',');
    wait.innerHTML = parts.map((p, i) => p === '2' ? lines(i) : `<div class="bit">${asciiSkeletonHTML({ rows: +p, seed: n * 9 + i, css: false })}</div>`).join('');
    animateSkeletons(wait);
    let busy = false;
    const play = async (e, hold = 900) => {
      if (busy) return; busy = true;
      const at = e?.clientX ? { x: e.clientX, y: e.clientY } : 'top-left';
      await fx.hide(e ? { origin: at } : { instant: true }); el.classList.add('off'); await sleep(hold);
      el.classList.remove('off'); await fx.reveal({ origin: at }); busy = false;
    };
    el.addEventListener('click', e => { if (!e.target.closest('button') && !calm) play(e, 650); });
    return play;
  });
  const box = $('ascii'); let on = false;
  const all = first => uis.forEach((play, i) => setTimeout(() => play(first ? null : { }, 900 + i * 260), first ? 0 : i * 160));
  shown[1] = () => { if (!calm) all(true); };
  let met = false; watch(box, v => on = v, 0); watch(box, v => { if (v && phone.matches && !met) { met = true; shown[1](); } }, .25);
  let touched = 0; board.addEventListener('pointermove', () => touched = Date.now());
  if (!calm) setInterval(() => on && live(1) && !document.hidden && Date.now() - touched > 4000 && all(false), 9000);

  // the small buttons answer when you press them
  board.querySelectorAll('[data-on]').forEach(b => { const off = b.textContent; b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.textContent = v ? b.dataset.on : off; }); });
  const pl = board.querySelector('.play'), bar = board.querySelector('.track'), icon = pl.querySelector('path'); let at = .32, tm;
  pl.addEventListener('click', () => {
    const v = pl.getAttribute('aria-pressed') !== 'true'; pl.setAttribute('aria-pressed', v); icon.setAttribute('d', v ? 'M5 4h4v12H5zM11 4h4v12h-4z' : 'M6 4l11 6-11 6z');
    clearInterval(tm); if (v) tm = setInterval(() => bar.style.setProperty('--at', at = (at + .002) % 1), 100);
  });

  // the background: a soft gradient wave with characters drifting over it. The same wave fills the weather card.
  const sea = document.createElement('canvas'); sea.style.opacity = 0; box.prepend(sea); // it has to be on the page for the effect to know its size
  const soft = $('soft'), sg = soft.getContext('2d');
  const wave = thermalWave(sea, { text: '', palette: ['#8b7bff', '#b39cff', '#ff9bd2', '#ff9a5c', '#ffe9b8'], pattern: 'flow', speed: 1, warp: 1, scale: .75, backgroundHeat: .5, grain: .015, seed: 12, paused: true });
  const cv = $('drift'), g = cv.getContext('2d'), ramp = ' ·:░▒▓', CW = 11, CH = 17; let tiles = [], W, H, D, px = -999, py = -999, last = 0;
  const size = () => {
    D = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W * D; cv.height = H * D;
    tiles = [...ramp].map((c, i) => { const t = document.createElement('canvas'); t.width = CW * D; t.height = CH * D; const q = t.getContext('2d'); q.scale(D, D); q.font = `${CH - 2}px ui-monospace,Menlo,Consolas,monospace`; q.fillStyle = ['', '#ffffffa0', '#ffffffb8', '#ffffff66', '#ffffff80', '#ffffff99'][i]; q.textBaseline = 'top'; if (i) q.fillText(c, 0, 0); return t; });
    paint(last);
  };
  const paint = t => {
    const f = wave.frameAt(t + 4, 1, 360, 310); g.imageSmoothingQuality = 'high'; g.drawImage(f, 0, 0, cv.width, cv.height);
    sg.drawImage(f, 200, 20, 150, 94, 0, 0, soft.width, soft.height);
    for (let y = 0, r = 0; y < H; y += CH, r++) for (let x = 0; x < W; x += CW) {
      const u = x / 130, v = y / 120, bend = Math.sin(v * 1.3 + t * .35) * 1.2 + Math.sin(u * .8 - t * .22) * .9;
      let k = Math.sin(u * 1.1 + bend + t * .5) * .5 + Math.sin(v * 1.7 - bend * .8 - t * .3) * .5;
      const d = Math.hypot(x - px, y - py); if (d < 130) k += (1 - d / 130) * 1.3;
      const n = Math.max(0, Math.min(5, Math.round((k + .25) * 4.2))); if (n) g.drawImage(tiles[n], x * D, y * D);
    }
  };
  new ResizeObserver(size).observe(box);
  box.addEventListener('pointermove', e => { const q = box.getBoundingClientRect(); px = e.clientX - q.left; py = e.clientY - q.top; if (!calm) { board.style.setProperty('--mx', px / W * 2 - 1); board.style.setProperty('--my', py / H * 2 - 1); } });
  box.addEventListener('pointerleave', () => { px = py = -999; board.style.setProperty('--mx', 0); board.style.setProperty('--my', 0); });
  if (!calm) (function run(ms) { requestAnimationFrame(run); if (!on || !live(1) || ms / 1000 - last < 1 / 32) return; paint(last = ms / 1000); })(0);
} catch (e) { console.warn(e); }

// ---- the coffee, stirred by the same heat
try {
  thermalWave($('coffee'), { text: '', palette: ['#2a1007', '#5a2a12', '#8c4a20', '#c98b52', '#f6e3c4'], pattern: 'swirl', backgroundHeat: .42, cursorHeat: 1, warp: 1.1, scale: 1.1, speed: .5, grain: .02, origin: { x: .5, y: .5 } });
} catch (e) { console.warn(e); }

// ---- the coffee sheet: slides up after a moment, steps aside at the coffee section, and stays closed once closed
{
  const sheet = $('sheet'); let ready = false, near = false, shut = false;
  try { shut = sessionStorage.getItem('sheet') === 'shut'; } catch {}
  const show = () => { sheet.classList.toggle('up', ready && !near && !shut); document.documentElement.style.setProperty('--dock', shut ? '28px' : '94px'); }; // the library section keeps clear of the sheet
  new IntersectionObserver(e => { near = e.at(-1).isIntersecting || e.at(-1).boundingClientRect.top < 0; show(); }).observe($('support'));
  setTimeout(() => { ready = true; show(); }, 1600);
  $('shut').addEventListener('click', () => { shut = true; show(); try { sessionStorage.setItem('sheet', 'shut'); } catch {} });
}
