#!/usr/bin/env python3
"""
TapNext: print-ready CARD BACK with a QR code (for phones without NFC).
Each card gets its own QR that opens the same page as tapping it:
    https://YOUR-SITE/tap.html?c=<public_id>

Setup (once):   pip install pillow segno
Sample design:  python make_card_backs.py
All your cards: 1) In Supabase SQL Editor run:  select public_id from cards;
                2) Export the result as CSV (or paste the ids one per line into ids.txt)
                3) python make_card_backs.py --ids ids.txt
Output: PNG files in ./card-backs  (85.6 x 54 mm at 600 dpi, the standard card size).
Ask your card printer for their template: they may want bleed (about 3 mm) added.
"""
import argparse, os, re
from PIL import Image, ImageDraw, ImageFont
import segno

W, H = 2022, 1276                     # 85.6 x 54 mm @ 600 dpi
SILVER = (205, 207, 214)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def font(path, size):
    for p in (path, "DejaVuSans.ttf", "Arial.ttf"):
        try: return ImageFont.truetype(p, size)
        except OSError: pass
    return ImageFont.load_default()

def background():
    img = Image.new("RGB", (W, H), (9, 9, 11))
    px = ImageDraw.Draw(img)
    for y in range(H):                                    # soft top-left light
        v = int(22 * max(0, 1 - y / H))
        px.line([(0, y), (W, y)], fill=(9 + v, 9 + v, 11 + v))
    over = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(over)
    for i, a in enumerate((160, 95, 55)):                 # thin silver sweeps, like the front
        r = 1150 + i * 85
        for cx, cy in ((-330, -260), (W + 330, H + 260)):
            d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=SILVER + (a,), width=5 - i)
    return Image.alpha_composite(img.convert("RGBA"), over)

def nfc_icon(d, x, y, s):
    for i in range(3):                                    # three signal arcs
        r = s * (0.45 + 0.3 * i)
        d.arc((x - r, y - r, x + r, y + r), -42, 42, fill=SILVER, width=10)

def make(url, path, label):
    img = background(); d = ImageDraw.Draw(img)
    qr = segno.make(url, error="m", boost_error=False)
    n = len(qr.matrix) + 8                                # + quiet zone (4 modules each side)
    cell = 520 // n * 1
    qsize = cell * n
    panel = qsize + 0
    px0, py0 = W - 170 - panel, (H - panel) // 2
    d.rounded_rectangle((px0, py0, px0 + panel, py0 + panel), radius=46, fill="white")
    for r, row in enumerate(qr.matrix):
        for c, v in enumerate(row):
            if v:
                x = px0 + (c + 4) * cell; y = py0 + (r + 4) * cell
                d.rectangle((x, y, x + cell - 1, y + cell - 1), fill=(14, 14, 16))
    x0 = 170
    nfc_icon(d, x0 + 10, 420, 90)
    d.text((x0, 520), "Tap to open", font=font(FB, 92), fill="white")
    d.text((x0, 635), "your profile", font=font(FB, 92), fill="white")
    d.text((x0, 790), "No NFC on your phone?", font=font(FR, 48), fill=SILVER)
    d.text((x0, 855), "Scan the code with your camera.", font=font(FR, 48), fill=SILVER)
    d.text((x0, H - 190), re.sub(r"^https?://", "", url.split("/tap.html")[0]).rstrip("/"), font=font(FB, 44), fill=(150, 152, 160))
    img.convert("RGB").save(path, dpi=(600, 600))

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default="https://tapnext-sigma.vercel.app")
    ap.add_argument("--ids", help="text/CSV file with one card public_id per line")
    ap.add_argument("--out", default="card-backs")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    site = a.site.rstrip("/")
    if a.ids:
        ids = [re.split(r"[,;\s]", l.strip())[0] for l in open(a.ids) if l.strip()]
        ids = [i for i in ids if i.lower() != "public_id"]
        for i in ids: make(f"{site}/tap.html?c={i}", os.path.join(a.out, f"card-back-{i}.png"), i)
        print(f"Made {len(ids)} card backs in {a.out}/")
    else:
        make(f"{site}/", os.path.join(a.out, "card-back-sample.png"), "sample")
        print("Made the sample in", a.out)
