import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import uuid
from datetime import datetime, timezone
import os

# Connect to MongoDB
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# Base scents with descriptions
SCENTS = {
    "STS": {
        "name": "Starlight Skies",
        "description": "Calming essence of a starlit night with notes of lavender and moonflower",
        "benefits": "Promotes relaxation and tranquility"
    },
    "LBZ": {
        "name": "Lilac Breeze",
        "description": "Sweet aroma of blooming lilac gardens",
        "benefits": "Creates a refreshing and uplifting atmosphere"
    },
    "VAN": {
        "name": "Vanilla",
        "description": "Warm and comforting scent of pure vanilla",
        "benefits": "Perfect for creating a cozy and inviting space"
    },
    "CNL": {
        "name": "Cinnamon Leaf",
        "description": "Spicy and invigorating scent of cinnamon",
        "benefits": "Adds warmth and energy to any room"
    },
    "RLC": {
        "name": "Red Lava Citrus",
        "description": "Vibrant blend of citrus with volcanic undertones",
        "benefits": "Energizing and uplifting"
    },
    "EUP": {
        "name": "Eucalyptus Peppermint",
        "description": "Invigorating eucalyptus with cool peppermint",
        "benefits": "Clears the mind and soothes the senses"
    },
    "SOR": {
        "name": "Sweet Orange",
        "description": "Cheerful and sweet aroma of fresh oranges",
        "benefits": "Promotes positivity and joy"
    },
    "TTR": {
        "name": "Tea Tree",
        "description": "Purifying and refreshing scent of tea tree oil",
        "benefits": "Creates a clean and revitalizing atmosphere"
    },
    "WML": {
        "name": "Sweet Juicy Watermelon",
        "description": "Delightful and refreshing scent of ripe watermelon",
        "benefits": "Evokes a sense of summer fun"
    },
    "LMN": {
        "name": "Lemon",
        "description": "Zesty and invigorating scent of fresh lemons",
        "benefits": "Promotes clarity and focus"
    },
    "SAP": {
        "name": "Sweet Apple",
        "description": "Sweet and comforting aroma of freshly picked apples",
        "benefits": "Creates a cozy and inviting ambiance"
    },
    "HDS": {
        "name": "Hidden Springs",
        "description": "Serene and refreshing scent of hidden springs",
        "benefits": "Promotes a sense of calm and renewal"
    }
}

async def get_category_id(cat_name):
    """Get category ID by name"""
    cat = await db.categories.find_one({"name": cat_name}, {"_id": 0})
    return cat["id"] if cat else None

async def clear_existing_products():
    """Clear existing products"""
    result = await db.products.delete_many({})
    print(f"Cleared {result.deleted_count} existing products")

async def create_candles():
    """Create all candle products"""
    cat_id = await get_category_id("Candles")
    if not cat_id:
        print("Candles category not found")
        return
    
    products = []
    sizes = [
        ("3.25oz", 3.25, 1799, 2299),
        ("4oz", 4, 1999, 2499),
        ("8oz", 8, 2999, 3999)
    ]
    
    for scent_code, scent_data in SCENTS.items():
        for size_name, size_oz, price, compare_price in sizes:
            slug = f"candle-{size_name.lower()}-{scent_code.lower()}"
            products.append({
                "id": str(uuid.uuid4()),
                "name": f"CelestiaGlow {size_name} Candle - {scent_data['name']}",
                "slug": slug,
                "category_id": cat_id,
                "short_description": f"{size_name} hand-poured soy candle with {scent_data['name']} scent",
                "detailed_description": f"Experience the {scent_data['description']}. {scent_data['benefits']}. Hand-poured with natural soy wax for a clean, long-lasting burn. Safe for sensitive skin environments.",
                "for_conditions": [],
                "universal_suitability": "Safe for all ages and identities",
                "ingredients": "Natural soy wax, premium fragrance oils, cotton wick",
                "usage_instructions": "Trim wick to 1/4 inch before each use. Burn within sight. Keep away from flammable objects. Keep out of reach of children and pets. Never leave a burning candle unattended.",
                "size": size_name,
                "price_cents": price,
                "compare_at_cents": compare_price,
                "inventory_count": 50,
                "image_url": "https://images.unsplash.com/photo-1602874801006-e08501bd5f0d?w=400&q=80",
                "active": True,
                "tags": ["candles", "aromatherapy", "soy-wax", scent_data['name'].lower().replace(" ", "-")],
                "created_at": datetime.now(timezone.utc).isoformat()
            })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} candle products")

