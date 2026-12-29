# One-off generator for public/planets/*.jpg.
#
# Source: Solar System Scope's free planet texture pack
# (https://www.solarsystemscope.com/textures/), CC BY 4.0, derived from NASA/ESA
# imagery. Downloaded once and self-hosted here -- not hotlinked at runtime.
#
#   python scripts/make_planet_images.py

import io
import urllib.request

import numpy as np
from PIL import Image, ImageFilter

BASE = "https://www.solarsystemscope.com/textures/download"
OUT_SIZE = 500

PLANETS = {
    "mercury": "2k_mercury.jpg",
    "venus": "2k_venus_atmosphere.jpg",
    "earth": "2k_earth_daymap.jpg",
    "mars": "2k_mars.jpg",
    "jupiter": "2k_jupiter.jpg",
    "saturn": "2k_saturn.jpg",
    "uranus": "2k_uranus.jpg",
    "neptune": "2k_neptune.jpg",
}


def fetch(filename: str) -> Image.Image:
    req = urllib.request.Request(f"{BASE}/{filename}", headers={"User-Agent": "AstrovaWeb/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return Image.open(io.BytesIO(resp.read())).convert("RGB")


def center_crop_square(img: Image.Image) -> Image.Image:
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    return img.crop((left, top, left + side, top + side))


def shade_as_sphere(img: Image.Image) -> Image.Image:
    """Fake limb darkening + a soft terminator so a flat equirect crop reads
    as a photographed sphere instead of a flat texture patch."""
    size = img.size[0]
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float64)
    dx = (xx - size / 2) / (size / 2)
    dy = (yy - size / 2) / (size / 2)
    dist = np.sqrt(dx**2 + dy**2)

    limb = np.clip(1.0 - dist**2, 0, None) ** 0.35
    limb[dist > 1] = 0.0
    terminator = np.clip(1.15 - 0.55 * ((dx + dy) / 1.4 + 0.5), 0.25, 1.0)
    brightness = limb * terminator

    arr = np.asarray(img).astype(np.float64)
    shaded = (arr * brightness[:, :, None]).clip(0, 255).astype(np.uint8)
    out = Image.fromarray(shaded, "RGB")

    # soft alpha falloff right at the very edge so the circle mask isn't a hard cutoff
    alpha = (np.clip(1.0 - dist, 0, 0.03) / 0.03 * 255).astype(np.uint8)
    alpha_img = Image.fromarray(alpha, "L").filter(ImageFilter.GaussianBlur(1))

    canvas = Image.new("RGB", (size, size), (0, 0, 0))
    canvas.paste(out, (0, 0), alpha_img)
    return canvas


for slug, filename in PLANETS.items():
    print(f"{slug}: downloading {filename}...")
    img = fetch(filename)
    img = center_crop_square(img)
    img = img.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
    img = shade_as_sphere(img)
    out_path = f"public/planets/{slug}.jpg"
    img.save(out_path, "JPEG", quality=87, optimize=True)
    print(f"  -> {out_path}")

print("Done.")
