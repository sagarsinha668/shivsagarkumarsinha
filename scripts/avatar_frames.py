"""One-off: turns the avatar turn-around video (looking left -> camera -> right) into the hero frame sequence.

    pip install --target <tmp> opencv-python-headless      (temporary; delete <tmp> afterwards)
    PYTHONPATH=<tmp> python scripts/avatar_frames.py <video.mp4> [facing_source_frame=35]

Drops the duplicate frames a screen recording adds, trims the recording's edges, and writes
src/assets/avatar/f00.webp ... fNN.webp. Prints REST (the frame looking at the camera) for src/data/avatar.ts.
"""
import os, sys
import cv2
import numpy as np

OUT = 'src/assets/avatar'
WIDTH = 640                          # source frames; the site serves 520px versions
CROP = (2, 2, 6, 4)                  # top, left, right, bottom px: the recorder's dark right edge
facing = int(sys.argv[2]) if len(sys.argv) > 2 else 35

cap = cv2.VideoCapture(sys.argv[1])
kept, src_idx, last, i = [], [], None, -1
while True:
    ok, f = cap.read()
    if not ok:
        break
    i += 1
    if last is not None and np.abs(f.astype(np.int16) - last).mean() < 0.5:
        continue  # duplicate of the previous frame
    last = f.astype(np.int16)
    t, l, r, b = CROP
    f = f[t:f.shape[0] - b, l:f.shape[1] - r]
    kept.append(cv2.resize(f, (WIDTH, round(WIDTH * f.shape[0] / f.shape[1])), interpolation=cv2.INTER_AREA))
    src_idx.append(i)
assert len(kept) > 10, 'too few frames decoded'

os.makedirs(OUT, exist_ok=True)
for name in os.listdir(OUT):
    os.remove(os.path.join(OUT, name))
for k, f in enumerate(kept):
    cv2.imwrite(os.path.join(OUT, 'f%02d.webp' % k), f, [cv2.IMWRITE_WEBP_QUALITY, 88])
rest = int(np.argmin([abs(s - facing) for s in src_idx]))
print('wrote %d frames (%dx%d) from %d decoded; REST = %d' % (len(kept), kept[0].shape[1], kept[0].shape[0], i + 1, rest))
