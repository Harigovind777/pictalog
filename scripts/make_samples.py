"""Build the sample catalogs in samples/: one of each kind of file a company might upload, and in samples/languages/
the same four products in each of India's languages as a spreadsheet, a typed list and a photo of a printed list.

uv run python scripts/make_samples.py
"""

import csv
import io
import json
import sys
from pathlib import Path

from docx import Document
from openpyxl import Workbook
from openpyxl.styles import Font
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

OUT = Path(__file__).resolve().parent.parent / "samples"


def apparel_xlsx() -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Spring 2026"
    ws.append(["Kerala Weaves Pvt Ltd — Spring 2026 price list"])
    ws["A1"].font = Font(bold=True, size=14)
    ws.append([])
    ws.append(["Item Code", "Product Name", "Category", "Colour", "Sizes", "Fabric", "MRP (₹)", "Remarks"])
    ws.append(["KW-101", "Classic Crew Neck T-Shirt", "T-Shirts", "Red/Navy", "S, M, L", "Cotton", 499, "Bestseller"])
    ws.append(["KW-205", "Hooded Sweatshirt", "Sweatshirts", "Heather Grey", "M, L", "Cotton fleece", 1299.0, ""])
    ws.append(["KW-310", "Kasavu Mundu", "Ethnic Wear", "Off-white with gold border", "Free Size", "Handloom cotton", 899, "Handwoven"])
    ws.append(["KW-999", "KW-999", "", "", "", "", 250, "Sample row with only a code"])
    wb.save(OUT / "apparel.xlsx")


def kitchen_csv() -> None:
    rows = [
        "Product;Price;Size;Colour;Material",
        "Mug en céramique;4,50 €;350 ml;Blanc;Céramique",
        "Bouteille isotherme;19,90 €;1 L;Noir mat;Acier inoxydable",
        "Planche à découper;24,00 €;40 x 30 cm;Naturel;Bois d'acacia",
        "Théière;32,00 €;1,2 L;Bleu;Fonte",
    ]
    (OUT / "kitchen.csv").write_bytes(("\n".join(rows) + "\n").encode("cp1252"))  # what French Excel saves


def furniture_docx() -> None:
    doc = Document()
    doc.add_heading("Teakwood Living — new arrivals", level=1)
    doc.add_paragraph(
        "Our Nilambur teak dining table seats six and is finished in a warm natural oil. It costs ₹48,000. "
        "The matching dining chair has a woven cane seat and sells for ₹6,500 each."
    )
    doc.add_paragraph(
        "New this season: a three-seater sofa in mustard yellow linen with solid teak legs, ₹62,000, "
        "and a round brass-top coffee table, 80 cm across, for ₹18,500."
    )
    doc.add_paragraph("Delivery in Kochi and Thrissur is free. Call 0484 000 0000 for orders.")
    doc.save(OUT / "furniture.docx")


def electronics_pdf() -> None:
    buf = io.BytesIO()
    styles = getSampleStyleSheet()
    table = Table(
        [
            ["Model", "Description", "Colour", "Price"],
            ["Wireless Earbuds Pro", "Noise-cancelling earbuds with charging case", "White", "₹4,999"],
            ["Smart Watch 2", "Fitness watch with AMOLED screen", "Midnight Black", "₹7,499"],
            ["Bluetooth Speaker Mini", "Water-resistant portable speaker", "Teal", "₹2,299"],
        ],
        repeatRows=1,
    )
    # A font with a ₹ glyph; the built-in Helvetica would write a wrong character into the PDF.
    fonts = OUT.parent / "pictalog" / "fonts"
    pdfmetrics.registerFont(TTFont("DejaVuSans", str(fonts / "DejaVuSans.ttf")))
    pdfmetrics.registerFont(TTFont("DejaVuSans-Bold", str(fonts / "DejaVuSans-Bold.ttf")))
    table.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("FONTNAME", (0, 0), (-1, -1), "DejaVuSans"),
        ("FONTNAME", (0, 0), (-1, 0), "DejaVuSans-Bold"),
    ]))
    SimpleDocTemplate(buf, pagesize=A4).build([Paragraph("Volt Gadgets — dealer price list", styles["Title"]), Spacer(1, 12), table])
    (OUT / "electronics.pdf").write_bytes(buf.getvalue())


