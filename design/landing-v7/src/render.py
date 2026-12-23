#!/usr/bin/env python3
"""Velora v7 — make camera motion from stills (scroll-world chain, no video model).
Chain: dive_1, conn_1, dive_2, ... dive_6. Seam rule: conn_i frame 0 == dive_i last frame,
conn_i last frame == dive_{i+1} frame 0 (built from the same state functions, so identical).
usage: render.py <segment-name>   e.g. dive1 / conn1  (writes frames/<seg>/%04d.jpg)
"""
import sys, os, math
import numpy as np
from PIL import Image

W, H = 1920, 1080
FPS = 24
DIVE_N = 84   # 3.5 s
CONN_N = 40   # 1.67 s
ST = os.path.join(os.path.dirname(__file__), 'stills')
NAMES = ['brand', 'journal', 'dashboard', 'coach', 'vault', 'growth']   # chapter order: unveil, 01 ثبت, 02 تحلیل, 03 مربی, 04 امنیت, 05 رشد
# focus point of the wide still (normalised) the camera dives toward, and the wide zoom it reaches
FOCUS = {'brand': (0.50, 0.44), 'dashboard': (0.50, 0.42), 'journal': (0.48, 0.52),
         'coach': (0.50, 0.46), 'vault': (0.49, 0.50), 'growth': (0.58, 0.52)}
WIDE_END = 1.9      # wide still scale at the end of the push-in
INT_START, INT_END = 1.0, 1.22   # interior still scale range
XF0, XF1 = 0.46, 0.78            # crossfade window wide -> interior (match dissolve)

_cache = {}
def img(kind, name):
    k = (kind, name)
    if k not in _cache:
        _cache[k] = Image.open(os.path.join(ST, f'v7-{kind}-{name}.png')).convert('RGB')
        # unify numbering: s1..s6 / i1..i6 files carry an index
    return _cache[k]

def load(kind, idx):
    import glob
    name = NAMES[idx] if isinstance(idx, int) else idx
    p = glob.glob(os.path.join(ST, f'v7-{kind}?-{name}.png'))[0]
    k = p
    if k not in _cache:
        _cache[k] = Image.open(p).convert('RGB')
    return _cache[k]

def ease(x):  # smooth in-out (quintic-ish)
    x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)
def smooth(a, b, x):
    x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)

def view(im, scale, cx, cy, drift=(0, 0)):
    """crop a 16:9 window of size 1/scale centred at (cx,cy) (normalised), resized to W×H."""
    iw, ih = im.size
    vw = iw / scale; vh = vw * 9 / 16
    if vh > ih / scale: vh = ih / scale; vw = vh * 16 / 9
    x = cx * iw - vw / 2 + drift[0] * iw; y = cy * ih - vh / 2 + drift[1] * ih
    x = min(max(x, 0), iw - vw); y = min(max(y, 0), ih - vh)
    return np.asarray(im.resize((W, H), Image.LANCZOS, box=(x, y, x + vw, y + vh)), dtype=np.float32)

# vignette (constant, part of every frame so seams stay identical)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
_r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
VIG = (1 - 0.38 * np.clip((_r - 0.55) / 0.9, 0, 1) ** 1.6)[..., None]
GLOW = np.exp(-(_r ** 2) / 0.35)[..., None]           # centre bloom for the light flash
GOLD = np.array([255, 222, 150], np.float32)

UNVEIL_N = 132  # 5.5 s: covered -> silk sliding off -> revealed -> push into the emblem

def blurf(arr, rad):
    from PIL import ImageFilter
    if rad < 0.4: return arr
    return np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad)), dtype=np.float32)

def unveil_state(t):
    """scene 0 = the signature 'unveil' (reel-5 reference). t∈[0,1]; t=1 == dive_state(0,1)."""
    if t >= 0.5:
        return dive_state(0, (t - 0.5) / 0.5 * 0.999 + 0.0) if t < 1 else dive_state(0, 1.0)
    # 0..0.5: slow push-in 1.00 -> 1.0 (held), cloth slides: covered -> half -> revealed (wide)
    sc = 1.0
    a1 = smooth(0.10, 0.26, t); a2 = smooth(0.28, 0.44, t)
    C = view(load('u', 'covered'), sc, 0.5, 0.5)
    Hh = view(load('u', 'half'), sc, 0.5, 0.5)
    R = view(load('s', 0), sc, 0.5, 0.5)
    out = C * (1 - a1) + Hh * a1
    out = out * (1 - a2) + R * a2
    rad = 3.5 * (math.sin(math.pi * a1) + math.sin(math.pi * a2))
    return blurf(out, rad)

