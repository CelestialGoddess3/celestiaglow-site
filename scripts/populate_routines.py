import os
import sys
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from datetime import datetime, timezone
import uuid
import re

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def create_slug(title):
    """Create a URL-friendly slug from title"""
    slug = title.lower()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug.strip('-')

async def populate_routines():
    """Populate the database with comprehensive beauty and spiritual wellness routines"""
    
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("🌟 Starting to populate CelestiaGlow Universal Radiance System routines...")
    
    # Clear existing routines
    await db.routines.delete_many({})
    print("✓ Cleared existing routines")
    
    routines = [
        {
            "id": str(uuid.uuid4()),
            "slug": "morning-glow-activation",
            "title": "Morning Glow Activation",
            "time_of_day": "Morning",
            "category": "Daily",
            "description": "Wake up your skin, body, and energy gently while setting an aligned tone for the day.",
            "steps": [
                "Take 3 slow breaths. Inhale through the nose, exhale through the mouth.",
                "Rinse your face with lukewarm water, as if greeting yourself for the first time.",
                "Cleanse with your preferred gentle cleanser or CelestiaGlow bar. Rinse slowly.",
                "Pat dry with a soft towel, leaving the skin slightly damp.",
                "Apply your moisturizer or oil in upward motions, visualizing your glow 'lifting.'",
                "Apply a small amount of oil or mist along the hairline, temples, and crown.",
                "Hydrate by drinking water or herbal tea.",
                "Look at your reflection and speak one intention aloud: 'Today, I choose to show up as my most aligned self.'"
            ],
            "products": ["CelestiaGlow cleansing bar", "Moisturizer", "Facial oil", "Mist"],
            "duration": "10-15 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Reset & Renew Cycle",
            "time_of_day": "Weekly",
            "category": "Weekly",
            "description": "Gently clear buildup from the week and invite fresh energy and glow.",
            "steps": [
                "Begin with a warm shower, bath, or facial steam to soften the skin.",
                "Use an exfoliating bar or gentle scrub in circular motions from ankles upward.",
                "Rinse slowly, imagining old stress, stagnation, and heaviness washing away.",
                "Apply a mask or deep conditioner to hair or skin and let it sit 10-30 minutes.",
                "During the wait, sit or stand comfortably and place a hand on your chest.",
                "Ask yourself: 'What am I ready to release from this week?'",
                "Rinse off the treatment with gratitude.",
                "Moisturize generously with a butter, cream, or oil, sealing in nourishment.",
                "Rest for a few minutes afterward, allowing yourself not to rush."
            ],
            "products": ["Exfoliating bar", "Gentle scrub", "Face mask", "Body butter", "Hair conditioner"],
            "duration": "30-45 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Cycle of Rebirth",
            "time_of_day": "Monthly",
            "category": "Monthly",
            "description": "Mark each month as a fresh chapter in your beauty and self-care journey.",
            "steps": [
                "Before bathing, name one pattern or feeling you are ready to outgrow.",
                "Start with a full-body cleanse using your chosen soap or wash.",
                "Exfoliate thoughtfully from feet to shoulders, imagining old layers shedding.",
                "Apply a deep moisture mask, oil, or butter to hair and/or skin.",
                "Let it sit while you write down one thing you're proud of from this month.",
                "Rinse off the treatment, visualizing a new chapter beginning.",
                "Moisturize thoroughly and put on something comfortable.",
                "Write a simple intention for the next 30 days.",
                "Speak it aloud: 'I am ready to experience this new cycle as my highest, most aligned self.'"
            ],
            "products": ["Body wash", "Exfoliating scrub", "Deep moisture mask", "Body butter"],
            "duration": "45-60 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Solar Charge Ritual",
            "time_of_day": "Morning",
            "category": "Energy",
            "description": "Energize your field and step into the day with clarity and strength.",
            "steps": [
                "Sit or stand comfortably. Close your eyes if it feels safe.",
                "Inhale for 4 counts, hold for 4, exhale for 6. Repeat 3 times.",
                "Visualize a soft, golden light filling your chest and spreading outward.",
                "Apply a refreshing oil, mist, or scent to your wrists and neck as an anchor.",
                "Choose a word for the day (Peace, Focus, Power, Joy, Clarity, etc.).",
                "Whisper: 'I carry this energy with me.'",
                "Stretch your arms overhead and slowly bring them down, as if pulling light around you."
            ],
            "products": ["Refreshing oil", "Energizing mist", "Uplifting scent"],
            "duration": "5-10 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Energy Pulse Realignment",
            "time_of_day": "Midday",
            "category": "Quick Reset",
            "description": "Reclaim your energy and calm during the busier part of the day.",
            "steps": [
                "Pause what you're doing for at least 30 seconds.",
                "Place a hand on your chest or stomach and breathe slowly.",
                "Take a sip of water or herbal tea to refresh your body.",
                "Gently roll your shoulders back, releasing physical tension.",
                "If possible, step into fresh air or look out a window.",
                "Say quietly: 'I return to myself now.'"
            ],
            "products": ["Herbal tea", "Water"],
            "duration": "2-5 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Lunar Lock Ritual",
            "time_of_day": "Night",
            "category": "Evening",
            "description": "Release the day and seal your aura with calm before rest.",
            "steps": [
                "Cleanse your body or face to symbolically wash away the day.",
                "Pat dry and apply a soothing oil or cream to your chest, arms, and hands.",
                "Write down one thing you're grateful for and one thing you're ready to release.",
                "Imagine a silver or soft white shield wrapping gently around your body.",
                "Say: 'My energy is safe. I am safe to rest.'",
                "Allow your body to soften into your resting position."
            ],
            "products": ["Gentle cleanser", "Soothing night oil", "Night cream"],
            "duration": "10-15 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Aligned Presence Ritual",
            "time_of_day": "As Needed",
            "category": "Confidence",
            "description": "Strengthen self-trust and move through spaces with quiet power.",
            "steps": [
                "Stand or sit tall, roll shoulders back, and soften your jaw.",
                "Take 3 deep breaths, feeling your feet or seat rooted under you.",
                "Apply fragrance or oil to your pulse points as a signal to 'step into presence.'",
                "Look at yourself (in a mirror or phone camera) and name one thing you appreciate.",
                "Visualize yourself walking into a space feeling grounded and sure."
            ],
            "products": ["Signature fragrance", "Grounding oil"],
            "duration": "3-5 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Return to Self Ritual",
            "time_of_day": "Daily",
            "category": "Self-Love",
            "description": "Repair your relationship with yourself through small daily devotion.",
            "steps": [
                "Find a mirror or reflective surface.",
                "Look at your face or eyes without judgment for a few breaths.",
                "Rest your fingers lightly on your cheek or chest.",
                "Say your name softly and follow it with: 'You are trying. You are worthy.'",
                "Apply moisturizer, oil, or balm as an act of care, not correction."
            ],
            "products": ["Moisturizer", "Nourishing oil", "Healing balm"],
            "duration": "5 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Elevation Reset",
            "time_of_day": "As Needed",
            "category": "Inner Renewal",
            "description": "Consciously move into a more aligned version of yourself.",
            "steps": [
                "Sit comfortably with your spine relaxed but supported.",
                "Light a candle, turn on a soft light, or simply focus on your breathing.",
                "Place both hands over your heart or in your lap.",
                "Ask quietly: 'What version of me am I ready to grow into?'",
                "Visualize that version of yourself—how they move, speak, care for themself.",
                "Commit to one small action that bridges you toward that version today or tomorrow."
            ],
            "products": ["Candle", "Meditation cushion"],
            "duration": "10-15 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Flow Activation",
            "time_of_day": "Daily",
            "category": "Prosperity",
            "description": "Align your mind and energy with receiving support and opportunity.",
            "steps": [
                "Gently touch your wallet, phone, or another symbol of resources.",
                "Take a deep breath in and imagine possibilities flowing toward you.",
                "Say aloud: 'I am open to being supported.'",
                "Visualize money, opportunities, and kindness arriving in surprising ways."
            ],
            "products": [],
            "duration": "2-3 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Alignment Cycle",
            "time_of_day": "Weekly",
            "category": "Wealth Magnet",
            "description": "Clear stagnation and strengthen your relationship with money and support.",
            "steps": [
                "Briefly review your week's spending or inflow without judgment.",
                "Thank every resource that came to you (money, help, time, ideas).",
                "Declutter one small area connected to your finances (wallet, bag, desk).",
                "Write one small financial or abundance goal for the coming week.",
                "Seal the moment by applying a favorite scent or oil while saying: 'I am ready to receive.'"
            ],
            "products": ["Favorite scent", "Abundance oil"],
            "duration": "15-20 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Expansion Reset",
            "time_of_day": "Monthly",
            "category": "Overflow",
            "description": "Invite larger cycles of prosperity and release scarcity beliefs.",
            "steps": [
                "Light a candle or sit where you feel calm.",
                "Write down one limiting belief you have around money or support.",
                "Cross it out and write a new belief underneath.",
                "Say the new belief aloud three times.",
                "Imagine your life with more than enough of what you need."
            ],
            "products": ["Prosperity candle", "Journal"],
            "duration": "10-15 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Letting Go Ritual",
            "time_of_day": "As Needed",
            "category": "Release",
            "description": "Gently let go of emotional buildup and tension.",
            "steps": [
                "Find a calm place to sit or stand.",
                "Name one feeling you've been carrying heavily.",
                "Inhale deeply and imagine the feeling loosening.",
                "Exhale slowly, imagining the weight leaving your body little by little.",
                "If helpful, write the feeling on paper and set it aside or tear it gently."
            ],
            "products": [],
            "duration": "5-10 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Inner Restoration Cycle",
            "time_of_day": "As Needed",
            "category": "Repair",
            "description": "Soothe after emotional strain and begin rebuilding trust with yourself.",
            "steps": [
                "Place one or both hands over your chest or stomach.",
                "Say quietly: 'I see that I am hurting, and that matters.'",
                "Wrap yourself in a blanket, robe, or comfortable clothing.",
                "Do one small nurturing action: drink water, wash your face, apply balm, or sit in silence.",
                "Promise yourself one tiny act of care you will do within 24 hours."
            ],
            "products": ["Healing balm", "Comfort tea"],
            "duration": "5-15 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Emotional Reset Ritual",
            "time_of_day": "As Needed",
            "category": "Restore",
            "description": "Step into a more regulated and peaceful emotional state.",
            "steps": [
                "Take a few slow breaths and notice how your body feels without judging it.",
                "Identify one small comforting thing you can do right now (music, silence, a scent, a stretch).",
                "Do that comforting thing deliberately, even if only for one minute.",
                "Put a hand over your heart and say: 'I am doing my best with what I have.'",
                "Imagine a gentle light wrapping around your emotional body like a blanket."
            ],
            "products": ["Calming scent", "Comfort music"],
            "duration": "5-10 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Direction Reset Ritual",
            "time_of_day": "As Needed",
            "category": "Purpose",
            "description": "Reconnect with a sense of meaning when you feel lost or uncertain.",
            "steps": [
                "Sit somewhere quiet with a notebook or notes app.",
                "Ask yourself: 'What matters most to me right now?' and write what comes out.",
                "Without editing, list 3 things you enjoy doing or feel drawn toward.",
                "Highlight one small action you can take in the next week that aligns with those.",
                "Affirm: 'My path does not have to be perfect to be meaningful.'"
            ],
            "products": ["Journal", "Clarity tea"],
            "duration": "10-15 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Future-Self Activation",
            "time_of_day": "As Needed",
            "category": "Vision",
            "description": "Clarify the version of yourself you are moving toward.",
            "steps": [
                "Close your eyes and imagine yourself 1-3 years from now, living in alignment.",
                "Notice what this version of you feels like, not just what they have.",
                "Ask: 'What does this version of me do daily to support this life?'",
                "Write down at least 3 actions your future self takes regularly.",
                "Choose one to begin practicing now in a small way."
            ],
            "products": ["Vision journal", "Inspiration candle"],
            "duration": "15-20 minutes",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Integration Sequence",
            "time_of_day": "Daily",
            "category": "Alignment",
            "description": "Help your actions, values, and desires move in the same direction.",
            "steps": [
                "Write 3 words that describe how you want to feel in your life (e.g., peaceful, powerful, creative).",
                "For each word, list one small daily action that supports that feeling.",
                "Circle the one action you can start today with little resistance.",
                "Commit to doing that action for at least 7 days.",
                "At the end of the week, reflect on how it shifted your energy."
            ],
            "products": ["Journal", "Alignment oil"],
            "duration": "10-15 minutes",
            "created_at": datetime.now(timezone.utc)
        }
    ]
    
    # Add slugs to all routines that don't have them
    for routine in routines:
        if 'slug' not in routine or not routine['slug']:
            routine['slug'] = create_slug(routine['title'])
    
    # Insert all routines
    result = await db.routines.insert_many(routines)
    print(f"✓ Successfully inserted {len(result.inserted_ids)} routines")
    
    # Print summary by category
    categories = {}
    for routine in routines:
        cat = routine['category']
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(routine['title'])
    
    print("\n📋 Routines by category:")
    for category, titles in sorted(categories.items()):
        print(f"\n  {category}:")
        for title in titles:
            print(f"    • {title}")
    
    print(f"\n🌟 All {len(routines)} routines have been successfully populated!")

if __name__ == "__main__":
    asyncio.run(populate_routines())