def pricelist_jpg() -> None:
    """A phone photo of a printed price list: slightly rotated paper on a table."""
    paper = Image.new("RGB", (900, 700), "#fbfaf6")
    draw = ImageDraw.Draw(paper)
    try:
        title = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 40)
        body = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 30)
    except OSError:
        title = body = ImageFont.load_default()
    draw.text((60, 50), "Spice Garden — Price List", fill="#222", font=title)
    lines = [
        ("Black Pepper (Tellicherry), 250 g", "Rs. 320"),
        ("Green Cardamom, 100 g", "Rs. 450"),
        ("Cinnamon Sticks, 200 g", "Rs. 180"),
        ("Turmeric Powder, 500 g", "Rs. 140"),
    ]
    for i, (name, price) in enumerate(lines):
        y = 160 + i * 90
        draw.text((60, y), name, fill="#333", font=body)
        draw.text((690, y), price, fill="#333", font=body)
        draw.line((60, y + 55, 840, y + 55), fill="#ddd", width=2)
    photo = Image.new("RGB", (1100, 900), "#8a6f52")
    photo.paste(paper.rotate(2.5, expand=True, fillcolor="#8a6f52"), (90, 80))
    photo.filter(ImageFilter.GaussianBlur(0.6)).save(OUT / "pricelist.jpg", quality=88)


def footwear_xlsx() -> None:
    """A notes sheet before the price list, colours to split into variants, size ranges and tax columns to leave."""
    wb = Workbook()
    notes = wb.active
    notes.title = "Read me"
    notes.append(["Stride Footwear — dealer price list, November 2026"])
    notes.append(["Prices are MRP and include tax. Minimum order 12 pairs per style."])
    notes.append(["Questions? Write to orders@stride.example"])
    ws = wb.create_sheet("Price list")
    ws.append(["Stride Footwear — Winter 2026"])
    ws["A1"].font = Font(bold=True, size=14)
    ws.append([])
    ws.append(["Style No", "Product", "Category", "Colours", "Sizes", "Upper", "HSN", "GST %", "MRP"])
    for cell in ws[3]:
        cell.font = Font(bold=True)
    ws.append(["SF-01", "Kolhapuri Leather Chappal", "Men", "Tan / Dark Brown", "6-11", "Vegetable-tanned leather", "6403", "12", "Rs. 1,299/-"])
    ws.append(["SF-02", "Canvas Low-top Sneaker", "Unisex", "White / Navy / Olive", "5-11", "Cotton canvas", "6404", "12", "Rs. 1,799/-"])
    ws.append(["SF-03", "Embroidered Mojari", "Women", "Maroon / Gold", "4-8", "Velvet with zari work", "6403", "12", "Rs. 2,450/-"])
    ws.append(["SF-04", "Trail Running Shoe", "Men", "Charcoal / Electric Blue", "7-11", "Breathable mesh", "6404", "18", "Rs. 3,999/-"])
    ws.append(["SF-05", "Rubber Flip-flop", "Unisex", "Black", "6-11", "Natural rubber", "6402", "5", "Rs. 349/-"])
    wb.save(OUT / "footwear.xlsx")


GROCERY_HEADER = ["Code", "Item Name", "हिंदी नाम", "Brand", "Pack Size", "Price (₹)", "Description"]
GROCERY_ROWS = [
    ["AP-101", "Basmati Rice", "बासमती चावल", "Annapoorna", "1 kg", "₹ 145.00", "Aged long-grain rice in a clear pouch"],
    ["AP-102", "Basmati Rice", "बासमती चावल", "Annapoorna", "5 kg", "₹ 680.00", "Aged long-grain rice in a woven sack"],
    ["AP-201", "Toor Dal", "अरहर दाल", "Annapoorna", "500 g", "₹ 89.00", "Unpolished split pigeon peas"],
    ["AP-202", "Toor Dal", "अरहर दाल", "Annapoorna", "1 kg", "₹ 172.00", "Unpolished split pigeon peas"],
    ["KG-301", "Cold-Pressed Coconut Oil", "नारियल तेल", "Kera Gold", "500 ml", "₹ 210.00", "Wood-pressed oil in a glass bottle"],
    ["KG-302", "Cold-Pressed Coconut Oil", "नारियल तेल", "Kera Gold", "1,000 ml", "₹ 399.00", "Wood-pressed oil in a glass bottle"],
    ["GK-401", "Desi Ghee", "देसी घी", "Gokul", "200 ml", "₹ 155.00", "Cow ghee in a brass-coloured tin"],
    ["AP-501", "Organic Jaggery", "गुड़", "Annapoorna", "1 kg", "₹ 120.00", "Sugarcane jaggery blocks"],
    ["AV-601", "Masala Chai", "मसाला चाय", "Assam Valley", "250 g", "₹ 185.00", "Black tea with cardamom and ginger in a tin"],
]


