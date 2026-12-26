"""Turns build/print.json into the printable PDFs in public/pdf/ (run after build.mjs)."""
import json
import math
import os

from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'public', 'pdf')
W, H = letter
MARGIN = 40
SITE = 'shuffleandsolve.com'
SHAPES = {4: (2, 2), 6: (3, 2), 9: (3, 3)}

pdfmetrics.registerFont(TTFont('Atk', os.path.join(HERE, 'fonts', 'atkinson-regular.ttf')))
pdfmetrics.registerFont(TTFont('AtkB', os.path.join(HERE, 'fonts', 'atkinson-bold.ttf')))


def new_canvas(name, title):
    c = canvas.Canvas(os.path.join(OUT, name), pagesize=letter, invariant=1, pageCompression=1)
    c.setTitle(title)
    c.setAuthor('Shuffle & Solve')
    c.setSubject(f'Printable puzzles from {SITE}')
    return c


def footer(c):
    c.setFont('Atk', 9)
    c.setFillGray(0.4)
    c.drawCentredString(W / 2, 24, SITE)
    c.setFillGray(0)


def heading(c, text, size=23):
    while pdfmetrics.stringWidth(text, 'AtkB', size) > W - 2 * MARGIN:
        size -= 1
    c.setFont('AtkB', size)
    c.drawCentredString(W / 2, H - MARGIN - size * 0.7, text)


def nice(word):
    return ' '.join(part[:1].upper() + part[1:] for part in word.split())


def letters_grid(c, puzzle, x, y, side, answers=False):
    """Draw a word search grid with its lower left corner at (x, y)."""
    n = puzzle['size']
    cell = side / n
    centre = lambda r, col: (x + (col + 0.5) * cell, y + side - (r + 0.5) * cell)
    if answers:
        c.saveState()
        c.setStrokeGray(0.45)
        c.setStrokeAlpha(0.35)
        c.setLineCap(1)
        c.setLineWidth(cell * 0.76)
        for w in puzzle['placed']:
            a = centre(w['r'], w['c'])
            b = centre(w['r'] + w['dr'] * (w['n'] - 1), w['c'] + w['dc'] * (w['n'] - 1))
            c.line(*a, *b)
        c.restoreState()
    size = cell * 0.66
    c.setFont('AtkB', size)
    for r, row in enumerate(puzzle['grid']):
        for col, ch in enumerate(row):
            cx, cy = centre(r, col)
            c.drawCentredString(cx, cy - size * 0.34, ch)
    c.setLineWidth(1.4)
    c.roundRect(x - 4, y - 4, side + 8, side + 8, 8)


def word_search(job):
    c = new_canvas(job['file'], f"{job['title']} (printable)")
    total = len(job['puzzles'])
    for number, p in enumerate(job['puzzles'], 1):
        heading(c, job['title'])
        c.setFont('Atk', 11)
        top = H - MARGIN - 40
        c.drawString(MARGIN, top, 'Name: ____________________')
        c.drawString(MARGIN + 210, top, 'Date: ____________')
        c.drawRightString(W - MARGIN, top, f'Puzzle {number} of {total}')
        words = sorted((w['text'] for w in p['placed']), key=str.lower)
        columns = 3 if job['large'] else 4
        size = 16 if job['large'] else 12.5
        widest = max(pdfmetrics.stringWidth(nice(w), 'Atk', size) for w in words)
        while widest > (W - 2 * MARGIN) / columns - 12 and size > 9:
            size -= 0.5
            widest = max(pdfmetrics.stringWidth(nice(w), 'Atk', size) for w in words)
        rows = math.ceil(len(words) / columns)
        line = size * 1.42
        words_height = rows * line + 20
        side = min(W - 2 * MARGIN - 8, top - 22 - words_height - 40)
        grid_y = top - 20 - side
        letters_grid(c, p, (W - side) / 2, grid_y, side)
        c.setFont('Atk', size)
        col_width = (W - 2 * MARGIN) / columns
        start = grid_y - 24 - size
        for i, word in enumerate(words):
            col, row = divmod(i, rows)
            c.drawString(MARGIN + col * col_width + 6, start - row * line, nice(word))
        footer(c)
        c.showPage()
    heading(c, f"{job['title']}: answer key", 18)
    side = 232
    spots = [(MARGIN + 14, H - 90 - side), (W - MARGIN - 14 - side, H - 90 - side), ((W - side) / 2, H - 130 - 2 * side)]
    for number, (p, (x, y)) in enumerate(zip(job['puzzles'], spots), 1):
        letters_grid(c, p, x, y, side, answers=True)
        c.setFont('Atk', 11)
        c.drawCentredString(x + side / 2, y - 18, f'Puzzle {number}')
    footer(c)
    c.save()


