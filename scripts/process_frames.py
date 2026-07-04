#!/usr/bin/env python3
"""Resize watch frames to web-friendly WebP and remove the corner AI watermark."""
import os, glob
from PIL import Image, ImageFilter

SRC = "assests/watch frames"
OUT = "app/public/frames"
TARGET_W = 1280
QUALITY = 74

os.makedirs(OUT, exist_ok=True)
files = sorted(glob.glob(os.path.join(SRC, "*.png")))
print(f"Processing {len(files)} frames -> {OUT}")

# Watermark sparkle sits bottom-right on plain background (full-res 1920x1080 coords)
WM = (1680, 840, 1890, 1010)

for i, f in enumerate(files, 1):
    im = Image.open(f).convert("RGB")
    # Erase watermark by smearing a heavy blur of the local corner patch back over it
    patch = im.crop(WM).filter(ImageFilter.GaussianBlur(28))
    im.paste(patch, (WM[0], WM[1]))
    # Resize
    h = int(im.height * TARGET_W / im.width)
    im = im.resize((TARGET_W, h), Image.LANCZOS)
    out = os.path.join(OUT, f"{i:04d}.webp")
    im.save(out, "WEBP", quality=QUALITY, method=6)
    if i % 30 == 0:
        print(f"  {i}/{len(files)}")

total = sum(os.path.getsize(os.path.join(OUT, x)) for x in os.listdir(OUT))
print(f"Done. Total {total/1024/1024:.1f} MB, avg {total/len(files)/1024:.0f} KB/frame")
