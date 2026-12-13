#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build every icon of «سجل الحسابات» from design/logo-1024.png.

Source art: two crossed banknotes with a big $, blue on a white background.
The white stays white (opaque) on every icon; the adaptive-icon foreground layer
is the art keyed out of its white background so the white background layer shows.

Run:  cd <project root> && python3 build/mkicons.py
"""
import math
import os
import numpy as np
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(BASE, "design/logo-1024.png")
RES = os.path.join(BASE, "app/res")
WEBICONS = os.path.join(BASE, "web/icons")

DENS = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
WHITE = (255, 255, 255, 255)


def load_art():
    """Crop the drawing out of its white canvas and key the white out."""
    im = Image.open(SRC).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    dark = a.min(axis=2) < 250
    ys, xs = dark.nonzero()
    pad = 4
    y0, y1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + 1 + pad)
    x0, x1 = max(0, xs.min() - pad), min(a.shape[1], xs.max() + 1 + pad)
    crop = a[y0:y1, x0:x1]
    mn = crop.min(axis=2)
    alpha = np.clip((255.0 - mn) / 22.0, 0.0, 1.0)
    af = alpha[..., None]
    fg = np.where(af > 0.004, (crop - 255.0 * (1.0 - af)) / np.maximum(af, 0.004), 0.0)
    fg = np.clip(fg, 0.0, 255.0)
    rgba = np.dstack([fg, alpha * 255.0]).round().astype(np.uint8)
    art = Image.fromarray(rgba, "RGBA")
    print("art %dx%d (aspect %.3f)" % (art.width, art.height, art.width / art.height))
    return art


def place(art, canvas, width=None, diag=None, bg=WHITE):
    """Centre the art on a canvas: either a bbox width or a bbox diagonal."""
    s = diag / math.hypot(art.width, art.height) if diag else width / art.width
    w, h = max(1, round(art.width * s)), max(1, round(art.height * s))
    a2 = art.resize((w, h), Image.LANCZOS)
    im = Image.new("RGBA", (canvas, canvas), bg)
    im.alpha_composite(a2, ((canvas - w) // 2, (canvas - h) // 2))
    return im


def save(im, path, opaque=True):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if opaque:
        bg = Image.new("RGBA", im.size, WHITE)
        bg.alpha_composite(im)
        im = bg
    im.save(path, "PNG", optimize=True)


def main():
    art = load_art()

    # ---------- android: legacy launcher + round + adaptive foreground ----------
    for d, f in DENS.items():
        px = round(48 * f)                       # legacy icon size: 48..192
        save(place(art, px, width=0.80 * px), os.path.join(RES, "mipmap-" + d, "ic_launcher.png"))
        save(place(art, px, diag=0.88 * px), os.path.join(RES, "mipmap-" + d, "ic_launcher_round.png"))
        dp = round(108 * f)                      # adaptive layer: 108dp
        # visible area is the central 72dp; a circle mask leaves a 66dp safe circle,
        # so the art's diagonal is kept just inside it -> never cropped.
        save(place(art, dp, diag=0.96 * (66 / 108) * dp, bg=(0, 0, 0, 0)),
             os.path.join(RES, "mipmap-" + d, "ic_launcher_foreground.png"), opaque=False)
        print("android %-7s legacy %3d  round %3d  foreground %3d" % (d, px, px, dp))

    # the 108dp composite, only used for the preview (full bleed, before masking)
    save(place(art, 432, diag=0.96 * (66 / 108) * 432), "/tmp/icon-preview-fullbleed.png")

    # ---------- web ----------
    save(place(art, 512, width=0.84 * 512), os.path.join(WEBICONS, "icon-512.png"))
    save(place(art, 192, width=0.84 * 192), os.path.join(WEBICONS, "icon-192.png"))
    save(place(art, 180, width=0.84 * 180), os.path.join(WEBICONS, "icon-180.png"))
    save(place(art, 32, width=0.92 * 32), os.path.join(WEBICONS, "icon-32.png"))
    # maskable: the safe zone is a circle of radius 40% of the image
    save(place(art, 512, diag=0.96 * 0.8 * 512), os.path.join(WEBICONS, "icon-maskable-512.png"))
    for n in ("icon-32.png", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"):
        p = os.path.join(WEBICONS, n)
        print("web %-20s %s %d B" % (n, Image.open(p).size, os.path.getsize(p)))


if __name__ == "__main__":
    main()
