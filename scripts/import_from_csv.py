"""
Import all products from simplified CSV
"""
import asyncio
import csv
import os
import re
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from uuid import uuid4

def slugify(text):
    if not text:
        return "product"
    text = str(text).lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text)
    return text.strip('-')

def parse_price(price_str):
    if not price_str or price_str in [None, "", "null", "0"]:
        return 0
    try:
        return int(float(str(price_str)) * 100)
    except:
        return 0

async def import_products():
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'celestiaglow')
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("=" * 80)
    print("IMPORTING ALL SHOPIFY PRODUCTS FROM CSV")
    print("=" * 80)
    
    # Read CSV
    products = []
    with open('/app/data/complete_shopify_export.csv', 'r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            products.append(row)
    
    print(f"\nFound {len(products)} products in CSV")
    
    # Clear existing
    result = await db.products.delete_many({})
    print(f"Cleared {result.deleted_count} existing products\n")
    
    # Process each product
    products_to_insert = []
    stats = {"with_price": 0, "zero_price": 0}
    
    for idx, row in enumerate(products, 1):
        price_cents = parse_price(row.get('Price'))
        compare_cents = parse_price(row.get('ComparePrice'))
        inventory = int(row.get('Inventory', 0))
        
        if price_cents > 0:
            stats["with_price"] += 1
        else:
            stats["zero_price"] += 1
        
        is_active = (
            row.get('Published', '').upper() == 'TRUE' and
            row.get('Status', '').lower() == 'active' and
            price_cents > 0 and
            inventory > 0
        )
        
        product = {
            "id": str(uuid4()),
            "name": row.get('Title', 'Untitled'),
            "slug": row.get('Handle') or slugify(row.get('Title', 'product')),
            "price_cents": price_cents,
            "compare_at_cents": compare_cents if compare_cents > 0 else None,
            "inventory_count": inventory,
            "image_url": row.get('Image', 'https://via.placeholder.com/400x400'),
            "short_description": row.get('Body', '')[:200],
            "detailed_description": row.get('Body', ''),
            "vendor": row.get('Vendor', 'CelestiaGlow'),
            "product_type": row.get('Product type', 'Beauty Product'),
            "tags": [t.strip() for t in row.get('Tags', '').split(',') if t.strip()],
            "active": is_active,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        products_to_insert.append(product)
        
        status = "💰" if price_cents > 0 else "📝"
        price_display = f"${price_cents/100:.2f}" if price_cents > 0 else "DRAFT"
        print(f"{status} [{idx:2d}] {product['name'][:55]:<55} | {price_display}")
    
    # Insert all
    if products_to_insert:
        result = await db.products.insert_many(products_to_insert)
        print(f"\n{'='*80}")
        print(f"✅ Successfully imported {len(result.inserted_ids)} products!")
        print(f"   💰 Products with pricing: {stats['with_price']}")
        print(f"   📝 Draft products: {stats['zero_price']}")
        print(f"   🟢 Active & ready to sell: {sum(1 for p in products_to_insert if p['active'])}")
        print(f"{'='*80}\n")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(import_products())