async def create_body_butters():
    """Create all body butter products"""
    cat_id = await get_category_id("Body Butters")
    if not cat_id:
        print("Body Butters category not found")
        return
    
    products = []
    for scent_code, scent_data in SCENTS.items():
        slug = f"body-butter-{scent_code.lower()}"
        products.append({
            "id": str(uuid.uuid4()),
            "name": f"CelestiaGlow Body Butter - {scent_data['name']}",
            "slug": slug,
            "category_id": cat_id,
            "short_description": f"Luxuriously rich body butter with {scent_data['name']} scent",
            "detailed_description": f"Deeply moisturizes and nourishes dry skin with {scent_data['description']}. Formulated with organic shea butter, coconut oil, and vitamin E to comfort eczema-prone, psoriasis-prone, and sensitive skin. Leaves skin soft, supple, and beautifully scented.",
            "for_conditions": ["eczema", "psoriasis", "dermatitis"],
            "universal_suitability": "Nourishing for all skin types, especially beneficial for dry and sensitive skin",
            "ingredients": "Organic shea butter, coconut oil, sweet almond oil, vitamin E, essential oils",
            "usage_instructions": "Apply a generous amount to clean, damp skin and massage until fully absorbed. Use daily for best results. Safe for all ages.",
            "size": "8 oz",
            "price_cents": 2499,
            "compare_at_cents": 3499,
            "inventory_count": 50,
            "image_url": "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80",
            "active": True,
            "tags": ["body-butter", "moisturizer", "sensitive-skin", "eczema-friendly", scent_data['name'].lower().replace(" ", "-")],
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} body butter products")

async def create_soaps():
    """Create all soap products"""
    cat_id = await get_category_id("Soaps")
    if not cat_id:
        print("Soaps category not found")
        return
    
    products = []
    soap_types = [
        ("Shea", "SH", "Luxurious shea butter soap bar", "Organic shea butter, coconut oil, olive oil, essential oils", 899, 1299),
        ("Triple Butter", "TB", "Triple butter formula for exceptional moisture", "Shea butter, cocoa butter, mango butter, coconut oil, olive oil, essential oils", 1099, 1499)
    ]
    
    for soap_name, soap_code, soap_desc, ingredients, price, compare_price in soap_types:
        for scent_code, scent_data in SCENTS.items():
            slug = f"soap-{soap_code.lower()}-{scent_code.lower()}"
            products.append({
                "id": str(uuid.uuid4()),
                "name": f"CelestiaGlow {soap_name} Soap Bar - {scent_data['name']}",
                "slug": slug,
                "category_id": cat_id,
                "short_description": f"{soap_desc} with {scent_data['name']} scent",
                "detailed_description": f"Handcrafted {soap_name.lower()} soap that gently cleanses while deeply moisturizing. Infused with {scent_data['description']}. Formulated to soothe eczema-prone, psoriasis-prone, and sensitive skin without stripping natural oils.",
                "for_conditions": ["eczema", "psoriasis", "dermatitis"],
                "universal_suitability": "Gentle cleansing for all skin types, especially beneficial for sensitive skin",
                "ingredients": ingredients,
                "usage_instructions": "Lather with water and wash over body. Rinse thoroughly. For external use only. Avoid contact with eyes.",
                "size": "5 oz",
                "price_cents": price,
                "compare_at_cents": compare_price,
                "inventory_count": 50,
                "image_url": "https://images.unsplash.com/photo-1600428853151-4c692f22cdcf?w=400&q=80",
                "active": True,
                "tags": ["soap", "handcrafted", "sensitive-skin", "natural", scent_data['name'].lower().replace(" ", "-")],
                "created_at": datetime.now(timezone.utc).isoformat()
            })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} soap products")

