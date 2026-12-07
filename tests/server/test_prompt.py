from pictalog.catalog.prompt import STUDIO, build_prompt, build_subject, seed_for
from pictalog.models import Product, Variant


def test_build_prompt_full():
    product = Product(name="Classic Tee", brand="Acme", category="Apparel", description="Soft cotton crew neck")
    variant = Variant(colour="Red", material="Cotton", size="M")
    assert build_prompt(product, variant) == (
        "Professional studio product photograph of Classic Tee by Acme in Red made of Cotton (Apparel). "
        "Soft cotton crew neck. " + STUDIO
    )


def test_build_prompt_keeps_sizes_with_units():
    # "size M" made the model print an M on the shirt; sizes with units (1 L, 350 ml) change how a product looks.
    bottle = build_prompt(Product(name="Steel Bottle"), Variant(size="1 L"))
    assert bottle.startswith("Professional studio product photograph of Steel Bottle, 1 L. ")
    assert build_prompt(Product(name="Rice"), Variant(size="5kg")).startswith("Professional studio product photograph of Rice, 5kg. ")
    for size in ("M", "XL", "Free Size", "8", "32"):
        assert build_prompt(Product(name="Tee"), Variant(size=size)).startswith("Professional studio product photograph of Tee. ")


def test_build_prompt_name_only():
    assert build_prompt(Product(name="Mug"), Variant()) == "Professional studio product photograph of Mug. " + STUDIO


def test_build_prompt_description_only_is_the_subject():
    prompt = build_prompt(Product(description="Blue ceramic mug"), Variant())
    assert prompt == "Professional studio product photograph of Blue ceramic mug. " + STUDIO


def test_build_prompt_truncates_description():
    prompt = build_prompt(Product(name="Mug", description="x" * 500), Variant())
    assert "x" * 300 in prompt and "x" * 301 not in prompt


def test_studio_wording():
    assert STUDIO == (
        "Single product, centered, standing on a seamless light neutral grey paper backdrop that curves into the floor, "
        "a soft natural shadow beneath it, soft even studio lighting, sharp focus, high detail, true-to-life colours, "
        "photorealistic e-commerce photo, no added text, letters, numbers or watermark."
    )


def test_seed_shared_by_variants():
    assert seed_for("acme|tee", 0) == seed_for("acme|tee", 0)
    assert seed_for("acme|tee", 1) == seed_for("acme|tee", 0) + 1
    assert seed_for("acme|tee", 0) != seed_for("acme|mug", 0)


def test_build_subject_is_the_prompt_without_framing():
    product = Product(name="Théière", category="Cuisine")
    variant = Variant(colour="Bleu", material="Fonte", size="1,2 L")
    assert build_subject(product, variant) == "Théière in Bleu made of Fonte, 1,2 L (Cuisine)."
    assert build_prompt(product, variant) == f"Professional studio product photograph of {build_subject(product, variant)} {STUDIO}"