def _grocery_csv(rows: list[list[str]]) -> bytes:
    buf = io.StringIO()
    csv.writer(buf).writerows([GROCERY_HEADER, *rows])
    return buf.getvalue().encode("utf-8-sig")  # what Google Sheets and Excel's "CSV UTF-8" save


def grocery_csv() -> None:
    """Pack sizes as separate rows of one product, and the same list changed for a second upload to the same catalog:
    a price changed, a pack size changed, one product dropped and one added."""
    (OUT / "grocery.csv").write_bytes(_grocery_csv(GROCERY_ROWS))
    updated = [row.copy() for row in GROCERY_ROWS if row[0] != "GK-401"]
    for row in updated:
        if row[0] == "AP-102":
            row[5] = "₹ 699.00"
        if row[0] == "AV-601":
            row[4], row[5] = "500 g", "₹ 349.00"
    updated.append(["KG-303", "Groundnut Oil", "मूंगफली तेल", "Kera Gold", "1 L", "₹ 245.00", "Filtered groundnut oil in a plastic bottle"])
    (OUT / "grocery-update.csv").write_bytes(_grocery_csv(updated))


def handicrafts_json() -> None:
    """A shop's export: products under a key, nested tags, and a "vendor" field to map to Brand by hand."""
    products = [
        {"sku": "SC-11", "title": "Brass Diya", "vendor": "Shilpa Crafts", "product_type": "Home decor",
         "color": "Antique brass", "size": "10 cm", "price": "650.00",
         "description": "Hand-cast oil lamp with a peacock handle", "tags": ["diwali", "brass"]},
        {"sku": "SC-12", "title": "Channapatna Toy Train", "vendor": "Shilpa Crafts", "product_type": "Toys",
         "color": "Red, Yellow", "material": "Ivory wood with lac colours", "price": "1,150.00",
         "description": "Three-carriage wooden pull-along train", "tags": ["kids", "wooden"]},
        {"sku": "SC-13", "title": "Madhubani Painting — Fish Pair", "vendor": "Mithila Art House",
         "product_type": "Wall art", "size": "30 x 40 cm", "material": "Natural colours on handmade paper",
         "price": "2,800.00", "description": "Two fish in black and red line work", "tags": ["painting"]},
        {"sku": "SC-14", "title": "Blue Pottery Vase", "vendor": "Jaipur Blue", "product_type": "Home decor",
         "color": "Cobalt blue and white", "size": "25 cm", "price": "1,450.00",
         "description": "Quartz-clay vase with floral pattern", "tags": ["pottery", "jaipur"]},
        {"sku": "SC-15", "title": "Terracotta Planter", "vendor": "Shilpa Crafts", "product_type": "Garden",
         "size": "Small / Large", "material": "Terracotta", "price": "480.00",
         "description": "Hand-thrown pot with a drainage hole", "tags": ["garden"]},
    ]
    data = {"shop": "Shilpa Crafts", "exported_at": "2026-10-27T10:00:00+05:30", "products": products}
    (OUT / "handicrafts.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def bakery_txt() -> None:
    """A menu typed as a chat message, with no table: read by the AI on the Mac."""
    (OUT / "bakery.txt").write_text(
        "Hi all! 🎂 This week's menu from Crumb & Co.\n"
        "\n"
        "Chocolate truffle cake – half kg ₹550, 1 kg ₹1,050\n"
        "Red velvet cupcakes, box of 6 – ₹420\n"
        "Butter croissant ₹90 each (min 4)\n"
        "Sourdough loaf, 600 g – ₹220\n"
        "Banana walnut bread – ₹350\n"
        "\n"
        "Order by Thursday 6 pm for weekend delivery in Kochi. Reply here to order 🙏\n",
        encoding="utf-8",
    )


def languages() -> None:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from eval_languages import photo, xlsx
    from language_samples import LANGUAGES, lines

    folder = OUT / "languages"
    folder.mkdir(exist_ok=True)
    for language in LANGUAGES:
        stem = language.name.lower()
        (folder / f"{stem}.xlsx").write_bytes(xlsx(language))
        (folder / f"{stem}.txt").write_text("\n".join(lines(language)) + "\n", encoding="utf-8")
        (folder / f"{stem}-pricelist.jpg").write_bytes(photo(language))


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    apparel_xlsx()
    kitchen_csv()
    furniture_docx()
    electronics_pdf()
    pricelist_jpg()
    footwear_xlsx()
    grocery_csv()
    handicrafts_json()
    bakery_txt()
    languages()
    print("\n".join(sorted(p.name for p in OUT.iterdir())))
