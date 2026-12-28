"""Maakt de app-iconen voor de webapp (zwart, tralies, oranje RtB)."""
from PIL import Image, ImageDraw, ImageFont
import pathlib
OUT = pathlib.Path(__file__).parent / "icons"
def icon(size, pad):
    im = Image.new("RGB", (size, size), "#151515"); d = ImageDraw.Draw(im); u = size/512
    for x in range(0, size, int(64*u)): d.rectangle([x+int(26*u), 0, x+int(38*u), size], fill="#262729")
    h = int(54*u)
    for i in range(-size, size*2, int(40*u)): d.polygon([(i, size-h), (i+int(20*u), size-h), (i+int(20*u)-h, size), (i-h, size)], fill="#f26b1d")
    f = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", int((300-pad*1.2)*u))
    t = "RtB"; b = d.textbbox((0, 0), t, font=f); w, hh = b[2]-b[0], b[3]-b[1]
    d.text(((size-w)/2-b[0], (size-h-hh)/2-b[1]), t, font=f, fill="#f26b1d", stroke_width=int(6*u), stroke_fill="#151515")
    return im
icon(192, 0).save(OUT/"icon-192.png"); icon(512, 0).save(OUT/"icon-512.png")
icon(512, 90).save(OUT/"maskable-512.png"); icon(180, 0).save(OUT/"apple-touch-icon.png")
print("iconen klaar")
