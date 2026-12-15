"""Phone film stills: the first and last frame of the film (public/film/hd), cut to the upright slice a
portrait phone shows (x 45%..88% of the frame, 1104x1440) and enlarged to 2048px tall with Lanczos and a light
sharpen, so the phone's own (softer) scaling never has to stretch them. App.jsx PHONE_SLICE must match.
Run: npm run film:phone
"""
import cv2, os
X0, X1 = 0.45, 0.88
os.makedirs('public/film/phone', exist_ok=True)
for name, src in (('start', 'public/film/hd/f_0001.jpg'), ('end', 'public/film/hd/f_0175.jpg')):
    im = cv2.imread(src)
    h, w = im.shape[:2]
    a, b = round(w * X0 / 16) * 16, round(w * X1 / 16) * 16
    cut = im[:, a:b]
    H = 2048
    W = round(cut.shape[1] * H / h / 2) * 2
    big = cv2.resize(cut, (W, H), interpolation=cv2.INTER_LANCZOS4)
    blur = cv2.GaussianBlur(big, (0, 0), 1.2)
    big = cv2.addWeighted(big, 1.35, blur, -0.35, 0)
    out = f'public/film/phone/{name}.webp'
    cv2.imwrite(out, big, [cv2.IMWRITE_WEBP_QUALITY, 84])
    print(out, W, 'x', H, os.path.getsize(out) // 1024, 'KB')
