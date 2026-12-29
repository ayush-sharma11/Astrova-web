# Planet images

One 500×500 JPEG per planet, self-hosted (not hotlinked). Currently generated
from [Solar System Scope's](https://www.solarsystemscope.com/textures/) free
texture pack (CC BY 4.0, derived from NASA/ESA imagery) by
`scripts/make_planet_images.py`, which downloads each equirectangular map,
center-crops it to a square, and fakes limb darkening + a soft terminator so
it reads as a photographed sphere rather than a flat texture patch.

Regenerate (needs Python with Pillow + numpy):

```
python scripts/make_planet_images.py
```

`pluto.jpg` and `ceres.jpg` are separate — real NASA mission photography
(New Horizons and Dawn respectively) from NASA's public-domain Image and
Video Library, already a clean lit disc on black, needing only a crop and
resize (`scripts/make_dwarf_planet_images.py`). Eris, Haumea, and Makemake
deliberately have no image file: no genuine photographic global view of any
of them exists (they're barely resolved even by Hubble), so this app's
flat-colored-circle fallback is the honest representation for those three,
not a gap to fill in later.

If a file is ever missing, the UI falls back to a flat-colored circle per
planet (see `color` in `lib/planets.ts`) — expected, working behavior, not a bug.
