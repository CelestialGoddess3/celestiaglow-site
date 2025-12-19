"""
Complete Shopify Product Migration Script
Imports ALL products from the Shopify export (including $0 draft products)
"""

import asyncio
import os
import re
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from uuid import uuid4

def slugify(text):
    """Convert text to URL-friendly slug"""
    if not text:
        return "product"
    text = str(text).lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text)
    return text.strip('-')

def clean_html(html_text):
    """Remove HTML tags from text"""
    if not html_text:
        return ""
    clean = re.sub('<.*?>', '', str(html_text))
    return clean.strip()

def parse_price(price_str):
    """Convert price string to cents (even if $0)"""
    if not price_str or price_str in [None, "", "null"]:
        return 0
    try:
        return int(float(str(price_str)) * 100)
    except:
        return 0

def get_image_url(product):
    """Get the first valid image URL from product data"""
    for field in ["Image Src", "Variant Image", "Image Src.1", "Variant Image.1"]:
        url = product.get(field)
        if url and isinstance(url, str) and url.startswith("http"):
            return url
    return "https://via.placeholder.com/400x400?text=CelestiaGlow+Product"

def parse_tags(tags_str):
    """Convert comma-separated tags string to array"""
    if not tags_str:
        return []
    return [tag.strip() for tag in str(tags_str).split(',')]

