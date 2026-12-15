"""Phone opening: one HD still and its coloured-pencil drawing.

The still is the film's first frame (public/film/hd/f_0001.jpg), cut to the upright slice a portrait phone
shows (x 45%..88% of the frame) and enlarged to 1570x2048 with Lanczos and a light sharpen. The drawing is
derived from that same photo (the recipe of invest-haramain-partners/film/render_film.py), so every line sits
on exactly the same pixels: the phone's shader (src/lib/sketchReveal.js) washes the colour in from the Green
Dome outward as the reader scrolls. App.jsx PHONE_SLICE must match X0/X1.
Run: npm run film:phone
"""
import os

import cv2
import numpy as np

X0, X1 = 0.45, 0.88
os.makedirs('public/film/phone', exist_ok=True)
im = cv2.imread('public/film/hd/f_0001.jpg')
h, w = im.shape[:2]
a, b = round(w * X0 / 16) * 16, round(w * X1 / 16) * 16
cut = im[:, a:b]
H = 2048
W = round(cut.shape[1] * H / h / 2) * 2
big = cv2.resize(cut, (W, H), interpolation=cv2.INTER_LANCZOS4)
blur = cv2.GaussianBlur(big, (0, 0), 1.2)
photo = cv2.addWeighted(big, 1.35, blur, -0.35, 0)
cv2.imwrite('public/film/phone/photo.webp', photo, [cv2.IMWRITE_WEBP_QUALITY, 84])

# ---------- pencil drawing derived from the photo ----------
real = photo.astype(np.float32) / 255.0
rng = np.random.default_rng(7)
gray = cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
gray_s = cv2.GaussianBlur(gray, (0, 0), 1.3)
inv_blur = cv2.GaussianBlur(1.0 - gray_s, (0, 0), 8)
dodge = np.clip(gray_s / np.maximum(1.0 - inv_blur, 1e-3), 0, 1)
edges = cv2.Canny(cv2.GaussianBlur(photo, (0, 0), 1.0), 30, 90).astype(np.float32) / 255.0
edges = cv2.GaussianBlur(edges, (0, 0), 0.9)
line = np.clip(dodge * (1 - 0.8 * edges), 0, 1) ** 1.9
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
hatch = 0.5 + 0.5 * np.sin((xx + yy) * 0.75 + rng.normal(0, 0.6, (H, W)).astype(np.float32))
hatch = cv2.GaussianBlur(hatch, (0, 0), 0.8)
dark = np.clip((0.8 - gray) / 0.8, 0, 1)
shade = 1 - 0.38 * dark * hatch
paper = np.array([0.88, 0.94, 0.97], np.float32)  # BGR parchment
hsv = cv2.cvtColor(photo, cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[..., 1] *= 0.32
hsv[..., 2] = np.clip(hsv[..., 2] * 0.35 + 150, 0, 255)
wash = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32) / 255.0
wash = cv2.GaussianBlur(wash, (0, 0), 2.6)
grain = 1 - 0.05 * rng.random((H, W), np.float32)
sepia = np.array([0.30, 0.42, 0.56], np.float32)
ink = (line * shade * grain)[..., None]
sketch = (paper * 0.5 + wash * 0.5) * (ink + (1 - ink) * sepia)
sketch = sketch * (0.75 + 0.25 * np.clip(gray / 0.35, 0, 1))[..., None]
sketch = (np.clip(sketch, 0, 1) * 255).astype(np.uint8)
cv2.imwrite('public/film/phone/sketch.webp', sketch, [cv2.IMWRITE_WEBP_QUALITY, 80])
for f in ('photo', 'sketch'):
    print(f, W, 'x', H, os.path.getsize(f'public/film/phone/{f}.webp') // 1024, 'KB')
