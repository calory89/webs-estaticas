"""Share cards (1200x630) for guides that have none yet, in the same style as the existing ones: the guide's own photo,
a dark gradient, the Sumba Secrets wordmark, a teal GUIDE pill, the English title in Fraunces and the domain.
Usage: python3 og_cards.py <missing.json> <outdir> [fonts dir]   (missing.json = list of names such as "guide-nyale-sumba")
Photos are the guide's hero photo (Wikimedia Commons, credited on the page) fetched through sumbasecrets.com/ph/."""
import json, sys, os, io, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FD = sys.argv[3] if len(sys.argv) > 3 else "/tmp/og"
F_TITLE = os.path.join(FD, "Fraunces-700.ttf"); F_BRAND = os.path.join(FD, "Fraunces-600.ttf")
F_INTER_B = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"; F_INTER_M = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
TEAL, GOLD, WHITE = (8, 111, 100), (239, 184, 84), (255, 255, 255)
W, H = 1200, 630

src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "worker.js")).read()
i = src.index("const D = ") + len("const D = ")
D, _ = json.JSONDecoder().raw_decode(src[i:])
G = {g["s"]: g for g in D["guides"]}

def hero_url(g):
    gal = D["gallery"].get(g["img"]) or []
    if gal: return "https://sumbasecrets.com/ph/1280/" + gal[0]["p"]
    return f"https://thesumbatimes.com/img/{g['img']}-1280.webp"

def fetch(u):
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (sumbasecrets og builder)"})
    return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert("RGB")

def cover(im):
    r = max(W / im.width, H / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))

def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

def card(name, g):
    im = cover(fetch(hero_url(g)))
    # gradient: light at the top for the wordmark, strong at the bottom for the title
    grad = Image.new("L", (1, H))
    for y in range(H):
        t = y / H; a = 70 * max(0, 1 - y / 160) if y < 160 else 0
        a = max(a, 0 if t < 0.38 else int(205 * ((t - 0.38) / 0.62) ** 1.15))
        grad.putpixel((0, y), min(225, int(a)))
    shade = Image.new("RGB", (W, H), (10, 18, 16)); im = Image.composite(shade, im, grad.resize((W, H)))
    fb = ImageFont.truetype(F_BRAND, 34)
    sh = Image.new("L", (W, H), 0); ImageDraw.Draw(sh).text((56, 46), "Sumba Secrets", font=fb, fill=150)  # soft shadow so the wordmark reads on bright skies
    im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, sh.filter(ImageFilter.GaussianBlur(7)))
    d = ImageDraw.Draw(im)
    d.text((56, 44), "Sumba", font=fb, fill=WHITE); d.text((56 + d.textlength("Sumba ", font=fb), 44), "Secrets", font=fb, fill=GOLD)
    title = g["en"]["t"]
    for size in (64, 58, 52, 46):
        ft = ImageFont.truetype(F_TITLE, size); lines = wrap(d, title, ft, W - 120)
        if len(lines) <= 3: break
    lh = int(size * 1.12); y_dom = H - 74; y0 = y_dom - 14 - lh * len(lines)
    fp = ImageFont.truetype(F_INTER_B, 22); pw = d.textlength("GUIDE", font=fp) + 36
    d.rounded_rectangle((56, y0 - 58, 56 + pw, y0 - 18), radius=20, fill=TEAL); d.text((56 + 18, y0 - 52), "GUIDE", font=fp, fill=WHITE)
    for k, ln in enumerate(lines): d.text((56, y0 + k * lh), ln, font=ft, fill=WHITE)
    d.text((56, y_dom), "sumbasecrets.com", font=ImageFont.truetype(F_INTER_M, 26), fill=WHITE)
    return im

if __name__ == "__main__":
    names = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); done = bad = 0
    for n in names:
        if not n.startswith("guide-"): continue
        g = G.get(n[6:])
        if not g or g.get("info"): continue
        try: card(n, g).save(os.path.join(out, n + ".jpg"), "JPEG", quality=82, optimize=True, progressive=True); done += 1
        except Exception as e: bad += 1; print("skip", n, e)
    print("cards", done, "failed", bad)
