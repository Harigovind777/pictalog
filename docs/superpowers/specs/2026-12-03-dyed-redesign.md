# Pictalog redesign: dyed catalogs

Date: 2026-12-03. The user found the pale deep-teal look "very depressive" and the white sneaker on its backdrop bad,
asked for a design that isn't the usual generated look, and handed the look over ("i need u to make it"). Everything
below is Claude's call unless marked.

## What was wrong

- Page, cards and photo backdrops were all near-identical pale teal tints: no contrast, nothing alive.
- AI photos were made on white and multiply-blended onto the tinted paper, so a white product dropped out with its
  background. Photos also arrived in black and white and "developed" as they scrolled into view.
- The floating glass top bar covered the catalog's title.
- Many stacked effects (3D pin on covers, scroll parallax, vanishing search text, flipping headline words, a 3D
  marquee, glow blobs, dot textures) that read as a component kit rather than Pictalog.

## Idea

Pictalog's users are Indian shops and distributors; their buyers open a shared catalog on a phone. **Each catalog is
dyed its own colour**, after India's natural dyes, and the products sit on a true, neutral studio grey. The colour
lives in the catalog's cover and masthead; the photos stay honest.

## Tokens

| Role | Value |
|---|---|
| Page | white `#FFFFFF` |
| Ink (all text) | indigo `#1B2160`, like the blue ink of Indian bills and rate cards |
| Soft ink | `#585D86` |
| Studio (photo tiles) | `#E2E2E5`, close to the grey the photos are now made on |
| Lines | `#E3E3EB` |
| Pictalog's own colour | rani pink `#C8215D` (actions outside a catalog) |
| Live / working | turmeric `#F2B705` |

Dyes, one per catalog (chosen from the catalog's id): indigo `#2B3A8C`, rani `#C8215D`, madder `#A9302B`,
turmeric `#F0B323`, henna `#5E7A2E`, marigold `#E8731C`, peacock `#0F6E7E`, catechu `#6E3B2A`. Turmeric and marigold
carry ink text; the rest carry white.

Type: **Anek** (Ek Type, Mumbai) for everything. It is one family across Latin and nine Indian scripts with a width
axis, so a Tamil or Hindi catalog name is as bold as an English one. Catalog names are set condensed and heavy (width
75, weight 760); product names at normal width, semibold; UI text at normal width. Urdu falls back to Noto Naskh
Arabic, Santali and Manipuri to Noto Sans.

## Layout

- **Top bar**: glass over the blurred wall, wordmark left, Mac status and account right; on the home screen a glass
  pill with "Your catalogs" and a New catalog button sits just before the Mac status (on phones it sits at the top of the page).
- **Home**: a grid of dyed covers, each with the catalog's name and up to three product photos (no "New catalog" tile;
  the button in the pill does that).
- **Catalog page**: a full-width dyed masthead with the name, counts, progress and actions; below on white, search,
  category filter and the product grid.
- **Product card**: square grey photo tile, name, price, and the size or colour in view.
- **Shared page**: the same masthead with the shop's name and logo; the closing invitation is a rani-pink slab.

## Photos

New AI photos are made on "a seamless light neutral grey paper backdrop" instead of plain white (tested: the white
canvas sneaker stands out; maroon stays true). Photos are shown exactly as made: no blending, no black-and-white start.
All existing AI photos were queued to be remade; uploaded and linked photos were left alone. The database and the old
photos were backed up to `data/backup-2026-12-03-before-grey-photos/`.

## Motion

Behind the owner's pages and the shared page sits a 4 x 4 wall of square catalogs that keeps shuffling
(`components/CatalogShuffle.tsx`). Each square is a sample catalog: a dye colour, a made-up name and a line saying
what's in it ("Masala Box: Turmeric, pepper, cinnamon"; names kept unlike any of the owner's catalogs; the line is
dropped on a phone's narrow squares) and three real Pictalog photos of one kind (clothing, spices, kitchen,
furniture, electronics and more). About once a second a square flips over like a card to show another catalog, never
one it or its neighbours are already showing; every fourth beat a whole row or column flips square by square, the
user's "like a rubiks cube" (rows flip sideways, columns over the top). The wall fills the screen edge to edge ("make it
fill the page"), so each catalog takes the screen's shape: wide on a computer, tall on a phone, where the large photo
goes across the top. No white veil ("a whitish thing is shown ... make it more clearer"); later the user asked for the wall to be
blurry again, then "more clear" twice, then "a little more blurry", so it is now blurred 1.5px. Every page's words sit on glass or white cards (the home heading, the first-catalog text, the import screen's sheet, the drop area, empty and
error messages), and the top bar is solid white. With "reduce motion" nothing flips. The user arrived at it in steps: drifting price-list text, blurred
squares, a drifting 4 x 4 wall, four floating catalogs and a 3D Rubik's cube were tried and turned down for "the 4*4 form
... if one square shows shirt catalog then it flip ... in every square catalog ... more clear".

Also kept: screens sliding like a phone app, a cover growing into its catalog's masthead, swiping between sizes and
colours, the product sheet. Removed: 3D pin, parallax, develop, vanishing input, text flip, marquee, floating bar.

## Not done (later)

- Letting the owner pick a catalog's colour (needs a database column and migration).
- The PDF export keeps its own look.
