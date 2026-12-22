"""India's natural dye colours for catalogs. Kept in lockstep with web/src/lib/dye.ts and web/src/index.css."""

from dataclasses import dataclass
from typing import Literal

DYES = ("indigo", "rani", "turmeric", "peacock", "madder", "henna", "marigold", "catechu")
DyeName = Literal["indigo", "rani", "turmeric", "peacock", "madder", "henna", "marigold", "catechu"]


@dataclass(frozen=True)
class DyeSpec:
    name: DyeName
    label: str
    bg: str
    ink: str
    soft_ink: str  # secondary copy on the dyed background


# Order and hex values mirror web/src/lib/dye.ts and web/src/index.css.
# Turmeric and marigold carry indigo ink; the darker dyes carry white.
PALETTE: dict[DyeName, DyeSpec] = {
    "indigo": DyeSpec("indigo", "Indigo", "#2B3A8C", "#FFFFFF", "#D4DAF2"),
    "rani": DyeSpec("rani", "Rani pink", "#C8215D", "#FFFFFF", "#F4CEDB"),
    "turmeric": DyeSpec("turmeric", "Turmeric", "#F0B323", "#1B2160", "#4A4326"),
    "peacock": DyeSpec("peacock", "Peacock", "#0F6E7E", "#FFFFFF", "#C9E4E9"),
    "madder": DyeSpec("madder", "Madder", "#A9302B", "#FFFFFF", "#EED0CE"),
    "henna": DyeSpec("henna", "Henna", "#5E7A2E", "#FFFFFF", "#DCE5CC"),
    "marigold": DyeSpec("marigold", "Marigold", "#E8731C", "#1B2160", "#4A311E"),
    "catechu": DyeSpec("catechu", "Catechu", "#6E3B2A", "#FFFFFF", "#E2D1CB"),
}


def dye_for(catalog_id: int, chosen: str | None = None) -> DyeSpec:
    """Return the owner's chosen dye when valid, otherwise the catalog's id-based default."""
    if chosen in PALETTE:
        return PALETTE[chosen]  # type: ignore[index]
    return PALETTE[DYES[abs(catalog_id) % len(DYES)]]
