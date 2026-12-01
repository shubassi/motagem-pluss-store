"""Creates web-sized WebP copies next to each original product photo (originals are never touched).
public/products/<p>/<brand>.jpg  ->  public/products/<p>/w480/<brand>.webp and w960/<brand>.webp
Run locally after adding photos: python3 scripts/thumbs.py"""
import glob, os
from PIL import Image
for src in glob.glob("public/products/*/*.jpg"):
    d, name = os.path.split(src)
    base = os.path.splitext(name)[0]
    with Image.open(src) as im:
        im = im.convert("RGB")
        for w in (480, 960):
            out = os.path.join(d, f"w{w}", base + ".webp")
            if os.path.exists(out):
                continue
            os.makedirs(os.path.dirname(out), exist_ok=True)
            r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            r.save(out, "WEBP", quality=82, method=6)