def dive_state(i, t):
    """frame of scene i's dive at t∈[0,1] (float array)."""
    name = NAMES[i]; fx, fy = FOCUS[name]
    e = ease(t)
    # wide push-in: scale 1 -> WIDE_END, pan from centre to focus; slight lateral drift = parallax feel
    s = 1.0 + (WIDE_END - 1.0) * e
    cx = 0.5 + (fx - 0.5) * e; cy = 0.5 + (fy - 0.5) * e
    a = smooth(XF0, XF1, t)
    out = None
    if a < 1:
        out = view(load('s', i), s, cx, cy, drift=(0.012 * math.sin(e * math.pi * 0.5), 0))
    if a > 0:
        # interior: starts slightly wider-feeling (1.0) and keeps pushing to INT_END by t=1
        u = smooth(XF0, 1.0, t)
        si = INT_START + (INT_END - INT_START) * u
        inn = view(load('i', i), si, 0.5, 0.5, drift=(-0.01 * (1 - u), 0))
        out = inn if out is None else out * (1 - a) + inn * a
    if 0 < a < 1:   # rack-focus dissolve: defocus through the match cut so it reads as a lens move
        from PIL import ImageFilter
        rad = 10 * math.sin(math.pi * a)
        if rad > 0.4:
            out = np.asarray(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad)), dtype=np.float32)
    return out

def finish(arr, flash=0.0):
    if flash > 0:
        arr = arr + (GOLD * GLOW * flash * 1.15) + 255 * flash * flash * 0.55
    arr = arr * VIG
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

def conn_state(i, u):
    """connector between scene i and i+1, u∈[0,1]. u=0 == dive_i(1); u=1 == dive_{i+1}(0)."""
    if u <= 0: return dive_state(i, 1.0), 0.0
    if u >= 1: return dive_state(i + 1, 0.0), 0.0
    # A: keep diving through the interior, accelerating (zoom-through) with a short zoom blur
    ua = smooth(0, 0.62, u)
    sA = INT_END * (1 + 1.4 * ua * ua)
    blur = [1.0, 1.035, 1.07] if 0.15 < u < 0.7 else [1.0]
    A = sum(view(load('i', i), sA * k, 0.5, 0.5) for k in blur) / len(blur)
    # B: next scene's wide arrives from a close framing and settles back to scale 1 (pull-back)
    ub = smooth(0.38, 1.0, u)
    eb = 1 - (1 - ub) ** 3
    sB = 1.0 + 0.6 * (1 - eb)
    nfx, nfy = FOCUS[NAMES[i + 1]]
    blurb = [1.0, 0.97, 0.94] if 0.38 < u < 0.8 else [1.0]
    cxb = 0.5 + (nfx - 0.5) * (1 - eb) * 0.5; cyb = 0.5 + (nfy - 0.5) * (1 - eb) * 0.5
    B = sum(view(load('s', i + 1), max(1.0, sB * k), cxb, cyb) for k in blurb) / len(blurb)
    m = smooth(0.40, 0.62, u)
    flash = math.sin(math.pi * smooth(0.18, 0.82, u)) ** 2 * 0.85
    return A * (1 - m) + B * m, flash

def render(seg):
    d = os.path.join(os.path.dirname(__file__), 'frames', seg); os.makedirs(d, exist_ok=True)
    if seg.startswith('dive'):
        i = int(seg[4:]) - 1
        if i == 0:
            for f in range(UNVEIL_N):
                finish(unveil_state(f / (UNVEIL_N - 1))).save(f'{d}/{f:04d}.jpg', quality=94)
            return
        for f in range(DIVE_N):
            finish(dive_state(i, f / (DIVE_N - 1))).save(f'{d}/{f:04d}.jpg', quality=94)
    else:
        i = int(seg[4:]) - 1
        for f in range(CONN_N):
            arr, fl = conn_state(i, f / (CONN_N - 1))
            finish(arr, fl).save(f'{d}/{f:04d}.jpg', quality=94)

if __name__ == '__main__':
    for s in sys.argv[1:]: render(s)
