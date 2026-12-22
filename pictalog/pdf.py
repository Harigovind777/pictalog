"""Printable catalog: a dyed cover page, then a 2 × 3 grid of products per A4 page in indigo ink and Anek."""

import io
import re
from collections.abc import Callable
from datetime import date

import httpx
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas

from pictalog.dyes import DyeSpec, dye_for
from pictalog.models import Catalog, Product, User, Variant
from pictalog.pdf_text import draw, fit, register_fonts, wrap

# Design tokens matching web/src/index.css (dyed catalogs redesign).
WHITE = HexColor("#FFFFFF")
INK = HexColor("#1B2160")
MUTED = HexColor("#585D86")
STUDIO = HexColor("#E2E2E5")
LINE = HexColor("#E3E3EB")
CROP_MARK = HexColor("#8B8EAC")

PAGE_W, PAGE_H = A4
MARGIN, GUTTER = 15 * mm, 8 * mm
COVER_MARGIN = 18 * mm
TOP_RIBBON_H = 4 * mm
HEADER_H = 12 * mm
FOOTER_H = 11 * mm
COLS, ROWS = 2, 3
CELL_W = (PAGE_W - 2 * MARGIN - (COLS - 1) * GUTTER) / COLS
CELL_H = (PAGE_H - TOP_RIBBON_H - HEADER_H - MARGIN - FOOTER_H - (ROWS - 1) * GUTTER) / ROWS
TEXT_H = 21 * mm

Fetch = Callable[..., httpx.Response]


def _default_fetch(url: str, timeout: float) -> httpx.Response:
    return httpx.get(url, timeout=timeout, follow_redirects=True)


def price_label(price_text: str | None, currency: str) -> str:
    text = (price_text or "").strip()
    if text and currency and re.fullmatch(r"[\d.,\s]+", text):
        return f"{currency}{text}"
    return text


def variant_line(variant: Variant) -> str:
    parts = [f"Size {variant.size}" if variant.size else None, variant.colour, variant.material]
    return " · ".join(p for p in parts if p)


def _image_bytes(variant: Variant, storage, fetch: Fetch) -> bytes | None:
    try:
        if variant.image_key:
            return storage.read(variant.image_key)
        if variant.image_url_source and variant.image_url_source.startswith(("http://", "https://")):
            response = fetch(variant.image_url_source, timeout=5.0)
            if getattr(response, "status_code", 200) < 400:
                return response.content
    except Exception:
        return None
    return None


def _draw_rounded_image(
    c: Canvas,
    data: bytes | None,
    x: float,
    y: float,
    size: float,
    *,
    generated: bool = True,
    radius: float = 3 * mm,
    show_empty_label: bool = True,
) -> None:
    tile_bg = STUDIO if (generated or not data) else WHITE
    c.saveState()
    path = c.beginPath()
    path.roundRect(x, y, size, size, radius)
    c.setFillColor(tile_bg)
    c.drawPath(path, stroke=0, fill=1)
    if data:
        try:
            c.clipPath(path, stroke=0, fill=0)
            pad = 0 if generated else size * 0.06
            c.drawImage(
                ImageReader(io.BytesIO(data)),
                x + pad,
                y + pad,
                size - 2 * pad,
                size - 2 * pad,
                preserveAspectRatio=True,
                anchor="c",
                mask="auto",
            )
            c.restoreState()
            if not generated:
                c.setStrokeColor(LINE)
                c.setLineWidth(0.5)
                c.roundRect(x, y, size, size, radius, stroke=1, fill=0)
            return
        except Exception:
            pass
    c.restoreState()

    # Empty slot: studio grey with photographer's corner crop marks.
    c.setStrokeColor(CROP_MARK)
    c.setLineWidth(0.75)
    inset, arm = 3.5 * mm, 4.5 * mm
    for cx, cy, dx, dy in (
        (x + inset, y + inset, arm, arm),
        (x + size - inset, y + inset, -arm, arm),
        (x + inset, y + size - inset, arm, -arm),
        (x + size - inset, y + size - inset, -arm, -arm),
    ):
        c.line(cx, cy, cx + dx, cy)
        c.line(cx, cy, cx, cy + dy)
    if show_empty_label:
        c.setFillColor(MUTED)
        draw(c, x + size / 2, y + size / 2 - 3, "No image", 10, align="centre")


