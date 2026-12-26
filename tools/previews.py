"""Draws a WebP preview and a small thumbnail of page 1 of every PDF (run after pdfs.py).

Needs pdftoppm (poppler-utils) and Pillow.
"""
import glob
import os
import subprocess
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'img')
THUMB = os.path.join(OUT, 'thumb')
os.makedirs(THUMB, exist_ok=True)

count = 0
with tempfile.TemporaryDirectory() as tmp:
    for pdf in sorted(glob.glob(os.path.join(ROOT, 'public', 'pdf', '*.pdf'))):
        name = os.path.splitext(os.path.basename(pdf))[0]
        stem = os.path.join(tmp, name)
        # 100 dpi on US Letter gives 850 by 1100 pixels, the size build.mjs writes into the pages.
        subprocess.run(['pdftoppm', '-f', '1', '-singlefile', '-r', '100', '-png', pdf, stem], check=True)
        page = Image.open(stem + '.png').convert('L')
        page.save(os.path.join(OUT, f'{name}-printable.webp'), quality=82, method=6)
        page.resize((170, 220), Image.LANCZOS).save(os.path.join(THUMB, f'{name}.webp'), quality=82, method=6)
        count += 1
print(f'{count} previews')