def number_grid(c, digits, n, x, y, side):
    bw, bh = SHAPES[n]
    cell = side / n
    for i in range(n + 1):
        c.setLineWidth(max(1.6, cell * 0.06) if i % bw == 0 else 0.5)
        c.line(x + i * cell, y, x + i * cell, y + side)
        c.setLineWidth(max(1.6, cell * 0.06) if i % bh == 0 else 0.5)
        c.line(x, y + side - i * cell, x + side, y + side - i * cell)
    size = cell * 0.62
    c.setFont('AtkB', size)
    for i, d in enumerate(digits):
        if d != '0':
            r, col = divmod(i, n)
            c.drawCentredString(x + (col + 0.5) * cell, y + side - (r + 0.5) * cell - size * 0.34, d)


def solve(puzzle, n):
    bw, bh = SHAPES[n]
    g = [int(ch) for ch in puzzle]

    def options(i):
        r, col = divmod(i, n)
        used = {g[r * n + k] for k in range(n)} | {g[k * n + col] for k in range(n)}
        br, bc = r // bh * bh, col // bw * bw
        used |= {g[(br + a) * n + bc + b] for a in range(bh) for b in range(bw)}
        return [d for d in range(1, n + 1) if d not in used]

    def step():
        best, choices = -1, None
        for i, v in enumerate(g):
            if not v:
                o = options(i)
                if choices is None or len(o) < len(choices):
                    best, choices = i, o
                    if len(o) < 2:
                        break
        if best < 0:
            return True
        for d in choices:
            g[best] = d
            if step():
                return True
        g[best] = 0
        return False

    if not step():
        raise ValueError('unsolvable sudoku ' + puzzle)
    return ''.join(map(str, g))


def sudoku(job):
    n, per = job['n'], job['perPage']
    title = f"{job['label']} sudoku" if n == 9 else job['label']
    title = title.replace('Sudoku for kids, ', 'Sudoku for Kids ')
    if n == 9:
        level = job['level'].capitalize()
        title = f'{level} Sudoku' + (' (Large Print)' if per == 1 else '')
    c = new_canvas(job['file'], f'{title} (printable)')
    if per == 1:
        side, spots = 500, [((W - 500) / 2, 130)]
    else:
        side = 244
        spots = [(MARGIN + 8, 432), (W - MARGIN - 8 - side, 432), (MARGIN + 8, 118), (W - MARGIN - 8 - side, 118)]
    puzzles = job['puzzles']
    for start in range(0, len(puzzles), per):
        heading(c, title)
        for k, puzzle in enumerate(puzzles[start:start + per]):
            x, y = spots[k]
            number_grid(c, puzzle, n, x, y, side)
            c.setFont('Atk', 11)
            c.drawCentredString(x + side / 2, y - 18, f'Puzzle {start + k + 1}')
        footer(c)
        c.showPage()
    small = 144
    for start in range(0, len(puzzles), 12):
        heading(c, 'Answers', 18)
        for k, puzzle in enumerate(puzzles[start:start + 12]):
            row, col = divmod(k, 3)
            x = (W - 3 * small - 72) / 2 + col * (small + 36)
            y = H - 80 - small - row * (small + 24)
            number_grid(c, solve(puzzle, n), n, x, y, small)
            c.setFont('Atk', 9)
            c.drawCentredString(x + small / 2, y - 12, f'Puzzle {start + k + 1}')
        footer(c)
        c.showPage()
    c.save()


def main():
    with open(os.path.join(ROOT, 'build', 'print.json'), encoding='utf-8') as f:
        jobs = json.load(f)
    os.makedirs(OUT, exist_ok=True)
    for job in jobs['wordsearch']:
        word_search(job)
    for job in jobs['sudoku']:
        sudoku(job)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f'{len(os.listdir(OUT))} PDFs, {total / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