def _cover_photos(catalog: Catalog, storage, fetch: Fetch, limit: int = 3) -> list[tuple[bytes, bool]]:
    found: list[tuple[bytes, bool]] = []
    for product in catalog.products:
        for variant in product.variants:
            data = _image_bytes(variant, storage, fetch)
            if data:
                found.append((data, variant.image_source == "generated"))
                break
        if len(found) == limit:
            break
    return found


def _cover(
    c: Canvas,
    catalog: Catalog,
    user: User,
    dye: DyeSpec,
    storage,
    fetch: Fetch,
    variant_count: int,
) -> None:
    dye_bg = HexColor(dye.bg)
    on_dye = HexColor(dye.ink)
    soft_on_dye = HexColor(dye.soft_ink)

    # Full-bleed dyed cover, matching the catalog's cover and masthead on screen.
    c.setFillColor(dye_bg)
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)

    content_w = PAGE_W - 2 * COVER_MARGIN
    top_y = PAGE_H - COVER_MARGIN

    # Top row: optional company logo badge + company name on left, date on right.
    name_x = COVER_MARGIN
    if user.logo_key:
        try:
            logo_data = storage.read(user.logo_key)
            badge = 13 * mm
            badge_y = top_y - badge
            c.setFillColor(WHITE)
            c.roundRect(COVER_MARGIN, badge_y, badge, badge, 3 * mm, stroke=0, fill=1)
            c.drawImage(
                ImageReader(io.BytesIO(logo_data)),
                COVER_MARGIN + 1.5 * mm,
                badge_y + 1.5 * mm,
                badge - 3 * mm,
                badge - 3 * mm,
                preserveAspectRatio=True,
                anchor="c",
                mask="auto",
            )
            name_x = COVER_MARGIN + badge + 4 * mm
        except Exception:
            pass

    c.setFillColor(on_dye)
    company_max_w = content_w - (name_x - COVER_MARGIN) - 34 * mm
    draw(c, name_x, top_y - 8 * mm, fit(user.company_name, 14, company_max_w, bold=True), 14, bold=True)
    c.setFillColor(soft_on_dye)
    draw(c, PAGE_W - COVER_MARGIN, top_y - 8 * mm, date.today().strftime("%B %Y"), 10.5, align="right")

    # Hero catalog name set condensed and heavy in Anek.
    title_size = 44 if len(catalog.name) <= 28 else 34
    title_lines = wrap(catalog.name, title_size, content_w, max_lines=3, bold=True, condensed=True)
    title_y = PAGE_H - 64 * mm
    line_step = title_size * 1.08
    c.setFillColor(on_dye)
    for line in title_lines:
        draw(c, COVER_MARGIN, title_y, line, title_size, bold=True, condensed=True)
        title_y -= line_step

    # Product summary line beneath the title.
    product_count = len(catalog.products)
    if product_count == 0:
        summary = "This catalog has no products yet."
    else:
        summary = f"{product_count} {'product' if product_count == 1 else 'products'}"
        if variant_count > product_count:
            summary += f" in {variant_count} sizes and colours"
    c.setFillColor(soft_on_dye)
    draw(c, COVER_MARGIN, title_y - 4 * mm, fit(summary, 13, content_w), 13)

    # Signature cover photo arrangement at the bottom (1 large, 2 side-by-side, or 1 large + 2 stacked).
    photos = _cover_photos(catalog, storage, fetch)
    photo_bottom = COVER_MARGIN + 12 * mm
    gap = 4 * mm
    if len(photos) == 1:
        size = min(110 * mm, content_w)
        data, generated = photos[0]
        _draw_rounded_image(c, data, PAGE_W - COVER_MARGIN - size, photo_bottom, size, generated=generated, radius=4 * mm)
    elif len(photos) == 2:
        size = (content_w - gap) / 2
        for idx, (data, generated) in enumerate(photos):
            px = COVER_MARGIN + idx * (size + gap)
            _draw_rounded_image(c, data, px, photo_bottom, size, generated=generated, radius=4 * mm)
    elif len(photos) >= 3:
        small_tile = (content_w - 2 * gap) / 3
        large = 2 * small_tile + gap
        large_data, large_gen = photos[0]
        _draw_rounded_image(c, large_data, COVER_MARGIN, photo_bottom, large, generated=large_gen, radius=4 * mm)
        right_x = COVER_MARGIN + large + gap
        top_data, top_gen = photos[1]
        bot_data, bot_gen = photos[2]
        _draw_rounded_image(c, top_data, right_x, photo_bottom + small_tile + gap, small_tile, generated=top_gen, radius=3.5 * mm)
        _draw_rounded_image(c, bot_data, right_x, photo_bottom, small_tile, generated=bot_gen, radius=3.5 * mm)

    # Subtle bottom-left brand signature.
    c.setFillColor(soft_on_dye)
    draw(c, COVER_MARGIN, COVER_MARGIN, "Pictalog", 9.5, bold=True)
    c.showPage()


