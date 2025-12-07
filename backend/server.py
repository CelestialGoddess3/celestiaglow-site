from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET', 'celestiaglow_jwt_secret_key_2025')
JWT_ALGORITHM = "HS256"

# Stripe configuration
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password_hash: str
    name: str
    role: str = "user"  # user or admin
    address: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    description: Optional[str] = None

class Subcategory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category_id: str
    name: str
    slug: str

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    category_id: str
    subcategory_id: Optional[str] = None
    short_description: str
    detailed_description: str
    for_conditions: List[str] = []  # eczema, psoriasis, dermatitis
    universal_suitability: str = "Safe for all ages and identities"
    ingredients: str
    usage_instructions: str
    size: str
    price_cents: int
    compare_at_cents: Optional[int] = None
    inventory_count: int
    image_url: str
    active: bool = True
    tags: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    slug: str
    category_id: str
    subcategory_id: Optional[str] = None
    short_description: str
    detailed_description: str
    for_conditions: List[str] = []
    universal_suitability: str = "Safe for all ages and identities"
    ingredients: str
    usage_instructions: str
    size: str
    price_cents: int
    compare_at_cents: Optional[int] = None
    inventory_count: int
    image_url: str
    active: bool = True
    tags: List[str] = []

class CartItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    product_id: str
    quantity: int
    added_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[Dict[str, Any]]
    total_cents: int
    status: str = "pending"  # pending, completed, cancelled
    stripe_session_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Routine(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: Optional[str] = None
    title: str
    time_of_day: str  # Morning, Evening, Weekly, Monthly, As Needed
    category: str  # Daily, Weekly, Monthly, Energy, Self-Love, etc.
    description: str
    steps: List[str] = []
    products: List[str] = []
    duration: Optional[str] = None
    type: Optional[str] = None  # For backward compatibility
    body: Optional[str] = None  # For backward compatibility
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RoutineCreate(BaseModel):
    slug: Optional[str] = None
    title: str
    time_of_day: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    steps: List[str] = []
    products: List[str] = []
    duration: Optional[str] = None
    type: Optional[str] = None  # For backward compatibility
    body: Optional[str] = None  # For backward compatibility

class LiveEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str
    title: str
    schedule: str
    url: str

class LiveEventCreate(BaseModel):
    platform: str
    title: str
    schedule: str
    url: str

class VrLink(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    url: str

class VrLinkCreate(BaseModel):
    title: str
    description: str
    url: str

class Subscription(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    status: str = "active"  # active, cancelled, expired
    tier: str = "premium"
    start_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    end_date: Optional[datetime] = None
    stripe_subscription_id: Optional[str] = None

class Game(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    name: str
    description: str

class GameCreate(BaseModel):
    slug: str
    name: str
    description: str

class GameSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    game_id: str
    score: int
    points_awarded: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GameSessionCreate(BaseModel):
    game_id: str
    score: int

class UserActivity(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    activity_type: str  # game_play, product_view, product_purchase, routine_view, page_view, etc.
    activity_data: Dict[str, Any] = {}  # Flexible field for additional data
    session_duration: Optional[int] = None  # Duration in seconds
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserActivityCreate(BaseModel):
    activity_type: str
    activity_data: Dict[str, Any] = {}
    session_duration: Optional[int] = None

class LoyaltyAccount(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    points: int = 0
    tier: str = "bronze"  # bronze, silver, gold

class LoyaltyTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    delta_points: int
    reason: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Reward(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    name: str
    description: str
    points_required: int
    discount_type: str  # percentage or fixed
    discount_value: int

class RewardCreate(BaseModel):
    slug: str
    name: str
    description: str
    points_required: int
    discount_type: str
    discount_value: int

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    user_id: Optional[str] = None
    amount: float
    currency: str
    payment_status: str = "pending"
    metadata: Optional[Dict[str, str]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============ AUTH HELPERS ============

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=30)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_admin(user: dict = Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ============ AUTH ROUTES ============

@api_router.post("/auth/signup")
async def signup(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        name=user_data.name
    )
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    # Create loyalty account for new user
    loyalty = LoyaltyAccount(user_id=user.id)
    loyalty_doc = loyalty.model_dump()
    await db.loyalty_accounts.insert_one(loyalty_doc)
    
    token = create_token(user.id, user.email, user.role)
    return {"token": token, "user": {"id": user.id, "email": user.email, "name": user.name, "role": user.role}}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"], user["role"])
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"]}}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"], "address": user.get("address")}

@api_router.put("/auth/me")
async def update_me(name: Optional[str] = None, address: Optional[str] = None, user: dict = Depends(get_current_user)):
    update_data = {}
    if name:
        update_data["name"] = name
    if address:
        update_data["address"] = address
    
    if update_data:
        await db.users.update_one({"id": user["id"]}, {"$set": update_data})
    
    updated_user = await db.users.find_one({"id": user["id"]}, {"_id": 0})
    return {"id": updated_user["id"], "email": updated_user["email"], "name": updated_user["name"], "role": updated_user["role"], "address": updated_user.get("address")}

# ============ CATEGORY ROUTES ============

@api_router.get("/categories")
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).to_list(100)
    return categories

@api_router.get("/categories/{category_id}/subcategories")
async def get_subcategories(category_id: str):
    subcategories = await db.subcategories.find({"category_id": category_id}, {"_id": 0}).to_list(100)
    return subcategories

# ============ PRODUCT ROUTES ============

@api_router.get("/products")
async def get_products(category_id: Optional[str] = None, subcategory_id: Optional[str] = None):
    query = {"active": True, "inventory_count": {"$gt": 0}}
    if category_id:
        query["category_id"] = category_id
    if subcategory_id:
        query["subcategory_id"] = subcategory_id
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    for product in products:
        if isinstance(product.get('created_at'), str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
    return products

@api_router.get("/products/{slug}")
async def get_product(slug: str):
    product = await db.products.find_one({"slug": slug}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if isinstance(product.get('created_at'), str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    return product

# ============ ADMIN PRODUCT ROUTES ============

@api_router.get("/admin/products")
async def admin_get_products(user: dict = Depends(get_current_admin)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    for product in products:
        if isinstance(product.get('created_at'), str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
    return products

@api_router.post("/admin/products")
async def admin_create_product(product_data: ProductCreate, user: dict = Depends(get_current_admin)):
    product = Product(**product_data.model_dump())
    doc = product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.products.insert_one(doc)
    return product

@api_router.put("/admin/products/{product_id}")
async def admin_update_product(product_id: str, product_data: ProductCreate, user: dict = Depends(get_current_admin)):
    update_doc = product_data.model_dump()
    await db.products.update_one({"id": product_id}, {"$set": update_doc})
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if isinstance(product.get('created_at'), str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    return product

@api_router.delete("/admin/products/{product_id}")
async def admin_delete_product(product_id: str, user: dict = Depends(get_current_admin)):
    await db.products.update_one({"id": product_id}, {"$set": {"active": False}})
    return {"message": "Product archived"}

# ============ CART ROUTES ============

@api_router.get("/cart")
async def get_cart(user: dict = Depends(get_current_user)):
    cart_items = await db.cart.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    
    # Populate with product details
    for item in cart_items:
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            item["product"] = product
        if isinstance(item.get('added_at'), str):
            item['added_at'] = datetime.fromisoformat(item['added_at'])
    
    return cart_items

@api_router.post("/cart")
async def add_to_cart(product_id: str, quantity: int, user: dict = Depends(get_current_user)):
    # Check if item already in cart
    existing = await db.cart.find_one({"user_id": user["id"], "product_id": product_id}, {"_id": 0})
    if existing:
        await db.cart.update_one(
            {"user_id": user["id"], "product_id": product_id},
            {"$inc": {"quantity": quantity}}
        )
        return {"message": "Cart updated"}
    
    cart_item = CartItem(user_id=user["id"], product_id=product_id, quantity=quantity)
    doc = cart_item.model_dump()
    doc['added_at'] = doc['added_at'].isoformat()
    await db.cart.insert_one(doc)
    return {"message": "Added to cart"}

@api_router.delete("/cart/{item_id}")
async def remove_from_cart(item_id: str, user: dict = Depends(get_current_user)):
    await db.cart.delete_one({"id": item_id, "user_id": user["id"]})
    return {"message": "Removed from cart"}

@api_router.put("/cart/{item_id}")
async def update_cart_quantity(item_id: str, quantity: int, user: dict = Depends(get_current_user)):
    await db.cart.update_one({"id": item_id, "user_id": user["id"]}, {"$set": {"quantity": quantity}})
    return {"message": "Cart updated"}

# ============ CHECKOUT ROUTES ============

@api_router.post("/checkout/create-session")
async def create_checkout_session(request: Request, user: dict = Depends(get_current_user)):
    # Get cart items
    cart_items = await db.cart.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    # Calculate total
    total_cents = 0
    order_items = []
    for item in cart_items:
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if not product:
            continue
        total_cents += product["price_cents"] * item["quantity"]
        order_items.append({
            "product_id": product["id"],
            "name": product["name"],
            "quantity": item["quantity"],
            "price_cents": product["price_cents"]
        })
    
    # Get origin from request
    body = await request.json()
    origin_url = body.get("origin_url", str(request.base_url).rstrip('/'))
    
    # Create order
    order = Order(
        user_id=user["id"],
        items=order_items,
        total_cents=total_cents,
        status="pending"
    )
    order_doc = order.model_dump()
    order_doc['created_at'] = order_doc['created_at'].isoformat()
    await db.orders.insert_one(order_doc)
    
    # Create Stripe checkout session
    host_url = origin_url
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    success_url = f"{origin_url}/checkout-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/cart"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(total_cents / 100),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"order_id": order.id, "user_id": user["id"]}
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Save payment transaction
    transaction = PaymentTransaction(
        session_id=session.session_id,
        user_id=user["id"],
        amount=float(total_cents / 100),
        currency="usd",
        payment_status="pending",
        metadata={"order_id": order.id}
    )
    trans_doc = transaction.model_dump()
    trans_doc['created_at'] = trans_doc['created_at'].isoformat()
    trans_doc['updated_at'] = trans_doc['updated_at'].isoformat()
    await db.payment_transactions.insert_one(trans_doc)
    
    # Update order with session_id
    await db.orders.update_one({"id": order.id}, {"$set": {"stripe_session_id": session.session_id}})
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def check_payment_status(session_id: str, user: dict = Depends(get_current_user)):
    # Check if already processed
    transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    if transaction["payment_status"] == "paid":
        return {"status": "complete", "payment_status": "paid"}
    
    # Query Stripe
    host_url = str(os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001'))
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_status = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction
    if checkout_status.payment_status == "paid" and transaction["payment_status"] != "paid":
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": "paid", "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        
        # Update order
        order_id = transaction["metadata"].get("order_id")
        await db.orders.update_one({"id": order_id}, {"$set": {"status": "completed"}})
        
        # Clear cart
        await db.cart.delete_many({"user_id": user["id"]})
        
        # Award loyalty points (1 point per dollar)
        points = int(transaction["amount"])
        await award_loyalty_points(user["id"], points, "Purchase")
    
    return checkout_status.model_dump()

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ============ ORDER ROUTES ============

@api_router.get("/orders")
async def get_orders(user: dict = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for order in orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

# ============ ROUTINE ROUTES ============

@api_router.get("/routines")
async def get_routines(type: Optional[str] = None):
    query = {}
    if type:
        query["type"] = type
    routines = await db.routines.find(query, {"_id": 0}).to_list(100)
    for routine in routines:
        if isinstance(routine.get('created_at'), str):
            routine['created_at'] = datetime.fromisoformat(routine['created_at'])
    return routines

@api_router.get("/routines/{slug}")
async def get_routine(slug: str):
    routine = await db.routines.find_one({"slug": slug}, {"_id": 0})
    if not routine:
        raise HTTPException(status_code=404, detail="Routine not found")
    if isinstance(routine.get('created_at'), str):
        routine['created_at'] = datetime.fromisoformat(routine['created_at'])
    return routine

@api_router.post("/admin/routines")
async def admin_create_routine(routine_data: RoutineCreate, user: dict = Depends(get_current_admin)):
    routine = Routine(**routine_data.model_dump())
    doc = routine.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.routines.insert_one(doc)
    return routine

@api_router.put("/admin/routines/{routine_id}")
async def admin_update_routine(routine_id: str, routine_data: RoutineCreate, user: dict = Depends(get_current_admin)):
    update_doc = routine_data.model_dump()
    await db.routines.update_one({"id": routine_id}, {"$set": update_doc})
    routine = await db.routines.find_one({"id": routine_id}, {"_id": 0})
    if isinstance(routine.get('created_at'), str):
        routine['created_at'] = datetime.fromisoformat(routine['created_at'])
    return routine

@api_router.delete("/admin/routines/{routine_id}")
async def admin_delete_routine(routine_id: str, user: dict = Depends(get_current_admin)):
    await db.routines.delete_one({"id": routine_id})
    return {"message": "Routine deleted"}

# ============ EXPERIENCE ROUTES ============

@api_router.get("/live-events")
async def get_live_events():
    events = await db.live_events.find({}, {"_id": 0}).to_list(100)
    return events

@api_router.post("/admin/live-events")
async def admin_create_live_event(event_data: LiveEventCreate, user: dict = Depends(get_current_admin)):
    event = LiveEvent(**event_data.model_dump())
    doc = event.model_dump()
    await db.live_events.insert_one(doc)
    return event

@api_router.put("/admin/live-events/{event_id}")
async def admin_update_live_event(event_id: str, event_data: LiveEventCreate, user: dict = Depends(get_current_admin)):
    update_doc = event_data.model_dump()
    await db.live_events.update_one({"id": event_id}, {"$set": update_doc})
    event = await db.live_events.find_one({"id": event_id}, {"_id": 0})
    return event

@api_router.delete("/admin/live-events/{event_id}")
async def admin_delete_live_event(event_id: str, user: dict = Depends(get_current_admin)):
    await db.live_events.delete_one({"id": event_id})
    return {"message": "Event deleted"}

@api_router.get("/vr-links")
async def get_vr_links():
    links = await db.vr_links.find({}, {"_id": 0}).to_list(100)
    return links

@api_router.post("/admin/vr-links")
async def admin_create_vr_link(link_data: VrLinkCreate, user: dict = Depends(get_current_admin)):
    link = VrLink(**link_data.model_dump())
    doc = link.model_dump()
    await db.vr_links.insert_one(doc)
    return link

@api_router.put("/admin/vr-links/{link_id}")
async def admin_update_vr_link(link_id: str, link_data: VrLinkCreate, user: dict = Depends(get_current_admin)):
    update_doc = link_data.model_dump()
    await db.vr_links.update_one({"id": link_id}, {"$set": update_doc})
    link = await db.vr_links.find_one({"id": link_id}, {"_id": 0})
    return link

@api_router.delete("/admin/vr-links/{link_id}")
async def admin_delete_vr_link(link_id: str, user: dict = Depends(get_current_admin)):
    await db.vr_links.delete_one({"id": link_id})
    return {"message": "VR Link deleted"}

# ============ SUBSCRIPTION ROUTES ============

@api_router.get("/subscription")
async def get_subscription(user: dict = Depends(get_current_user)):
    sub = await db.subscriptions.find_one({"user_id": user["id"]}, {"_id": 0})
    return sub if sub else None

@api_router.post("/subscription/subscribe")
async def subscribe(request: Request, user: dict = Depends(get_current_user)):
    # Check existing subscription
    existing = await db.subscriptions.find_one({"user_id": user["id"], "status": "active"}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Already subscribed")
    
    body = await request.json()
    origin_url = body.get("origin_url", str(request.base_url).rstrip('/'))
    
    # Create Stripe subscription checkout (monthly $9.99)
    host_url = origin_url
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    success_url = f"{origin_url}/profile?subscription=success"
    cancel_url = f"{origin_url}/profile"
    
    checkout_request = CheckoutSessionRequest(
        amount=9.99,
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"type": "subscription", "user_id": user["id"]}
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.post("/subscription/cancel")
async def cancel_subscription(user: dict = Depends(get_current_user)):
    await db.subscriptions.update_one(
        {"user_id": user["id"], "status": "active"},
        {"$set": {"status": "cancelled", "end_date": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Subscription cancelled"}

# ============ GAME ROUTES ============

@api_router.get("/games")
async def get_games():
    games = await db.games.find({}, {"_id": 0}).to_list(100)
    return games

@api_router.get("/games/{slug}")
async def get_game(slug: str):
    game = await db.games.find_one({"slug": slug}, {"_id": 0})
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game

@api_router.post("/games/play")
async def play_game(session_data: GameSessionCreate, user: dict = Depends(get_current_user)):
    # Calculate points based on score
    points_awarded = max(1, session_data.score // 10)
    
    game_session = GameSession(
        user_id=user["id"],
        game_id=session_data.game_id,
        score=session_data.score,
        points_awarded=points_awarded
    )
    doc = game_session.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.game_sessions.insert_one(doc)
    
    # Track game play activity
    game = await db.games.find_one({"id": session_data.game_id}, {"_id": 0})
    activity = UserActivity(
        user_id=user["id"],
        activity_type="game_play",
        activity_data={
            "game_id": session_data.game_id,
            "game_name": game.get("name") if game else "Unknown",
            "score": session_data.score,
            "points_earned": points_awarded
        }
    )
    activity_doc = activity.model_dump()
    activity_doc['timestamp'] = activity_doc['timestamp'].isoformat()
    await db.user_activities.insert_one(activity_doc)
    
    # Award loyalty points
    await award_loyalty_points(user["id"], points_awarded, f"Game: {session_data.game_id}")
    
    return {"points_awarded": points_awarded}

@api_router.post("/admin/games")
async def admin_create_game(game_data: GameCreate, user: dict = Depends(get_current_admin)):
    game = Game(**game_data.model_dump())
    doc = game.model_dump()
    await db.games.insert_one(doc)
    return game

@api_router.put("/admin/games/{game_id}")
async def admin_update_game(game_id: str, game_data: GameCreate, user: dict = Depends(get_current_admin)):
    update_doc = game_data.model_dump()
    await db.games.update_one({"id": game_id}, {"$set": update_doc})
    game = await db.games.find_one({"id": game_id}, {"_id": 0})
    return game

@api_router.delete("/admin/games/{game_id}")
async def admin_delete_game(game_id: str, user: dict = Depends(get_current_admin)):
    await db.games.delete_one({"id": game_id})
    return {"message": "Game deleted"}

# ============ ANALYTICS ROUTES ============

@api_router.post("/analytics/track")
async def track_activity(activity_data: UserActivityCreate, user: dict = Depends(get_current_user)):
    """Track user activity for analytics"""
    activity = UserActivity(
        user_id=user["id"],
        activity_type=activity_data.activity_type,
        activity_data=activity_data.activity_data,
        session_duration=activity_data.session_duration
    )
    doc = activity.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.user_activities.insert_one(doc)
    return {"message": "Activity tracked"}

@api_router.get("/admin/analytics/overview")
async def get_analytics_overview(user: dict = Depends(get_current_admin)):
    """Get high-level analytics overview"""
    # Total users
    total_users = await db.users.count_documents({})
    
    # Total games played (last 30 days)
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    games_played = await db.game_sessions.count_documents({
        "created_at": {"$gte": thirty_days_ago.isoformat()}
    })
    
    # Total products sold
    orders = await db.orders.find({}, {"_id": 0}).to_list(10000)
    total_revenue = sum(order.get("total_cents", 0) for order in orders) / 100
    
    # Most played games
    game_sessions = await db.game_sessions.find({}, {"_id": 0}).to_list(10000)
    game_counts = {}
    for session in game_sessions:
        game_id = session.get("game_id")
        game_counts[game_id] = game_counts.get(game_id, 0) + 1
    
    # Get game names
    games = await db.games.find({}, {"_id": 0}).to_list(100)
    game_map = {g["id"]: g["name"] for g in games}
    most_played = [
        {"game_name": game_map.get(gid, "Unknown"), "play_count": count}
        for gid, count in sorted(game_counts.items(), key=lambda x: x[1], reverse=True)[:5]
    ]
    
    # Active subscribers
    active_subscriptions = await db.subscriptions.count_documents({"status": "active"})
    
    return {
        "total_users": total_users,
        "games_played_30d": games_played,
        "total_revenue": total_revenue,
        "most_played_games": most_played,
        "active_subscriptions": active_subscriptions
    }

@api_router.get("/admin/analytics/user-activity")
async def get_user_activity(
    activity_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    user: dict = Depends(get_current_admin)
):
    """Get detailed user activity logs"""
    query = {}
    if activity_type:
        query["activity_type"] = activity_type
    if start_date:
        query.setdefault("timestamp", {})["$gte"] = start_date
    if end_date:
        query.setdefault("timestamp", {})["$lte"] = end_date
    
    activities = await db.user_activities.find(query, {"_id": 0}).sort("timestamp", -1).limit(1000).to_list(1000)
    return activities

@api_router.get("/admin/analytics/games")
async def get_game_analytics(user: dict = Depends(get_current_admin)):
    """Get detailed game analytics"""
    # Get all game sessions
    sessions = await db.game_sessions.find({}, {"_id": 0}).to_list(10000)
    
    # Get all games
    games = await db.games.find({}, {"_id": 0}).to_list(100)
    game_map = {g["id"]: g for g in games}
    
    # Calculate stats per game
    game_stats = {}
    for session in sessions:
        game_id = session.get("game_id")
        if game_id not in game_stats:
            game_stats[game_id] = {
                "game_name": game_map.get(game_id, {}).get("name", "Unknown"),
                "total_plays": 0,
                "total_points_awarded": 0,
                "avg_score": 0,
                "scores": []
            }
        game_stats[game_id]["total_plays"] += 1
        game_stats[game_id]["total_points_awarded"] += session.get("points_awarded", 0)
        game_stats[game_id]["scores"].append(session.get("score", 0))
    
    # Calculate averages
    for game_id, stats in game_stats.items():
        if stats["scores"]:
            stats["avg_score"] = sum(stats["scores"]) / len(stats["scores"])
        del stats["scores"]  # Remove raw scores from response
    
    return list(game_stats.values())

@api_router.get("/admin/analytics/users/{user_id}")
async def get_user_analytics(user_id: str, admin: dict = Depends(get_current_admin)):
    """Get detailed analytics for a specific user"""
    # User info
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Game activity
    game_sessions = await db.game_sessions.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    # Loyalty info
    loyalty = await db.loyalty_accounts.find_one({"user_id": user_id}, {"_id": 0})
    
    # Orders
    orders = await db.orders.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    
    # Activities
    activities = await db.user_activities.find({"user_id": user_id}, {"_id": 0}).sort("timestamp", -1).limit(100).to_list(100)
    
    return {
        "user": user,
        "game_sessions": game_sessions,
        "loyalty": loyalty,
        "orders": orders,
        "recent_activities": activities
    }

# ============ LOYALTY ROUTES ============

async def award_loyalty_points(user_id: str, points: int, reason: str):
    # Get or create loyalty account
    account = await db.loyalty_accounts.find_one({"user_id": user_id}, {"_id": 0})
    if not account:
        account_obj = LoyaltyAccount(user_id=user_id, points=0)
        account = account_obj.model_dump()
        await db.loyalty_accounts.insert_one(account)
    
    # Check subscription for bonus multiplier
    subscription = await db.subscriptions.find_one({"user_id": user_id, "status": "active"}, {"_id": 0})
    bonus_multiplier = 1.5 if subscription else 1.0
    
    # Apply bonus for subscribers
    final_points = int(points * bonus_multiplier)
    
    # Update points
    new_points = account["points"] + final_points
    
    # Enhanced tier system with more levels
    tier = "bronze"
    tier_benefits = "5% discount on purchases"
    
    if new_points >= 2000:
        tier = "diamond"
        tier_benefits = "20% discount + exclusive early access to new products"
    elif new_points >= 1000:
        tier = "platinum"
        tier_benefits = "15% discount + free shipping"
    elif new_points >= 500:
        tier = "gold"
        tier_benefits = "10% discount + priority support"
    elif new_points >= 200:
        tier = "silver"
        tier_benefits = "7% discount"
    
    # Check for tier upgrade
    old_tier = account.get("tier", "bronze")
    if old_tier != tier:
        # Tier upgrade bonus
        tier_bonus_points = {"silver": 25, "gold": 50, "platinum": 100, "diamond": 200}
        if tier in tier_bonus_points:
            new_points += tier_bonus_points[tier]
            # Record tier upgrade bonus
            bonus_transaction = LoyaltyTransaction(
                user_id=user_id,
                delta_points=tier_bonus_points[tier],
                reason=f"Tier Upgrade Bonus: {tier.upper()}"
            )
            bonus_doc = bonus_transaction.model_dump()
            bonus_doc['created_at'] = bonus_doc['created_at'].isoformat()
            await db.loyalty_transactions.insert_one(bonus_doc)
    
    await db.loyalty_accounts.update_one(
        {"user_id": user_id},
        {"$set": {"points": new_points, "tier": tier}}
    )
    
    # Record transaction
    transaction = LoyaltyTransaction(
        user_id=user_id,
        delta_points=final_points,
        reason=reason + (f" (Subscriber {bonus_multiplier}x bonus)" if subscription else "")
    )
    trans_doc = transaction.model_dump()
    trans_doc['created_at'] = trans_doc['created_at'].isoformat()
    await db.loyalty_transactions.insert_one(trans_doc)

@api_router.get("/loyalty")
async def get_loyalty(user: dict = Depends(get_current_user)):
    account = await db.loyalty_accounts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not account:
        # Create one
        account_obj = LoyaltyAccount(user_id=user["id"])
        account = account_obj.model_dump()
        await db.loyalty_accounts.insert_one(account)
    return account

@api_router.get("/loyalty/transactions")
async def get_loyalty_transactions(user: dict = Depends(get_current_user)):
    transactions = await db.loyalty_transactions.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for trans in transactions:
        if isinstance(trans.get('created_at'), str):
            trans['created_at'] = datetime.fromisoformat(trans['created_at'])
    return transactions

# ============ REWARD ROUTES ============

@api_router.get("/rewards")
async def get_rewards():
    rewards = await db.rewards.find({}, {"_id": 0}).to_list(100)
    return rewards

@api_router.post("/rewards/{reward_id}/redeem")
async def redeem_reward(reward_id: str, user: dict = Depends(get_current_user)):
    reward = await db.rewards.find_one({"id": reward_id}, {"_id": 0})
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    account = await db.loyalty_accounts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not account or account["points"] < reward["points_required"]:
        raise HTTPException(status_code=400, detail="Insufficient points")
    
    # Deduct points
    new_points = account["points"] - reward["points_required"]
    await db.loyalty_accounts.update_one(
        {"user_id": user["id"]},
        {"$set": {"points": new_points}}
    )
    
    # Record transaction
    transaction = LoyaltyTransaction(
        user_id=user["id"],
        delta_points=-reward["points_required"],
        reason=f"Redeemed: {reward['name']}"
    )
    trans_doc = transaction.model_dump()
    trans_doc['created_at'] = trans_doc['created_at'].isoformat()
    await db.loyalty_transactions.insert_one(trans_doc)
    
    return {"message": "Reward redeemed", "discount_code": f"GLOW{reward_id[:6].upper()}"}

@api_router.post("/admin/rewards")
async def admin_create_reward(reward_data: RewardCreate, user: dict = Depends(get_current_admin)):
    reward = Reward(**reward_data.model_dump())
    doc = reward.model_dump()
    await db.rewards.insert_one(doc)
    return reward

@api_router.put("/admin/rewards/{reward_id}")
async def admin_update_reward(reward_id: str, reward_data: RewardCreate, user: dict = Depends(get_current_admin)):
    update_doc = reward_data.model_dump()
    await db.rewards.update_one({"id": reward_id}, {"$set": update_doc})
    reward = await db.rewards.find_one({"id": reward_id}, {"_id": 0})
    return reward

@api_router.delete("/admin/rewards/{reward_id}")
async def admin_delete_reward(reward_id: str, user: dict = Depends(get_current_admin)):
    await db.rewards.delete_one({"id": reward_id})
    return {"message": "Reward deleted"}

# ============ INIT DATA ROUTE ============

@api_router.post("/init-data")
async def initialize_data():
    # Check if already initialized
    existing = await db.categories.find_one({})
    if existing:
        return {"message": "Data already initialized"}
    
    # Create categories
    categories_data = [
        {"id": str(uuid.uuid4()), "name": "Candles", "slug": "candles", "description": "Hand-poured soy candles"},
        {"id": str(uuid.uuid4()), "name": "Body Butters", "slug": "body-butters", "description": "Nourishing body butters"},
        {"id": str(uuid.uuid4()), "name": "Soaps", "slug": "soaps", "description": "Handcrafted soaps"},
        {"id": str(uuid.uuid4()), "name": "Hair Care", "slug": "hair-care", "description": "Natural hair care products"},
        {"id": str(uuid.uuid4()), "name": "Skin Care", "slug": "skin-care", "description": "Gentle skincare essentials"},
        {"id": str(uuid.uuid4()), "name": "Bundles", "slug": "bundles", "description": "Curated product bundles"},
        {"id": str(uuid.uuid4()), "name": "Digital Guides", "slug": "digital-guides", "description": "Self-care guides"}
    ]
    await db.categories.insert_many(categories_data)
    
    # Create sample products for each category
    products = []
    for cat in categories_data[:3]:  # Sample products for first 3 categories
        for i in range(3):
            product = Product(
                name=f"{cat['name']} - Cosmic Glow {i+1}",
                slug=f"{cat['slug']}-cosmic-glow-{i+1}",
                category_id=cat["id"],
                short_description=f"Luxurious {cat['name'].lower()} for sensitive skin",
                detailed_description=f"Handcrafted with celestial care, this {cat['name'].lower()} soothes eczema-prone, psoriasis-prone, and sensitive skin while providing gentle nourishment for everyone.",
                for_conditions=["eczema", "psoriasis", "dermatitis"],
                ingredients="Organic shea butter, coconut oil, lavender essential oil, vitamin E",
                usage_instructions="Apply gently to clean skin. Safe for daily use.",
                size="8 oz",
                price_cents=2499 + (i * 500),
                compare_at_cents=3499 + (i * 500),
                inventory_count=50,
                image_url="https://images.unsplash.com/photo-1631390179226-19682ca159de?w=400",
                tags=["organic", "sensitive-skin", "luxury"]
            )
            prod_doc = product.model_dump()
            prod_doc['created_at'] = prod_doc['created_at'].isoformat()
            products.append(prod_doc)
    
    await db.products.insert_many(products)
    
    # Create sample routines
    routines = [
        {
            "id": str(uuid.uuid4()),
            "slug": "morning-glow",
            "title": "Morning Glow Ritual",
            "type": "morning",
            "body": "Start your day with gentle cleansing, followed by our Cosmic Serum and lightweight moisturizer. Let your skin breathe and glow.",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "evening-restore",
            "title": "Evening Restore Ritual",
            "type": "night",
            "body": "Cleanse away the day, apply our Stardust Serum, and seal with our night cream. Wake up to restored, radiant skin.",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "weekly-mask",
            "title": "Weekly Celestial Mask",
            "type": "weekly",
            "body": "Once a week, treat yourself to our Nebula Mask. Apply, relax for 15 minutes, and rinse to reveal glowing skin.",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    await db.routines.insert_many(routines)
    
    # Create sample live events
    events = [
        {"id": str(uuid.uuid4()), "platform": "Instagram Live", "title": "Skincare Q&A with Founder", "schedule": "Every Friday 7PM EST", "url": "https://instagram.com/celestiaglow"},
        {"id": str(uuid.uuid4()), "platform": "YouTube", "title": "Monthly Glow Workshop", "schedule": "First Saturday 2PM EST", "url": "https://youtube.com/celestiaglow"}
    ]
    await db.live_events.insert_many(events)
    
    # Create sample VR links
    vr_links = [
        {"id": str(uuid.uuid4()), "title": "Virtual Spa Experience", "description": "Immerse yourself in our cosmic spa sanctuary", "url": "https://vr.celestiaglow.com/spa"},
        {"id": str(uuid.uuid4()), "title": "Ingredient Garden Tour", "description": "Walk through our virtual botanical garden", "url": "https://vr.celestiaglow.com/garden"}
    ]
    await db.vr_links.insert_many(vr_links)
    
    # Create sample games
    games = [
        {"id": str(uuid.uuid4()), "slug": "cosmic-wheel", "name": "Cosmic Wheel", "description": "Spin the celestial wheel for instant bonus loyalty points"},
        {"id": str(uuid.uuid4()), "slug": "glow-match", "name": "Memory Glow", "description": "Match pairs of celestial symbols in this memory challenge"},
        {"id": str(uuid.uuid4()), "slug": "celestial-bingo", "name": "Celestial Bingo", "description": "Play cosmic bingo and mark your way to a stellar win"},
        {"id": str(uuid.uuid4()), "slug": "glow-trivia", "name": "Glow Trivia", "description": "Test your skincare knowledge with wellness trivia"},
        {"id": str(uuid.uuid4()), "slug": "word-glow", "name": "Word Glow Puzzle", "description": "Guess the hidden wellness word letter by letter"},
        {"id": str(uuid.uuid4()), "slug": "cosmic-jump", "name": "Cosmic Jump", "description": "Jump over obstacles in this endless cosmic runner"}
    ]
    await db.games.insert_many(games)
    
    # Create sample rewards with tier progression
    rewards = [
        # Bronze Tier Rewards
        {"id": str(uuid.uuid4()), "slug": "starter-5-off", "name": "Starter Glow - $5 Off", "description": "$5 off your next purchase (Bronze+)", "points_required": 50, "discount_type": "fixed", "discount_value": 500},
        {"id": str(uuid.uuid4()), "slug": "sample-product", "name": "Sample Size Product", "description": "Get a deluxe sample of any product (Bronze+)", "points_required": 100, "discount_type": "fixed", "discount_value": 500},
        
        # Silver Tier Rewards
        {"id": str(uuid.uuid4()), "slug": "silver-10-off", "name": "Silver Radiance - $10 Off", "description": "$10 off your order (Silver+)", "points_required": 200, "discount_type": "fixed", "discount_value": 1000},
        {"id": str(uuid.uuid4()), "slug": "free-shipping", "name": "Free Cosmic Shipping", "description": "Free shipping on your next order (Silver+)", "points_required": 150, "discount_type": "percentage", "discount_value": 0},
        
        # Gold Tier Rewards
        {"id": str(uuid.uuid4()), "slug": "gold-15-percent", "name": "Golden Glow - 15% Off", "description": "15% off your entire order (Gold+)", "points_required": 300, "discount_type": "percentage", "discount_value": 15},
        {"id": str(uuid.uuid4()), "slug": "full-size-product", "name": "Full Size Product", "description": "Choose any full-size product for free (Gold+)", "points_required": 500, "discount_type": "fixed", "discount_value": 2500},
        
        # Platinum Tier Rewards
        {"id": str(uuid.uuid4()), "slug": "platinum-bundle", "name": "Platinum Bundle", "description": "Exclusive bundle worth $50 (Platinum+)", "points_required": 750, "discount_type": "fixed", "discount_value": 5000},
        {"id": str(uuid.uuid4()), "slug": "vip-consultation", "name": "VIP Skincare Consultation", "description": "1-on-1 consultation with our founder (Platinum+)", "points_required": 1000, "discount_type": "fixed", "discount_value": 0},
        
        # Diamond Tier Rewards
        {"id": str(uuid.uuid4()), "slug": "diamond-experience", "name": "Diamond Celestial Experience", "description": "Exclusive spa day + product collection (Diamond)", "points_required": 2000, "discount_type": "fixed", "discount_value": 15000},
        {"id": str(uuid.uuid4()), "slug": "lifetime-discount", "name": "Lifetime 25% Discount", "description": "Permanent 25% off all future purchases (Diamond)", "points_required": 3000, "discount_type": "percentage", "discount_value": 25}
    ]
    await db.rewards.insert_many(rewards)
    
    return {"message": "Data initialized successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()