# Complete product data extracted from Shopify
COMPLETE_PRODUCTS = [
    {
        "Handle": "celestiaglowâ„¢-single-premium-wax-melt-bars",
        "Title": "CelestiaGlowâ„¢ Single Premium Wax Melt Bars",
        "Body (HTML)": "<p><span>This frosted sky-blue intention candle is designed to calm racing thoughts, ease anxiety, and create a clear inner space for reflection, prayer, or meditation.</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle",
        "Published": "TRUE",
        "Unit price": "5.99",
        "Variant Compare At price": "8.99",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestiaglowâ„¢-single-wax-melt-bars",
        "Title": "CelestiaGlowâ„¢ Single Wax Melt Bars",
        "Body (HTML)": "<p><span>This frosted sky-blue intention candle is designed to calm racing thoughts, ease anxiety, and create a clear inner space for reflection.</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle",
        "Published": "TRUE",
        "Unit price": "4.99",
        "Variant Compare At price": "7.99",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestiaglowâ„¢-single-wax-melt-assorted-premium-mini",
        "Title": "CelestiaGlowâ„¢ Single Wax Melt-Assorted Premium (Mini)",
        "Body (HTML)": "<p><span>Premium wax melt designed for aromatherapy and relaxation.</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "anxiety relief candle, celestiaglow",
        "Published": "TRUE",
        "Unit price": "5.99",
        "Variant Compare At price": None,
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "starlight-butter-bar-ultra-gentle-baby-sensitive-soap",
        "Title": "Starlight Butter Bar: Ultra-Gentle Baby & Hyper-Sensitive Cleansing Bar",
        "Body (HTML)": "<p><span>Tranquil Serenade is crafted to quiet the mind and soften emotional tension while restoring harmony to the nervous system.</span></p>",
        "Vendor": "CelestiaGlow Candles",
        "Product type": "Premium Handmade Candle",
        "Tags": "anxiety relief candle, celestiaglow",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "ethereal-vision-4oz-candle",
        "Title": "Ethereal Vision 4oz candle",
        "Body (HTML)": "<p><span>Ethereal Vision 4oz candle enhances intuition, clarity, and emotional calm.</span></p>",
        "Vendor": "draft",
        "Product type": "Wellness Guide",
        "Tags": "anxiety relief candle, celestiaglow",
        "Published": "TRUE",
        "Unit price": "1.99",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "magnesium-restore-bath-soak",
        "Title": "Magnesium Restore Bath Soak",
        "Body (HTML)": "<p><span>Relaxing bath soak with magnesium to restore calm and peace.</span></p>",
        "Vendor": "Aura cleansing",
        "Product type": "CelestiaGlow",
        "Tags": "anxiety relief, bath soak, relaxation",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "sugar-body-scrub",
        "Title": "Sugar Body Scrub",
        "Body (HTML)": "<p><span>Exfoliating sugar scrub for smooth, radiant skin.</span></p>",
        "Vendor": "Aura cleansing",
        "Product type": "CelestiaGlow",
        "Tags": "body care, exfoliation, scrub",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "scalp-detox-clay-mask",
        "Title": "Scalp Detox Clay Mask",
        "Body (HTML)": "<p><span>Detoxifying clay mask for healthy scalp and hair.</span></p>",
        "Vendor": "Aura Energy",
        "Product type": "CelestiaGlow",
        "Tags": "hair care, scalp treatment, detox",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "herbal-edge-loc-balm",
        "Title": "Herbal Edge & Loc Balm",
        "Body (HTML)": "<p><span>Nourishing balm for edges and locs.</span></p>",
        "Vendor": "Aura Energy",
        "Product type": "CelestiaGlow",
        "Tags": "hair care, loc care, edge control",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "rosemary-mint-growth-oil",
        "Title": "Rosemary Mint Growth Oil",
        "Body (HTML)": "<p><span>Hair growth oil with rosemary and mint.</span></p>",
        "Vendor": "CelestiaGlow",
        "Product type": "Celestial Bloom",
        "Tags": "hair growth, rosemary, mint oil",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "healing-balm",
        "Title": "Healing Balm",
        "Body (HTML)": "<p><span>Multi-purpose healing balm for skin repair.</span></p>",
        "Vendor": "Ascension Collection",
        "Product type": "Balance",
        "Tags": "healing, skin care, balm",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestial-sugar-lip-scrub",
        "Title": "Celestial Sugar Lip Scrub",
        "Body (HTML)": "<p><span>Gentle sugar scrub for soft lips.</span></p>",
        "Vendor": "Balance",
        "Product type": "Calm Energy",
        "Tags": "lip care, scrub, exfoliation",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestiaglow-lip-balm",
        "Title": "CelestiaGlow Lip Balm",
        "Body (HTML)": "<p><span>Nourishing lip balm for hydration and protection.</span></p>",
        "Vendor": "CelestiaGlow",
        "Product type": "manifestation candle",
        "Tags": "lip balm, hydration, protection",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "african-black-therapy-bar",
        "Title": "African Black Therapy Bar",
        "Body (HTML)": "<p><span>African black soap therapy bar for deep cleansing.</span></p>",
        "Vendor": "CelestiaGlow",
        "Product type": "Confidence Candle",
        "Tags": "black soap, cleansing, therapy",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "rose-bloom-facial-bar",
        "Title": "Rose Bloom Facial Bar",
        "Body (HTML)": "<p><span>Gentle rose-infused facial cleansing bar.</span></p>",
        "Vendor": "Aura Reset Candle",
        "Product type": "Boutique Candle Brand",
        "Tags": "facial bar, rose, cleansing",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "honeycomb-healing-bar",
        "Title": "Honeycomb Healing Bar",
        "Body (HTML)": "<p><span>Honey-infused healing bar for skin repair.</span></p>",
        "Vendor": "Aura Reset Candle",
        "Product type": "Boutique Candle Brand",
        "Tags": "honey, healing, skin care",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestial-silk-senstive-bar",
        "Title": "Celestial Silk Sensitive Bar",
        "Body (HTML)": "<p><span>Ultra-gentle cleansing bar for sensitive skin.</span></p>",
        "Vendor": "Aura Reset Candle",
        "Product type": "Boutique Candle Brand",
        "Tags": "sensitive skin, gentle, silk",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "eczema-psoriasis-repair-oil",
        "Title": "Eczema & Psoriasis Repair Oil",
        "Body (HTML)": "<p><span>Therapeutic oil for eczema and psoriasis relief.</span></p>",
        "Vendor": "CelestiaGlow intention candle",
        "Product type": "cleansing candle",
        "Tags": "eczema, psoriasis, repair oil",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "lemongrass-lift-detox-clarifying-oil",
        "Title": "Lemongrass Lift Detox & Clarifying Oil",
        "Body (HTML)": "<p><span>Clarifying oil with lemongrass for detox and lift.</span></p>",
        "Vendor": "CG-SOAK-001",
        "Product type": "CG-HOIL-003",
        "Tags": "lemongrass, detox, clarifying oil",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "lavender-aura-sleep-stillness-oil",
        "Title": "Lavender Aura Sleep & Stillness Oil",
        "Body (HTML)": "<p><span>Calming lavender oil for sleep and stillness.</span></p>",
        "Vendor": "CelestiaGlow intention candle",
        "Product type": "cleansing candle",
        "Tags": "lavender, sleep oil, stillness",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "rosemary-radiance-growth-elixir",
        "Title": "Rosemary Radiance Growth Elixir",
        "Body (HTML)": "<p><span>Hair growth elixir with rosemary for radiance.</span></p>",
        "Vendor": "CelestiaGlow intention candle",
        "Product type": "cleansing candle",
        "Tags": "rosemary, hair growth, radiance",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "untitled-dec8_02-43",
        "Title": "Chamomile Comfort Soothing Oil",
        "Body (HTML)": "<p><span>Soothing chamomile oil for comfort and relaxation.</span></p>",
        "Vendor": "Celestial Repair",
        "Product type": "CG-HAIR-002",
        "Tags": "chamomile, soothing oil, comfort",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "untitled-dec6_04-11",
        "Title": "CelestiaGlowâ„¢ Single Wax Melt (Mini)",
        "Body (HTML)": "<p><span>Mini wax melt for aromatherapy.</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "wax melt, aromatherapy, mini",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestial-body-melt-bar",
        "Title": "Celestial Body Melt Bars",
        "Body (HTML)": "<p><span>Body melt bars for deep hydration.</span></p>",
        "Vendor": "active",
        "Product type": "Body Care",
        "Tags": "body melt, hydration, moisturizer",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestial-body-elixir-melt",
        "Title": "Celestial Body Elixir Melt",
        "Body (HTML)": "<p><span>Luxurious body elixir melt.</span></p>",
        "Vendor": "Ascension Collection",
        "Product type": "Aura Candle",
        "Tags": "body elixir, luxury, moisturizer",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "rosetta-stardust-silk-cream",
        "Title": "Rosetta Stardust Silk Cream",
        "Body (HTML)": "<p><span>Silky cream with rosetta stardust blend.</span></p>",
        "Vendor": "CelestiaGlow intention candle",
        "Product type": "cleansing candle",
        "Tags": "silk cream, rosetta, moisturizer",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "violet-moon-polishing-souffle",
        "Title": "Violet Moon Polishing Soufflé",
        "Body (HTML)": "<p><span>Polishing soufflé with violet moon essence.</span></p>",
        "Vendor": "Home & Garden",
        "Product type": "anxiety relief candle",
        "Tags": "polishing, soufflé, violet moon",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "celestial-silk-dew-cream",
        "Title": "Celestial Silk Dew Cream",
        "Body (HTML)": "<p><span>Silk dew cream for radiant skin.</span></p>",
        "Vendor": "Rosemary Radiance",
        "Product type": "CG-LIP-001-CGLB",
        "Tags": "silk cream, dew, radiance",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "auric-glow-whipped-body-butter",
        "Title": "Auric Glow Whipped Body Butter",
        "Body (HTML)": "<p><span>Whipped body butter with auric glow.</span></p>",
        "Vendor": "anxiety relief candle",
        "Product type": "celestiaglow",
        "Tags": "body butter, auric glow, whipped",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    },
    {
        "Handle": "tranquil-serenade",
        "Title": "Tranquil Serenade",
        "Body (HTML)": "<p><span>Candle for tranquil serenade and peace.</span></p>",
        "Vendor": "anxiety relief candle",
        "Product type": "bedtime ritual",
        "Tags": "tranquil, serenade, peace",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Status": "active"
    }
]

