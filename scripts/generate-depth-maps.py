"""Generates smooth edge-aware 3D relief depth maps (depth.png) for Dev Darshan classical portraits.
Combines a centered temple-murti silhouette prior, OpenCV foreground saliency/edge damping,
and gentle luminance relief so the deity, mukut, lotus, and vahan pop smoothly in 3D WebGL relief
while the carved arch and dark garbhagriha stay recessed behind.
"""
import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEITIES_DIR = os.path.join(ROOT, "media", "deities")
IDS = [
    "ganesh-bhagwan",
    "shiv-bhagwan",
    "shri-krishna",
    "hanuman-ji",
    "lakshmi-mata",
    "saraswati-mata",
    "kartikeya-murugan",
]


def make_depth_map(img_path, out_path):
    w, h = 320, 240
    rgb = np.array(Image.open(img_path).convert("RGB").resize((w, h), Image.LANCZOS), dtype=np.float32) / 255.0
    gray = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

    # Normalized coordinates
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.5)
    ny = (yy - h * 0.52) / (h * 0.5)

    # 1. Soft central murti dome prior (head/torso/lotus/vahan sit closer than outer arch walls)
    murti_dome = np.exp(-((nx / 0.62) ** 2 + ((ny - 0.08) / 0.78) ** 2) * 1.15)
    # 2. Gentle pedestal floor slope toward bottom foreground (gives real 3D table depth!)
    floor_slope = np.clip((ny - 0.18) / 0.82, 0.0, 1.0) ** 1.25 * 0.45

    # 3. Mild background color separation using outer border mean color (recesses arch corners cleanly!)
    border_pixels = np.concatenate([rgb[0:8, :, :].reshape(-1, 3), rgb[:, 0:8, :].reshape(-1, 3), rgb[:, -8:, :].reshape(-1, 3)], axis=0)
    bg_color = np.median(border_pixels, axis=0)
    color_dist = np.linalg.norm(rgb - bg_color[None, None, :], axis=2)
    fg_mask = np.clip((color_dist - 0.10) / 0.36, 0.0, 1.0)

    # 4. Combine smoothly & suppress high-frequency texture noise (prevents spiky vertex jitter!)
    depth = 0.46 * murti_dome + 0.30 * fg_mask + 0.16 * floor_slope + 0.18 * gray * murti_dome
    depth = cv2.GaussianBlur(depth.astype(np.float32), (0, 0), sigmaX=7.0, sigmaY=7.0)
    # Preserve soft sculpted highlights on face/mukut/lotus without sharp spikes
    fine = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), sigmaX=2.2, sigmaY=2.2)
    depth = depth * 0.84 + fine * 0.16 * (0.35 + 0.65 * murti_dome)

    # Taper cleanly to 0 at extreme outer edges so plate meets gold frame flush with zero gap!
    edge_x = np.clip(np.minimum(xx, w - 1 - xx) / 14.0, 0.0, 1.0)
    edge_y = np.clip(np.minimum(yy, h - 1 - yy) / 14.0, 0.0, 1.0)
    edge_fade = np.minimum(edge_x, edge_y)
    depth = depth * (0.25 + 0.75 * edge_fade)

    d_min, d_max = float(depth.min()), float(depth.max())
    norm = np.clip((depth - d_min) / max(1e-5, d_max - d_min), 0.0, 1.0)
    out = (norm * 255.0).astype(np.uint8)
    Image.fromarray(out, mode="L").save(out_path, optimize=True)
    return round(os.path.getsize(out_path) / 1024, 1)


if __name__ == "__main__":
    for deity_id in IDS:
        src = os.path.join(DEITIES_DIR, deity_id, "portrait-3d.jpg")
        dst = os.path.join(DEITIES_DIR, deity_id, "depth.png")
        if os.path.exists(src):
            kb = make_depth_map(src, dst)
            print(f"OK depth.png ({kb} KB): {deity_id}")
        else:
            print(f"SKIP missing: {src}")
