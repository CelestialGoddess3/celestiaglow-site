"""
Shopify Product Migration Script
Imports products from the Shopify export CSV data into MongoDB
"""

import asyncio
import os
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from uuid import uuid4

# Shopify export data
SHOPIFY_PRODUCTS = [
    {
        "Handle": "celestiaglowâ„¢-single-premium-wax-melt-bars",
        "Title": "CelestiaGlowâ„¢ Single Premium Wax Melt Bars",
        "Body (HTML)": "<p><span data-stringify-type=\"ைn\">This frosted sky-blue intention candle is designed to calm racing thoughts, ease anxiety, and create a clear inner space for reflection, prayer, or meditation. Each burn invites mental stillness, spacious peace, and the feeling of your spirit finally exhaling. Intention: quiet clarity • mental reset • nervous-system calm • spiritual stillness. Scent Notes: cool lavender, peppermint, and eucalyptus for a crisp, airy, herbal calm (clean and refreshing rather than sweet).</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle, grounding ritual candle, lavender candle, peace candle, spiritual relaxation",
        "Published": "TRUE",
        "Unit price": "5.99",
        "Variant Compare At price": "8.99",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Variant Image": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/3272F001-6B5B-43B7-86C8-16D8D8B4A1F3.jpg?v=1765022652",
        "Status": "active"
    },
    {
        "Handle": "celestiaglowâ„¢-single-wax-melt-bars",
        "Title": "CelestiaGlowâ„¢ Single Wax Melt Bars",
        "Body (HTML)": "<p><span data-stringify-type=\"ைn\">This frosted sky-blue intention candle is designed to calm racing thoughts, ease anxiety, and create a clear inner space for reflection, prayer, or meditation. Each burn invites mental stillness, spacious peace, and the feeling of your spirit finally exhaling. Intention: quiet clarity • mental reset • nervous-system calm • spiritual stillness. Scent Notes: cool lavender, peppermint, and eucalyptus for a crisp, airy, herbal calm (clean and refreshing rather than sweet).</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle, grounding ritual candle, lavender candle, peace candle, spiritual relaxation",
        "Published": "TRUE",
        "Unit price": "4.99",
        "Variant Compare At price": "7.99",
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Variant Image": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/3272F001-6B5B-43B7-86C8-16D8D8B4A1F3.jpg?v=1765022652",
        "Status": "active"
    },
    {
        "Handle": "celestiaglowâ„¢-single-wax-melt-assorted-premium-mini",
        "Title": "CelestiaGlowâ„¢ Single Wax Melt-Assorted Premium (Mini)",
        "Body (HTML)": "<p><span data-stringify-type=\"ைn\">This frosted sky-blue intention candle is designed to calm racing thoughts, ease anxiety, and create a clear inner space for reflection, prayer, or meditation. Each burn invites mental stillness, spacious peace, and the feeling of your spirit finally exhaling. Intention: quiet clarity • mental reset • nervous-system calm • spiritual stillness. Scent Notes: cool lavender, peppermint, and eucalyptus for a crisp, airy, herbal calm (clean and refreshing rather than sweet).</span></p>",
        "Vendor": "Aura Reset",
        "Product type": "Celestial Candle",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle, grounding ritual candle, lavender candle, peace candle, spiritual relaxation",
        "Published": "TRUE",
        "Unit price": "5.99",
        "Variant Compare At price": None,
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Variant Image": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/3272F001-6B5B-43B7-86C8-16D8D8B4A1F3.jpg?v=1765022652",
        "Status": "active"
    },
    {
        "Handle": "starlight-butter-bar-ultra-gentle-baby-sensitive-soap",
        "Title": "Starlight Butter Bar: Ultra-Gentle Baby & Hyper-Sensitive Cleansing Bar",
        "Body (HTML)": "<p><span data-stringify-type=\"ைn\">Tranquil Serenade is crafted to quiet the mind and soften emotional tension while restoring harmony to the nervous system. Blended with lavender for deep calm, eucalyptus for clearing the breath and refreshing energy flow, and sweet orange for a soft uplifting finish, this candle supports restful sleep, anxiety relief, and peaceful night rituals.</span></p>",
        "Vendor": "CelestiaGlow Candles",
        "Product type": "Premium Handmade Candle",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle, grounding ritual candle, lavender candle, peace candle, spiritual relaxation",
        "Published": "TRUE",
        "Unit price": "0",
        "Variant Compare At price": None,
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Variant Image": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/3272F001-6B5B-43B7-86C8-16D8D8B4A1F3.jpg?v=1765022652",
        "Status": "active"
    },
    {
        "Handle": "ethereal-vision-4oz-candle",
        "Title": "Ethereal Vision 4oz candle",
        "Body (HTML)": "<p><span data-stringify-type=\"ைn\">Ethereal Vision 4oz candle enhances intuition, clarity, and emotional calm. Lavender-blue celestial blend for meditation, inner balance, and peaceful focus.</span></p>",
        "Vendor": "draft",
        "Product type": "elevate-your-routine-the-celestiaglow-multi-path-beauty-wellness-guide",
        "Tags": "anxiety relief candle, celestiaglow, emotional balance candle, grounding ritual candle, lavender candle, peace candle, spiritual relaxation",
        "Published": "TRUE",
        "Unit price": "1.99",
        "Variant Compare At price": None,
        "Variant Inventory Quantity": "1",
        "Image Src": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/54309C23-DC43-472D-ADFA-713ED3C28994.jpg?v=1765022508",
        "Variant Image": "https://cdn.shopify.com/s/files/1/0689/9682/5275/files/3272F001-6B5B-43B7-86C8-16D8D8B4A1F3.jpg?v=1765022652",
        "Status": "active"
    }
]