async def create_haircare():
    """Create all haircare products"""
    cat_id = await get_category_id("Hair Care")
    if not cat_id:
        print("Hair Care category not found")
        return
    
    products = []
    product_types = [
        ("Dew Gel", "DG", "Lightweight gel for styling and hydration", "Aloe vera gel, glycerin, essential oils, natural preservatives", "4 oz", 1499, 1999),
        ("Elixir Oil", "EO", "Nourishing oil blend for hair and scalp health", "Argan oil, jojoba oil, castor oil, vitamin E, essential oils", "2 oz", 1999, 2699),
        ("Shampoo", "SHMP", "Gentle cleansing shampoo for healthy hair", "Coconut-derived cleansers, aloe vera, glycerin, essential oils", "8 oz", 1799, 2399),
        ("Conditioner", "COND", "Deeply conditioning treatment", "Cetearyl alcohol, shea butter, coconut oil, essential oils", "8 oz", 1799, 2399),
        ("Hair + Skin Oil", "HSO", "Versatile oil for hair shine and skin moisture", "Sweet almond oil, grapeseed oil, jojoba oil, vitamin E, essential oils", "2 oz", 1699, 2299)
    ]
    
    for prod_name, prod_code, prod_desc, ingredients, size, price, compare_price in product_types:
        for scent_code, scent_data in SCENTS.items():
            slug = f"haircare-{prod_code.lower()}-{scent_code.lower()}"
            products.append({
                "id": str(uuid.uuid4()),
                "name": f"CelestiaGlow {prod_name} - {scent_data['name']}",
                "slug": slug,
                "category_id": cat_id,
                "short_description": f"{prod_desc} with {scent_data['name']} scent",
                "detailed_description": f"{prod_desc}. Infused with {scent_data['description']}. Suitable for all hair types. Formulated to be gentle on sensitive scalps and may help soothe irritation.",
                "for_conditions": [],
                "universal_suitability": "Suitable for all hair types and ages",
                "ingredients": ingredients,
                "usage_instructions": f"Apply to {'damp or dry hair' if 'Oil' in prod_name or 'Gel' in prod_name else 'wet hair'}. {'Massage into scalp and rinse' if 'Shampoo' in prod_name else 'Leave in for styling' if 'Gel' in prod_name else 'Apply and rinse after 2-3 minutes' if 'Conditioner' in prod_name else 'Apply a few drops to ends and scalp'}. For external use only.",
                "size": size,
                "price_cents": price,
                "compare_at_cents": compare_price,
                "inventory_count": 50,
                "image_url": "https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&q=80",
                "active": True,
                "tags": ["haircare", prod_name.lower().replace(" ", "-"), "natural", scent_data['name'].lower().replace(" ", "-")],
                "created_at": datetime.now(timezone.utc).isoformat()
            })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} haircare products")

async def create_skincare():
    """Create all skincare products"""
    cat_id = await get_category_id("Skin Care")
    if not cat_id:
        print("Skin Care category not found")
        return
    
    products = []
    product_types = [
        ("Exfoliating Scrub", "ES", "Gently buffs away dead skin cells", "Sugar, coconut oil, vitamin E, essential oils", "6 oz", 1699, 2299, ["Use 1-2 times per week", "Avoid on broken skin"]),
        ("Silk Cream", "SC", "Intense hydration with silky smooth finish", "Shea butter, silk amino acids, hyaluronic acid, essential oils", "4 oz", 2299, 2999, ["Apply to clean skin daily"]),
        ("Face Mask", "FM", "Revitalizing treatment for glowing complexion", "Kaolin clay, aloe vera, honey, essential oils", "4 oz", 1999, 2699, ["Use 1-2 times per week", "Leave on 10-15 minutes"]),
        ("Face Cleanser", "FC", "Gentle foaming cleanser for daily use", "Coconut-derived cleansers, aloe vera, chamomile, essential oils", "6 oz", 1599, 2199, ["Use morning and night"]),
        ("Body Cream", "CR", "Lightweight daily moisturizer", "Aloe vera, shea butter, coconut oil, vitamin E, essential oils", "8 oz", 1899, 2599, ["Apply after shower to damp skin"])
    ]
    
    for prod_name, prod_code, prod_desc, ingredients, size, price, compare_price, instructions in product_types:
        for scent_code, scent_data in SCENTS.items():
            slug = f"skincare-{prod_code.lower()}-{scent_code.lower()}"
            
            # Determine skin condition suitability
            for_conditions = ["eczema", "psoriasis", "dermatitis"] if "Scrub" not in prod_name else []
            
            products.append({
                "id": str(uuid.uuid4()),
                "name": f"CelestiaGlow {prod_name} - {scent_data['name']}",
                "slug": slug,
                "category_id": cat_id,
                "short_description": f"{prod_desc} with {scent_data['name']} scent",
                "detailed_description": f"{prod_desc}. Infused with {scent_data['description']}. {scent_data['benefits']}. {'May help soothe sensitive, eczema-prone, and psoriasis-prone skin.' if for_conditions else 'Suitable for most skin types.'}",
                "for_conditions": for_conditions,
                "universal_suitability": "Formulated for sensitive skin" if for_conditions else "Suitable for all skin types",
                "ingredients": ingredients,
                "usage_instructions": ". ".join(instructions) + ". For external use only. Avoid contact with eyes.",
                "size": size,
                "price_cents": price,
                "compare_at_cents": compare_price,
                "inventory_count": 50,
                "image_url": "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&q=80",
                "active": True,
                "tags": ["skincare", prod_name.lower().replace(" ", "-"), "sensitive-skin", scent_data['name'].lower().replace(" ", "-")],
                "created_at": datetime.now(timezone.utc).isoformat()
            })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} skincare products")

