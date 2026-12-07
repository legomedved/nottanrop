"""Tests for tools/glass_klistremerke.py (spec docs/superpowers/specs/2026-12-07-glass-klistremerker-og-produkter-hero-design.md).
Run from the repo root: python3 -m pytest tools/test_glass_klistremerke.py -q"""
import sys, os
import numpy as np
import pytest
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from glass_klistremerke import GLASS, loft_glass, kilde, klistremerke, klistremerke_lag  # noqa: E402

SLUGS = sorted(GLASS)
_cache = {}


def src(slug):
    return Image.open(f"art/glass/drypp/nan-{slug}-klistremerke-820.webp")


def lag(slug):
    if slug not in _cache:
        _cache[slug] = klistremerke_lag(kilde(slug), GLASS[slug])
    return _cache[slug]


def rgb(hex_):
    return np.array([int(hex_[i:i + 2], 16) for i in (1, 3, 5)], float)


@pytest.mark.parametrize("slug", SLUGS)
def test_loft_keeps_the_whole_jar(slug):  # Review Focus 1: label white at the jar's edge must not be eaten
    a = np.array(loft_glass(src(slug)))[..., 3] > 128
    rows = a.sum(1)
    ys = np.where(rows > 0)[0]
    band = rows[ys[0] + int(0.25 * len(ys)): ys[0] + int(0.85 * len(ys))]
    assert band.min() >= 0.96 * np.median(band)  # straight walls: no bite out of the label's edge
    # nothing of the accent left round the jar's edge
    j = np.array(loft_glass(src(slug))).astype(float)
    from scipy import ndimage as nd
    edge = a & ~nd.binary_erosion(a, iterations=3)
    d = np.linalg.norm(j[edge][:, :3] - rgb(GLASS[slug]), axis=1)
    assert (d < 15).mean() < 0.02  # the drip ring is one flat ink; a photo never sits that close to it for long


@pytest.mark.parametrize("slug", SLUGS)
def test_no_drips(slug):
    s, jar = lag(slug)
    jar_bottom = np.where(jar.any(1))[0].max()
    assert s.height - 1 - jar_bottom <= 60


@pytest.mark.parametrize("slug", SLUGS)
def test_no_pure_black_or_white(slug):
    a = np.array(lag(slug)[0]).astype(int)
    opaque = a[..., 3] == 255
    px = a[opaque][:, :3]
    assert px.max(axis=1).min() >= 12
    assert not (px == 255).all(axis=1).any()


@pytest.mark.parametrize("slug", SLUGS)
def test_label_white_is_warm(slug):
    s, jar = lag(slug)
    px = np.array(s)[..., :3][jar].astype(float)
    L = px @ np.array([0.2126, 0.7152, 0.0722])
    top = px[L >= np.percentile(L, 95)].mean(0)
    assert top[0] >= top[2] + 8


@pytest.mark.parametrize("slug", SLUGS)
def test_plate_peeks_out(slug):  # Review Focus 2
    s, jar = lag(slug)
    a = np.array(s).astype(float)
    d = np.linalg.norm(a[..., :3] - rgb(GLASS[slug]), axis=-1)
    assert ((d < 30) & (a[..., 3] == 255) & ~jar).sum() >= 400


@pytest.mark.parametrize("slug", SLUGS)
def test_width_and_determinism(slug):
    a = klistremerke(loft_glass(src(slug)), GLASS[slug])
    b = klistremerke(loft_glass(src(slug)), GLASS[slug])
    assert a.width == 820 and a.tobytes() == b.tobytes()


@pytest.mark.parametrize("slug", SLUGS)
def test_silhouette_is_smooth(slug):  # every jar gets the same clean die-cut edge, photo or render
    import scipy.ndimage as nd
    _, jm = lag(slug)
    smooth = nd.gaussian_filter(jm.astype(float), 4) > 0.5
    edge = nd.binary_dilation(jm) ^ nd.binary_erosion(jm)
    assert (smooth ^ jm).sum() / edge.sum() <= 0.10

