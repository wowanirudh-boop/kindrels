#!/usr/bin/env python3
"""
Deterministic family sprite-sheet slicer for Kindrels (GDD v0.80).
Usage:
  python tools/sprite-gen/slice.py <input.png> <form1,form2,...> <sprites_dir> <icons_dir>

Splits a transparent (or solid-bg) horizontal family sprite sheet into N individual
battle WebP sprites (max 384px) and menu icon WebP portraits (max 96px), sorted
left-to-right to match the stage formIds.
"""
import json
import os
import sys
from collections import deque
import numpy as np
from PIL import Image


def remove_solid_bg_if_needed(arr: np.ndarray) -> np.ndarray:
    """If corners are opaque, flood-fill remove near-uniform background from edges."""
    h, w, _ = arr.shape
    corners = [arr[0, 0], arr[0, w - 1], arr[h - 1, 0], arr[h - 1, w - 1]]
    opaque_corners = [c for c in corners if c[3] > 200]
    if len(opaque_corners) < 3:
        return arr

    bg = np.median(np.array([c[:3] for c in opaque_corners], dtype=np.float32), axis=0)
    rgb = arr[:, :, :3].astype(np.float32)
    dist = np.sqrt(np.sum((rgb - bg) ** 2, axis=2))
    bg_like = dist < 28.0

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if bg_like[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if bg_like[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if bg_like[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if bg_like[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_like[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    out = arr.copy()
    out[visited, 3] = 0
    # Soften 1px fringe
    edge = np.zeros((h, w), dtype=bool)
    edge[1:, :] |= visited[:-1, :]
    edge[:-1, :] |= visited[1:, :]
    edge[:, 1:] |= visited[:, :-1]
    edge[:, :-1] |= visited[:, 1:]
    fringe = edge & (~visited) & (dist < 48.0)
    out[fringe, 3] = (out[fringe, 3].astype(np.float32) * 0.45).astype(np.uint8)
    return out


def find_components(mask: np.ndarray):
    """Find 4-connected components on a downsampled mask for speed."""
    h, w = mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    comps = []
    cur = 0
    for y in range(h):
        for x in range(w):
            if not mask[y, x] or labels[y, x] != 0:
                continue
            cur += 1
            q = deque([(y, x)])
            labels[y, x] = cur
            min_x = max_x = x
            min_y = max_y = y
            area = 0
            sum_x = 0
            while q:
                cy, cx = q.popleft()
                area += 1
                sum_x += cx
                if cx < min_x: min_x = cx
                if cx > max_x: max_x = cx
                if cy < min_y: min_y = cy
                if cy > max_y: max_y = cy
                for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = cur
                        q.append((ny, nx))
            comps.append({
                "id": cur,
                "area": area,
                "cx": sum_x / area,
                "box": [min_x, min_y, max_x, max_y],
            })
    return comps


def split_into_n(arr: np.ndarray, n: int):
    h, w, _ = arr.shape
    alpha = arr[:, :, 3] > 18
    if not np.any(alpha):
        raise ValueError("Image is completely transparent")

    if n == 1:
        ys, xs = np.where(alpha)
        return [(int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)]

    # Downsample 4x for fast component detection
    scale = 4
    sh = max(1, h // scale)
    sw = max(1, w // scale)
    small = np.array(
        Image.fromarray((alpha.astype(np.uint8) * 255)).resize((sw, sh), Image.Resampling.BILINEAR)
    ) > 16

    comps = find_components(small)
    # Filter out tiny noise specks (< 0.05% of image area)
    min_speck = max(4, int(sw * sh * 0.0003))
    comps = [c for c in comps if c["area"] >= min_speck]

    # Pick the N largest components as main creature bodies if >= N exist
    if len(comps) >= n:
        by_area = sorted(comps, key=lambda c: c["area"], reverse=True)
        # Ensure chosen N anchors aren't just parts of the same creature by checking x-separation
        anchors = []
        min_gap = sw / (n * 3.2)
        for c in by_area:
            if len(anchors) == n:
                break
            if all(abs(c["cx"] - a["cx"]) >= min_gap for a in anchors):
                anchors.append(c)
        if len(anchors) == n:
            anchors.sort(key=lambda c: c["cx"])
            groups = [[a] for a in anchors]
            anchor_ids = {a["id"] for a in anchors}
            for c in comps:
                if c["id"] in anchor_ids:
                    continue
                # Assign floating bits (flames, sparks, wisps) to nearest anchor by x
                idx = min(range(n), key=lambda i: abs(c["cx"] - anchors[i]["cx"]))
                groups[idx].append(c)
            boxes = []
            for grp in groups:
                x0 = max(0, min(c["box"][0] for c in grp) * scale - 4)
                y0 = max(0, min(c["box"][1] for c in grp) * scale - 4)
                x1 = min(w, (max(c["box"][2] for c in grp) + 1) * scale + 4)
                y1 = min(h, (max(c["box"][3] for c in grp) + 1) * scale + 4)
                # Refine tightly against full-res alpha
                sub = alpha[y0:y1, x0:x1]
                ys, xs = np.where(sub)
                if len(xs) == 0:
                    raise ValueError("Empty group crop")
                boxes.append((x0 + int(xs.min()), y0 + int(ys.min()), x0 + int(xs.max()) + 1, y0 + int(ys.max()) + 1))
            return boxes

    # Fallback: find the N-1 lowest-density vertical valleys in horizontal projection
    col_counts = alpha.sum(axis=0)
    cuts = [0]
    for i in range(1, n):
        center = int(w * i / n)
        span = int(w / (n * 3))
        lo = max(cuts[-1] + 10, center - span)
        hi = min(w - 10, center + span)
        cut = lo + int(np.argmin(col_counts[lo:hi]))
        cuts.append(cut)
    cuts.append(w)

    boxes = []
    for i in range(n):
        x0, x1 = cuts[i], cuts[i + 1]
        sub = alpha[:, x0:x1]
        ys, xs = np.where(sub)
        if len(xs) == 0:
            raise ValueError(f"Empty slice {i}")
        boxes.append((x0 + int(xs.min()), int(ys.min()), x0 + int(xs.max()) + 1, int(ys.max()) + 1))
    return boxes


def save_resized(crop: Image.Image, out_path: str, max_dim: int, pad: int, quality: int):
    w, h = crop.size
    scale = min(1.0, (max_dim - pad * 2) / max(w, h))
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (nw + pad * 2, nh + pad * 2), (0, 0, 0, 0))
    canvas.paste(resized, (pad, pad))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    canvas.save(out_path, "WEBP", quality=quality, method=6)
    return canvas.size


def main():
    if len(sys.argv) != 5:
        print("Usage: slice.py <input.png> <form1,form2,...> <sprites_dir> <icons_dir>", file=sys.stderr)
        sys.exit(2)
    in_path, forms_arg, sprites_dir, icons_dir = sys.argv[1:5]
    forms = [f.strip() for f in forms_arg.split(",") if f.strip()]
    img = Image.open(in_path).convert("RGBA")
    arr = remove_solid_bg_if_needed(np.array(img))
    clean = Image.fromarray(arr, "RGBA")
    boxes = split_into_n(arr, len(forms))

    result = {}
    for form_id, (x0, y0, x1, y1) in zip(forms, boxes):
        crop = clean.crop((x0, y0, x1, y1))
        bw, bh = save_resized(crop, os.path.join(sprites_dir, f"{form_id}.webp"), 384, 4, 88)
        save_resized(crop, os.path.join(icons_dir, f"{form_id}.webp"), 96, 2, 85)
        result[form_id] = [bw, bh]

    print(json.dumps({"ok": True, "forms": result}))


if __name__ == "__main__":
    main()