def _page_chrome(c: Canvas, catalog: Catalog, user: User, dye: DyeSpec, page: int) -> None:
    dye_bg = HexColor(dye.bg)

    # Dyed top accent ribbon carrying the catalog's colour onto every page.
    c.setFillColor(dye_bg)
    c.rect(0, PAGE_H - TOP_RIBBON_H, PAGE_W, TOP_RIBBON_H, stroke=0, fill=1)

    # Running header in indigo ink.
    header_y = PAGE_H - TOP_RIBBON_H - 7.5 * mm
    c.setFillColor(INK)
    draw(c, MARGIN, header_y, fit(catalog.name, 9.5, (PAGE_W - 2 * MARGIN) * 0.6, bold=True), 9.5, bold=True)
    c.setFillColor(MUTED)
    draw(c, PAGE_W - MARGIN, header_y, fit(user.company_name, 8.5, (PAGE_W - 2 * MARGIN) * 0.35), 8.5, align="right")
    c.setStrokeColor(LINE)
    c.setLineWidth(0.6)
    rule_y = PAGE_H - TOP_RIBBON_H - HEADER_H + 1 * mm
    c.line(MARGIN, rule_y, PAGE_W - MARGIN, rule_y)

    # Footer with hairline, company name, and dyed page dot.
    footer_rule_y = MARGIN + 5.5 * mm
    c.line(MARGIN, footer_rule_y, PAGE_W - MARGIN, footer_rule_y)
    c.setFillColor(MUTED)
    draw(c, MARGIN, MARGIN, fit(user.company_name, 8.5, PAGE_W / 2), 8.5)
    c.setFillColor(INK)
    draw(c, PAGE_W - MARGIN, MARGIN, str(page), 8.5, bold=True, align="right")
    c.setFillColor(dye_bg)
    c.circle(PAGE_W - MARGIN - 6.5 * mm, MARGIN + 1.1 * mm, 1.1 * mm, stroke=0, fill=1)


def _cell(c: Canvas, product: Product, variant: Variant, currency: str, image: bytes | None, x: float, top: float) -> None:
    size = min(CELL_W, CELL_H - TEXT_H)
    _draw_rounded_image(c, image, x, top - size, size, generated=variant.image_source == "generated")
    y = top - size - 6 * mm
    c.setFillColor(INK)
    draw(c, x, y, fit(product.name or variant.sku or "Untitled", 11, CELL_W, bold=True), 11, bold=True)
    line = variant_line(variant)
    if line:
        y -= 5 * mm
        c.setFillColor(MUTED)
        draw(c, x, y, fit(line, 9, CELL_W), 9)
    price = price_label(variant.price_text, currency)
    if price:
        y -= 5.5 * mm
        c.setFillColor(INK)
        draw(c, x, y, fit(price, 11, CELL_W, bold=True), 11, bold=True)


def render_catalog_pdf(catalog: Catalog, user: User, storage, fetch: Fetch = _default_fetch) -> bytes:
    register_fonts()
    dye = dye_for(catalog.id, catalog.dye)
    buf = io.BytesIO()
    c = Canvas(buf, pagesize=A4)
    c.setTitle(catalog.name)
    c.setAuthor(user.company_name)
    cells = [(p, v) for p in catalog.products for v in p.variants]
    _cover(c, catalog, user, dye, storage, fetch, len(cells))
    per_page = COLS * ROWS
    grid_top = PAGE_H - TOP_RIBBON_H - HEADER_H - 3 * mm
    for index, (product, variant) in enumerate(cells):
        slot = index % per_page
        col, row = slot % COLS, slot // COLS
        x = MARGIN + col * (CELL_W + GUTTER)
        top = grid_top - row * (CELL_H + GUTTER)
        _cell(c, product, variant, catalog.currency, _image_bytes(variant, storage, fetch), x, top)
        if slot == per_page - 1 or index == len(cells) - 1:
            _page_chrome(c, catalog, user, dye, index // per_page + 1)
            c.showPage()
    c.save()
    return buf.getvalue()