async def create_bundles():
    """Create product bundles"""
    cat_id = await get_category_id("Bundles")
    if not cat_id:
        print("Bundles category not found")
        return
    
    bundles = [
        {
            "name": "Ultimate Relaxation Bundle",
            "slug": "bundle-relaxation",
            "description": "Complete spa experience at home",
            "items": "8oz Starlight Skies Candle, Body Butter, Face Mask",
            "price": 5999,
            "compare": 8499
        },
        {
            "name": "Sensitive Skin Care Set",
            "slug": "bundle-sensitive-care",
            "description": "Gentle care for eczema-prone and sensitive skin",
            "items": "Shea Soap, Body Butter, Silk Cream",
            "price": 4499,
            "compare": 6299
        },
        {
            "name": "Hair Revival Collection",
            "slug": "bundle-hair-revival",
            "description": "Complete haircare routine for healthy locks",
            "items": "Shampoo, Conditioner, Elixir Oil",
            "price": 4999,
            "compare": 6999
        }
    ]
    
    products = []
    for bundle in bundles:
        products.append({
            "id": str(uuid.uuid4()),
            "name": f"CelestiaGlow {bundle['name']}",
            "slug": bundle['slug'],
            "category_id": cat_id,
            "short_description": bundle['description'],
            "detailed_description": f"Save big with our curated {bundle['name']}. Includes: {bundle['items']}. All products are handcrafted with care and formulated for sensitive skin.",
            "for_conditions": ["eczema", "psoriasis", "dermatitis"],
            "universal_suitability": "Perfect for everyone seeking natural self-care",
            "ingredients": "See individual product descriptions",
            "usage_instructions": "Use products as directed on individual labels",
            "size": "Bundle",
            "price_cents": bundle['price'],
            "compare_at_cents": bundle['compare'],
            "inventory_count": 25,
            "image_url": "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&q=80",
            "active": True,
            "tags": ["bundle", "gift-set", "value-pack"],
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} bundle products")

async def create_digital_guides():
    """Create digital guide products"""
    cat_id = await get_category_id("Digital Guides")
    if not cat_id:
        print("Digital Guides category not found")
        return
    
    guides = [
        {
            "name": "Natural Skincare Bible",
            "slug": "guide-skincare-bible",
            "description": "Complete guide to natural skincare for sensitive skin",
            "content": "DIY recipes, ingredient spotlights, routines for eczema and psoriasis",
            "price": 1999
        },
        {
            "name": "Aromatherapy Essentials",
            "slug": "guide-aromatherapy",
            "description": "Harness the power of scents for wellness",
            "content": "Scent profiles, blending guide, therapeutic uses",
            "price": 1499
        },
        {
            "name": "Self-Care Rituals Guide",
            "slug": "guide-selfcare-rituals",
            "description": "Create daily and weekly self-care routines",
            "content": "Morning & evening routines, seasonal care, mindfulness practices",
            "price": 1299
        }
    ]
    
    products = []
    for guide in guides:
        products.append({
            "id": str(uuid.uuid4()),
            "name": f"CelestiaGlow {guide['name']}",
            "slug": guide['slug'],
            "category_id": cat_id,
            "short_description": guide['description'],
            "detailed_description": f"Downloadable PDF guide: {guide['content']}. Instant access upon purchase. No refunds on digital products.",
            "for_conditions": [],
            "universal_suitability": "Information for everyone",
            "ingredients": "N/A - Digital Product",
            "usage_instructions": "Download link will be sent to your email after purchase",
            "size": "PDF",
            "price_cents": guide['price'],
            "compare_at_cents": None,
            "inventory_count": 999,
            "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
            "active": True,
            "tags": ["digital", "guide", "ebook", "instant-download"],
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    
    await db.products.insert_many(products)
    print(f"Created {len(products)} digital guide products")

async def main():
    """Main function to populate all products"""
    print("Starting product population...")
    
    # Clear existing products
    await clear_existing_products()
    
    # Create all product types
    await create_candles()
    await create_body_butters()
    await create_soaps()
    await create_haircare()
    await create_skincare()
    await create_bundles()
    await create_digital_guides()
    
    # Get total count
    total = await db.products.count_documents({})
    print(f"\n✅ Successfully populated {total} products!")
    print("All CelestiaGlow products are now live in your shop!")

if __name__ == "__main__":
    asyncio.run(main())
