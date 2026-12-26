// Printable sheets built in the page, so they work without a PDF viewer.
export function puzzleSvg(puzzle, answers) {
  const n = puzzle.size;
  let marks = '';
  if (answers) {
    marks = puzzle.placed.map((p) => {
      const len = p.letters.length - 1;
      return `<line x1="${p.c + 0.5}" y1="${p.r + 0.5}" x2="${p.c + p.dc * len + 0.5}" y2="${p.r + p.dr * len + 0.5}" stroke="#777" stroke-width="0.78" stroke-linecap="round" opacity="0.35"/>`;
    }).join('');
  }
  const letters = puzzle.grid.map((row, r) => row.map((ch, c) => `<text x="${c + 0.5}" y="${r + 0.73}">${ch}</text>`).join('')).join('');
  return `<svg class="sheet-grid" viewBox="-0.15 -0.15 ${n + 0.3} ${n + 0.3}" xmlns="http://www.w3.org/2000/svg">`
    + `<rect x="-0.1" y="-0.1" width="${n + 0.2}" height="${n + 0.2}" fill="none" stroke="#000" stroke-width="0.04"/>${marks}`
    + `<g font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="0.66" font-weight="700" text-anchor="middle" fill="#000">${letters}</g></svg>`;
}

export function printArea(html) {
  let area = document.getElementById('print-area');
  if (!area) {
    area = document.createElement('div');
    area.id = 'print-area';
    document.body.append(area);
  }
  area.innerHTML = html;
  document.documentElement.classList.add('printing');
  const done = () => {
    document.documentElement.classList.remove('printing');
    area.textContent = '';
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 30);
}
