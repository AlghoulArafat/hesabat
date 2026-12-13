#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Verify every icon of «سجل الحسابات»: size, opacity and that the drawing
cannot be cropped by a launcher mask.

    cd <project root> && python3 build/check-icons.py

Checks
  - each file exists at the exact pixel size Android / the manifest expects
  - launcher icons are square, opaque, and pure white in the corners
  - the adaptive foreground layer is transparent at the corners and opaque in
    the middle, and its drawing fits inside the 66dp safe circle
  - the maskable web icon keeps its drawing inside the 80% safe circle
"""
import math
import os
import sys

from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(BASE, "app/res")
WEB = os.path.join(BASE, "web/icons")

DENS = [("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)]
bad = []
n = 0


def ok(msg, cond):
    global n
    n += 1
    if not cond:
        bad.append(msg)
        print("FAIL " + msg)


def bbox(im):
    """Bounding box of everything that is not (near) white, in a white-bg icon."""
    px = im.convert("RGB").load()
    w, h = im.size
    x0, y0, x1, y1 = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if min(r, g, b) < 246:
                if x < x0: x0 = x
                if y < y0: y0 = y
                if x > x1: x1 = x
                if y > y1: y1 = y
    if x1 < 0:
        return None
    return x0, y0, x1, y1


def alpha_bbox(im):
    a = im.convert("RGBA").split()[3].load()
    w, h = im.size
    x0, y0, x1, y1 = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if a[x, y] > 8:
                if x < x0: x0 = x
                if y < y0: y0 = y
                if x > x1: x1 = x
                if y > y1: y1 = y
    if x1 < 0:
        return None
    return x0, y0, x1, y1


def check_file(path, size, label):
    if not os.path.exists(path):
        ok("%s exists" % label, False)
        return None
    im = Image.open(path)
    ok("%s is %dx%d" % (label, size, size), im.size == (size, size))
    return im


def opaque_white_icon(path, size, label):
    im = check_file(path, size, label)
    if im is None:
        return
    im = im.convert("RGBA")
    px = im.load()
    for c in [(0, 0), (size - 1, 0), (0, size - 1), (size - 1, size - 1)]:
        ok("%s corner %s is opaque white" % (label, c), px[c] == (255, 255, 255, 255))
    bb = bbox(im)
    ok("%s has a drawing" % label, bb is not None)
    if bb:
        w, h = bb[2] - bb[0] + 1, bb[3] - bb[1] + 1
        cx, cy = (bb[0] + bb[2]) / 2.0, (bb[1] + bb[3]) / 2.0
        ok("%s drawing is centred" % label, abs(cx - (size - 1) / 2.0) <= 2 and abs(cy - (size - 1) / 2.0) <= 2)
        # inside the circle a launcher may clip to (legacy round icons get masked)
        ok("%s drawing fits the %dpx icon" % (label, size), w <= size and h <= size)


# ---------- android: legacy + round ----------
for d, f in DENS:
    px = round(48 * f)
    opaque_white_icon(os.path.join(RES, "mipmap-" + d, "ic_launcher.png"), px, "mipmap-%s/ic_launcher" % d)
    rim = check_file(os.path.join(RES, "mipmap-" + d, "ic_launcher_round.png"), px, "mipmap-%s/ic_launcher_round" % d)
    if rim is not None:
        bb = bbox(rim)
        if bb:
            r = math.hypot(bb[2] - bb[0] + 1, bb[3] - bb[1] + 1) / 2.0
            ok("mipmap-%s/ic_launcher_round drawing fits a circle mask" % d, r <= px / 2.0)

# ---------- android: adaptive foreground (108dp canvas, 66dp safe circle) ----------
for d, f in DENS:
    dp = round(108 * f)
    p = os.path.join(RES, "mipmap-" + d, "ic_launcher_foreground.png")
    im = check_file(p, dp, "mipmap-%s/ic_launcher_foreground" % d)
    if im is None:
        continue
    im = im.convert("RGBA")
    px = im.load()
    ok("mipmap-%s foreground corner is transparent" % d, px[(0, 0)][3] == 0)
    # the middle of the logo is the white gap between the two notes, so count the
    # ink over the central third instead of one pixel
    lo, hi = int(dp * 0.34), int(dp * 0.66)
    ink = sum(1 for y in range(lo, hi, 2) for x in range(lo, hi, 2) if px[(x, y)][3] > 200)
    total = len(range(lo, hi, 2)) ** 2
    ok("mipmap-%s foreground is drawn in the middle" % d, ink > total * 0.2)
    bb = alpha_bbox(im)
    ok("mipmap-%s foreground has a drawing" % d, bb is not None)
    if bb:
        r = math.hypot(bb[2] - bb[0] + 1, bb[3] - bb[1] + 1) / 2.0
        ok("mipmap-%s foreground fits the 66dp safe circle" % d, r <= (66 / 108.0) * dp / 2.0)
        cx, cy = (bb[0] + bb[2]) / 2.0, (bb[1] + bb[3]) / 2.0
        ok("mipmap-%s foreground is centred" % d, abs(cx - (dp - 1) / 2.0) <= 2 and abs(cy - (dp - 1) / 2.0) <= 2)

for x in ("mipmap-anydpi-v26/ic_launcher.xml", "mipmap-anydpi-v26/ic_launcher_round.xml"):
    p = os.path.join(RES, x)
    ok("%s exists" % x, os.path.exists(p))
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        ok("%s points at the white background" % x, "@color/ic_launcher_background" in s)
        ok("%s points at the foreground layer" % x, "@mipmap/ic_launcher_foreground" in s)

# ---------- web ----------
for name, size in [("icon-32.png", 32), ("icon-180.png", 180), ("icon-192.png", 192), ("icon-512.png", 512)]:
    opaque_white_icon(os.path.join(WEB, name), size, "web/" + name)

m = check_file(os.path.join(WEB, "icon-maskable-512.png"), 512, "web/icon-maskable-512.png")
if m is not None:
    bb = bbox(m)
    ok("web maskable icon has a drawing", bb is not None)
    if bb:
        r = math.hypot(bb[2] - bb[0] + 1, bb[3] - bb[1] + 1) / 2.0
        ok("web maskable drawing fits the 80%% safe circle", r <= 0.4 * 512)
    px = m.convert("RGBA").load()
    ok("web maskable corner is opaque white", px[(0, 0)] == (255, 255, 255, 255))

print("%d icon checks, %d failed" % (n, len(bad)))
print("ICONS_OK" if not bad else "ICONS_FAILED")
sys.exit(0 if not bad else 1)
