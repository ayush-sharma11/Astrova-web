# One-off generator for public/planets/pluto.jpg and public/planets/ceres.jpg.
#
# Both are real NASA mission photography (New Horizons for Pluto, Dawn for
# Ceres), from NASA's public-domain Image and Video Library
# (images-api.nasa.gov / images-assets.nasa.gov) -- downloaded once and
# self-hosted here, not hotlinked at runtime.
#
# Eris, Haumea, and Makemake deliberately have no image here: no genuine
# photographic global map of any of them exists (they're barely resolved
# even by Hubble), so the app's flat-colored-circle fallback is the honest
# representation for those three, not a placeholder to be replaced later.
#
#   python scripts/make_dwarf_planet_images.py

import io
import urllib.request

from PIL import Image, ImageFilter

OUT_SIZE = 500


def fetch(url: str) -> Image.Image:
    req = urllib.request.Request(url, headers={"User-Agent": "AstrovaWeb/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return Image.open(io.BytesIO(resp.read())).convert("RGB")


def soften_edge(img: Image.Image) -> Image.Image:
    """Blur a soft alpha falloff at the very edge so the circle mask isn't a hard cutoff."""
    size = img.size[0]
    alpha = Image.new("L", (size, size), 0)
    from PIL import ImageDraw

    ImageDraw.Draw(alpha).ellipse((1, 1, size - 2, size - 2), fill=255)
    alpha = alpha.filter(ImageFilter.GaussianBlur(1))
    canvas = Image.new("RGB", (size, size), (0, 0, 0))
    canvas.paste(img, (0, 0), alpha)
    return canvas


# --- Ceres: Dawn mission portrait (PIA21906), already a clean lit disc on
# black, square, real photographic shading already present -- just crop/resize.
print("ceres: downloading PIA21906...")
ceres = fetch("https://images-assets.nasa.gov/image/PIA21906/PIA21906~orig.jpg")
w, h = ceres.size
side = min(w, h)
ceres = ceres.crop(((w - side) // 2, (h - side) // 2, (w - side) // 2 + side, (h - side) // 2 + side))
ceres = ceres.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
ceres = soften_edge(ceres)
ceres.save("public/planets/ceres.jpg", "JPEG", quality=87, optimize=True)
print("  -> public/planets/ceres.jpg")

# --- Pluto: New Horizons "true color" portrait (PIA19857), already a clean
# lit disc on black, roughly centered in a 1920x1080 frame.
print("pluto: downloading PIA19857...")
pluto = fetch("https://images-assets.nasa.gov/image/PIA19857/PIA19857~orig.jpg")
w, h = pluto.size
side = min(w, h)
left = (w - side) // 2
pluto = pluto.crop((left, 0, left + side, side))
pluto = pluto.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
pluto = soften_edge(pluto)
pluto.save("public/planets/pluto.jpg", "JPEG", quality=87, optimize=True)
print("  -> public/planets/pluto.jpg")

print("Done.")