def slugify(text):
    """Convert text to URL-friendly slug"""
    import re
    text = text.lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text)
    return text.strip('-')

def clean_html(html_text):
    """Remove HTML tags from text"""
    import re
    if not html_text:
        return ""
    clean = re.sub('<.*?>', '', html_text)
    return clean.strip()

def parse_price(price_str):
    """Convert price string to cents"""
    if not price_str or price_str == "0" or price_str == 0:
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
    return "https://via.placeholder.com/400x400?text=Product"

def parse_tags(tags_str):
    """Convert comma-separated tags string to array"""
    if not tags_str:
        return []
    return [tag.strip() for tag in str(tags_str).split(',')]

async def migrate_products():
    """Main migration function"""
    # Connect to MongoDB
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    client = AsyncIOMotorClient(mongo_url)
    db = client.celestiaglow
    
    print("Connected to MongoDB")
    print(f"Starting migration of {len(SHOPIFY_PRODUCTS)} products...")
    
    # Clear existing products
    result = await db.products.delete_many({})
    print(f"Cleared {result.deleted_count} existing products")
    
    # Prepare products for insertion
    products_to_insert = []
    
    for shopify_product in SHOPIFY_PRODUCTS:
        # Parse price
        price_cents = parse_price(shopify_product.get('Unit price'))
        compare_at_cents = parse_price(shopify_product.get('Variant Compare At price'))
        
        # Only import products with valid prices (skip $0 products)
        if price_cents == 0:
            print(f"Skipping '{shopify_product.get('Title')}' - price is $0")
            continue
        
        # Get inventory
        try:
            inventory = int(shopify_product.get('Variant Inventory Quantity', 0))
        except:
            inventory = 0
        
        # Check if published and active
        is_active = (
            shopify_product.get('Published', '').upper() == 'TRUE' and
            shopify_product.get('Status', '').lower() == 'active' and
            inventory > 0
        )
        
        product = {
            "id": str(uuid4()),
            "name": shopify_product.get('Title', 'Untitled Product'),
            "slug": shopify_product.get('Handle') or slugify(shopify_product.get('Title', 'product')),
            "priceCents": price_cents,
            "compareAtCents": compare_at_cents if compare_at_cents > 0 else None,
            "inventoryCount": inventory,
            "imageUrl": get_image_url(shopify_product),
            "shortDescription": clean_html(shopify_product.get('Body (HTML)', ''))[:200],
            "detailedDescription": clean_html(shopify_product.get('Body (HTML)', '')),
            "vendor": shopify_product.get('Vendor', 'CelestiaGlow'),
            "productType": shopify_product.get('Product type', 'Beauty Product'),
            "tags": parse_tags(shopify_product.get('Tags', '')),
            "active": is_active,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        
        products_to_insert.append(product)
        print(f"✓ Prepared: {product['name']} - ${price_cents/100:.2f}")
    
    # Insert all products
    if products_to_insert:
        result = await db.products.insert_many(products_to_insert)
        print(f"\n✅ Successfully migrated {len(result.inserted_ids)} products!")
        
        # Display summary
        print("\n" + "="*60)
        print("MIGRATION SUMMARY")
        print("="*60)
        for product in products_to_insert:
            active_status = "✓ Active" if product['active'] else "✗ Inactive"
            price_display = f"${product['priceCents']/100:.2f}"
            if product.get('compareAtCents'):
                price_display += f" (was ${product['compareAtCents']/100:.2f})"
            print(f"{active_status} | {product['name'][:50]:<50} | {price_display}")
        print("="*60)
    else:
        print("\n⚠️  No valid products to migrate (all products had $0 price)")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(migrate_products())