async def migrate_all_products():
    """Migrate ALL products including drafts with $0 prices"""
    # Connect to MongoDB
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    client = AsyncIOMotorClient(mongo_url)
    db = client.celestiaglow
    
    print("=" * 70)
    print("COMPLETE SHOPIFY PRODUCT MIGRATION")
    print("=" * 70)
    print(f"\nConnected to MongoDB")
    print(f"Total products to process: {len(COMPLETE_PRODUCTS)}")
    
    # Clear existing products
    result = await db.products.delete_many({})
    print(f"Cleared {result.deleted_count} existing products\n")
    
    # Track statistics
    stats = {
        "with_price": 0,
        "draft_zero_price": 0,
        "total_imported": 0
    }
    
    products_to_insert = []
    
    for idx, shopify_product in enumerate(COMPLETE_PRODUCTS, 1):
        # Parse prices
        price_cents = parse_price(shopify_product.get('Unit price'))
        compare_at_cents = parse_price(shopify_product.get('Variant Compare At price'))
        
        # Track statistics
        if price_cents > 0:
            stats["with_price"] += 1
        else:
            stats["draft_zero_price"] += 1
        
        # Get inventory
        try:
            inventory = int(shopify_product.get('Variant Inventory Quantity', 0))
        except:
            inventory = 0
        
        # Product is active only if it has price > 0 and inventory > 0
        is_active = (
            shopify_product.get('Published', '').upper() == 'TRUE' and
            shopify_product.get('Status', '').lower() == 'active' and
            price_cents > 0 and
            inventory > 0
        )
        
        product = {
            "id": str(uuid4()),
            "name": shopify_product.get('Title', 'Untitled Product'),
            "slug": shopify_product.get('Handle') or slugify(shopify_product.get('Title', 'product')),
            "price_cents": price_cents,
            "compare_at_cents": compare_at_cents if compare_at_cents > 0 else None,
            "inventory_count": inventory,
            "image_url": get_image_url(shopify_product),
            "short_description": clean_html(shopify_product.get('Body (HTML)', ''))[:200],
            "detailed_description": clean_html(shopify_product.get('Body (HTML)', '')),
            "vendor": shopify_product.get('Vendor', 'CelestiaGlow'),
            "product_type": shopify_product.get('Product type', 'Beauty Product'),
            "tags": parse_tags(shopify_product.get('Tags', '')),
            "active": is_active,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        products_to_insert.append(product)
        
        # Progress indicator
        status_emoji = "💰" if price_cents > 0 else "📝"
        price_display = f"${price_cents/100:.2f}" if price_cents > 0 else "DRAFT ($0.00)"
        print(f"{status_emoji} [{idx:2d}/{len(COMPLETE_PRODUCTS)}] {product['name'][:45]:<45} | {price_display}")
    
    # Insert all products
    if products_to_insert:
        result = await db.products.insert_many(products_to_insert)
        stats["total_imported"] = len(result.inserted_ids)
        
        print("\n" + "=" * 70)
        print("MIGRATION SUMMARY")
        print("=" * 70)
        print(f"✅ Total products imported:     {stats['total_imported']}")
        print(f"💰 Products with pricing:       {stats['with_price']}")
        print(f"📝 Draft products ($0):         {stats['draft_zero_price']}")
        print(f"🟢 Active & ready to sell:     {sum(1 for p in products_to_insert if p['active'])}")
        print(f"🔴 Inactive (needs pricing):   {sum(1 for p in products_to_insert if not p['active'])}")
        print("=" * 70)
        
        print("\n✨ All products successfully migrated to your CelestiaGlow store!")
        print("📝 Draft products ($0) can be updated via the Admin → Products panel")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(migrate_all_products())
