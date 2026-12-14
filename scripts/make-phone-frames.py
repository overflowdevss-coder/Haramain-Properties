"""Phone frame set (public/film/sm) cut from the 2560x1440 hd frames.

A portrait phone only ever shows a narrow upright slice of the 16:9 film (about a quarter of its width, centred
between 63% and 70% across as the flight moves toward the Green Dome). Cutting that slice ahead of time lets the phone
decode a quarter of the pixels of an hd frame (828x1080 vs 2560x1440), which is what kept it from keeping up.
The slice spans x = 45%..88% of the frame, so screens showing up to 34% of the width stay inside it.
App.jsx (OpeningFilm) maps its focus points into this slice with the same X0/X1.

usage: python -I scripts/make-phone-frames.py
"""
import glob
import os

import cv2

X0, X1 = 0.45, 0.88
# 1104x1440 slice scaled to 75%: still above a phone's 844 CSS px of height, and each decoded frame takes
# 3.6 MB instead of 6.4 MB (iPhone Safari evicts and re-decodes when a big window of frames piles up).
OUT_W, OUT_H = 828, 1080
# Phones play every second frame (PHONE_STEP in App.jsx), so only those are written: f_0001, f_0003 ... f_0175.
src = sorted(glob.glob('public/film/hd/f_*.jpg'))[::2]
os.makedirs('public/film/sm', exist_ok=True)
for f in src:
    im = cv2.imread(f, cv2.IMREAD_COLOR)
    h, w = im.shape[:2]
    a = int(round(w * X0 / 16)) * 16
    b = int(round(w * X1 / 16)) * 16
    cut = cv2.resize(im[:, a:b], (OUT_W, OUT_H), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join('public/film/sm', os.path.basename(f)), cut, [cv2.IMWRITE_JPEG_QUALITY, 78, cv2.IMWRITE_JPEG_PROGRESSIVE, 0])
print(len(src), 'frames', OUT_W, 'x', OUT_H)
