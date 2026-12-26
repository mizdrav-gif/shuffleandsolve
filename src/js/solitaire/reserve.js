// Inlined right after each solitaire table so the table has its final height before the game
// script runs and the page does not jump. It mirrors measure() and layout() in ui.js for the
// opening deal; a game in progress reuses the height saved with it.
export function reserve(table, p) {
  const width = table.clientWidth;
  try {
    const saved = JSON.parse(localStorage.getItem('ss-save-' + p.id));
    const wanted = Math.floor(+new URLSearchParams(location.search).get('game'));
    if (saved && saved.h && saved.w === width && (!wanted || wanted === saved.seed)) {
      table.style.height = saved.h + 'px';
      return;
    }
  } catch { /* private mode */ }
  const gap = Math.max(3, Math.min(14, Math.round(width * 0.011)));
  const pad = Math.max(6, gap);
  let cw = Math.floor((width - pad * 2 - gap * (p.cols - 1)) / p.cols);
  cw = Math.min(cw, p.cols >= 10 ? 88 : 104);
  if (p.step) cw = Math.min(cw, Math.floor((window.innerHeight * 0.8) / (p.tall * 1.42)));
  cw = Math.max(cw, 26);
  const ch = Math.round(cw * 1.42);
  const font = Math.round(cw * (cw < 58 ? 0.42 : 0.3));
  const up = Math.max(Math.round(ch * 0.27), Math.round(font * 1.3));
  const down = Math.max(4, Math.round(ch * 0.12));
  const top = pad + (p.rows ? p.rows * (ch + gap) + gap : 0);
  let height = pad;
  if (p.step) {
    height = pad + Math.round(p.peak * ch * p.step) + ch + gap * 2 + ch;
  } else {
    const limit = Math.max(Math.round(ch * 4.4), Math.round(window.innerHeight * 0.86) - top);
    for (const [ups, downs] of p.piles) {
      const total = ups * up + downs * down;
      const squeeze = total + ch > limit ? Math.max(0.3, (limit - ch) / total) : 1;
      height = Math.max(height, top + total * squeeze + ch);
    }
    if (p.bottom) height = Math.max(height, top + up * 4 + ch + gap * 3 + ch);
  }
  table.style.height = Math.max(Math.round(height + pad), Math.round(ch * (p.step || p.bottom ? 3.2 : 3.9))) + 'px';
}
