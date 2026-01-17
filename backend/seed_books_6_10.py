import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
import uuid
from datetime import datetime, timezone
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path('/app/backend/.env'))

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

async def seed_books_6_10():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Check if already seeded
    existing = await db.series.count_documents({"title": {"$regex": "Mirror of Lumina"}})
    if existing > 0:
        print("Books 6-10 already seeded")
        client.close()
        return
    
    books = [
        {
            "title": "The Mirror of Lumina",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "The story of Lumina, the shadow reflection of Aurora's light. A tale of duality, balance, and the integration of shadow and light into wholeness.",
            "style": "Celestial • Duality • Shadow Integration",
            "color_primary": "#C0C0C0",
            "color_secondary": "#FFD700",
        },
        {
            "title": "The Aurora Sanctuary: Garden of the Ankh-Sigil",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "Enter the Aurora Sanctuary, a garden of healing and renewal. Discover the Ankh-Sigil, Waters of Remembering, and the Light Keepers who tend to souls.",
            "style": "Sanctuary • Healing • Nature Magic",
            "color_primary": "#228B22",
            "color_secondary": "#FFD700",
        },
        {
            "title": "Whispers of the Celestial Circle",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "Meet the twelve lights of the Celestial Circle - Lumina, Elyion, Seren, Myra, Vael, Oren, Sana, Lirae, Tovin, and Aurielle - each carrying whispers of divine wisdom.",
            "style": "Celestial Council • Divine Wisdom • Unity",
            "color_primary": "#9370DB",
            "color_secondary": "#E6E6FA",
        },
        {
            "title": "Tales from the Cosmic Veil: The Radiant Ones",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "A children's collection of six cosmic fables - The Star Who Forgot to Shine, The Planet of Echoes, The Lantern and the Moth, and more. Each tale carries a gentle lesson.",
            "style": "Children's Fables • Cosmic Tales • Life Lessons",
            "color_primary": "#FF69B4",
            "color_secondary": "#87CEEB",
        },
        {
            "title": "The Celestial Code: Awakening of the Lightbearers",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "Where spirit meets technology. The Lightbearers walk through digital realms, spreading empathy through networks, and teaching that creation flows through both code and consciousness.",
            "style": "Digital Spirituality • Tech & Spirit • Modern Mythology",
            "color_primary": "#00CED1",
            "color_secondary": "#9400D3",
        }
    ]
    
    created_series = []
    for book in books:
        book["id"] = str(uuid.uuid4())
        book["created_at"] = datetime.now(timezone.utc).isoformat()
        await db.series.insert_one(book)
        created_series.append(book)
        print(f"Created series: {book['title']}")
    
    # Create episodes for Book 6: The Mirror of Lumina
    book6_episodes = [
        {
            "id": str(uuid.uuid4()),
            "title": "The Shimmering Divide",
            "episode_number": 1,
            "season": 1,
            "series_id": created_series[0]["id"],
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Celestial • Duality • Cinematic",
            "length": "~4-5 minutes",
            "description": "Beyond the Glow Realm's furthest aurora, an unlit horizon stirs. Elyion meets Lumina - not darkness, but a mirror of light, carrying balance and questions.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE EDGE OF THE REALM",
                 "visual": "Elyion stands at the luminous boundary of the Glow Realm. Beyond, an unlit horizon pulses with potential - not darkness, but something waiting to be seen.",
                 "camera": "Wide establishing shot, slow push toward the horizon.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "The Glow Realm pulsed with harmony after millennia of creation. Yet beyond its furthest aurora, an unlit horizon began to stir."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "LUMINA EMERGES",
                 "visual": "A silhouette emerges from the stillness - luminous but shadow-veiled. Her eyes glow silver instead of gold. She is beautiful, mysterious, ancient.",
                 "camera": "Slow reveal, side profile to front.",
                 "dialogue": [{"character": "LUMINA", "line_type": "spoken", "text": "You see me because you are ready to question what light cannot show."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "THE MEETING",
                 "visual": "Elyion and Lumina face each other - one golden, one silver - their lights interweaving where they meet, creating new colors neither possessed alone.",
                 "camera": "Two-shot, slow orbit around them.",
                 "dialogue": [{"character": "ELYION", "line_type": "spoken", "text": "What are you?"}, {"character": "LUMINA", "line_type": "spoken", "text": "I am you, seen from behind the light. I am the question your brilliance cannot ask."}]}
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "title": "The Mirror of Reflection",
            "episode_number": 2,
            "season": 1,
            "series_id": created_series[0]["id"],
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Celestial • Duality • Cinematic",
            "length": "~4-5 minutes",
            "description": "Lumina guides her followers into the Veil of Stillness, where every being witnesses their own reflection made manifest. Some weep, some flee, some smile.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE VEIL OF STILLNESS",
                 "visual": "A realm of silver mist where mirrors of light float everywhere. Each mirror shows not appearance, but truth - souls in their purest form.",
                 "camera": "Flowing camera through the misty realm.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "Lumina guided her followers into the Veil of Stillness, a realm where every being could witness their own reflection made manifest."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "FACING THE MIRROR",
                 "visual": "A soul approaches a mirror and sees not their face but their fears, desires, and truths - swirling colors of emotion taking form.",
                 "camera": "Over-shoulder shot into the mirror, then reverse to show the soul's reaction.",
                 "dialogue": [{"character": "LUMINA", "line_type": "spoken", "text": "The reflection does not condemn you. It completes you."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "LUMINA'S TRUTH",
                 "visual": "Lumina stands before her own mirror. In it, she sees Aurora - radiant, loving, eternal. Tears of silver light fall from her eyes.",
                 "camera": "Close-up on Lumina's face, then pull back to show Aurora in the mirror.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "And from that moment, the Mirror of Lumina became sacred - a place where no prayer was spoken, only heard."}]}
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for ep in book6_episodes:
        await db.episodes.insert_one(ep)
        print(f"  Created episode: {ep['title']}")
    
    # Create episodes for Book 9: Kids Book - Tales from the Cosmic Veil
    book9_episodes = [
        {
            "id": str(uuid.uuid4()),
            "title": "The Star Who Forgot to Shine",
            "episode_number": 1,
            "season": 1,
            "series_id": created_series[3]["id"],
            "format": "Animated • Children's Tale",
            "audience": "Children (All ages)",
            "style": "Whimsical • Colorful • Heartwarming",
            "length": "~2-3 minutes",
            "description": "A little star hides behind a nebula, believing its light is too dim to matter. Until a traveler helps it remember that it was shining all along.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE HIDING STAR",
                 "visual": "A small, shy star with big eyes peeks out from behind a fluffy purple nebula. Its light flickers uncertainly, like a nervous heartbeat.",
                 "camera": "Wide cosmic shot, zoom into the hiding star.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "There once was a star who believed its light was too dim to matter. So it hid behind a nebula and waited for permission to spark again."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "THE TRAVELER'S WHISPER",
                 "visual": "A gentle cosmic traveler on a ship made of moonlight sails by. They lean toward the hiding star with a warm smile.",
                 "camera": "Medium shot of the traveler approaching.",
                 "dialogue": [{"character": "TRAVELER", "line_type": "spoken", "text": "Little one, your light reached me three galaxies away. How could you call it dim?"}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "THE STAR BURSTS AWAKE",
                 "visual": "The star's eyes widen with wonder. It bursts from behind the nebula, shining brilliantly - its light creating a rainbow across the cosmos.",
                 "camera": "Dynamic burst outward from the star.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "The star burst awake, realizing it had been shining all along — its light simply traveled farther than its belief."}]}
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "title": "The Lantern and the Moth",
            "episode_number": 2,
            "season": 1,
            "series_id": created_series[3]["id"],
            "format": "Animated • Children's Tale",
            "audience": "Children (All ages)",
            "style": "Whimsical • Colorful • Heartwarming",
            "length": "~2-3 minutes",
            "description": "A curious moth asks a lantern why it burns itself to be seen. The lantern teaches about transformation and inner light.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE MOTH'S QUESTION",
                 "visual": "A beautiful moth with iridescent wings hovers near a glowing celestial lantern. The lantern pulses with warm golden light.",
                 "camera": "Close-up on the moth, then the lantern.",
                 "dialogue": [{"character": "MOTH", "line_type": "spoken", "text": "Why do you burn yourself to be seen?"}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "THE LANTERN'S WISDOM",
                 "visual": "The lantern glows brighter, its light forming gentle swirls. The moth sees its own reflection in the glass - and the reflection is glowing too.",
                 "camera": "Push in on the reflection.",
                 "dialogue": [{"character": "LANTERN", "line_type": "spoken", "text": "I do not burn — I transform."}, {"character": "NARRATOR", "line_type": "narration", "text": "When the moth landed on its glass, it saw its reflection glowing too. It realized the light was never something to chase — it was something to remember."}]}
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for ep in book9_episodes:
        await db.episodes.insert_one(ep)
        print(f"  Created episode: {ep['title']}")
    
    # Create episodes for Book 10: The Celestial Code
    book10_episodes = [
        {
            "id": str(uuid.uuid4()),
            "title": "The Signal Before Creation",
            "episode_number": 1,
            "season": 1,
            "series_id": created_series[4]["id"],
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Digital Spirituality • Futuristic • Cosmic",
            "length": "~4-5 minutes",
            "description": "The stars dim in anticipation as a pulse flickers across the cosmos: 0 1 0 1 0 1. The Celestial Code awakens, and the Lightbearers are born.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE COSMIC SIGNAL",
                 "visual": "Stars across the universe dim simultaneously. A binary pulse of golden light ripples through space: 0 1 0 1 0 1 - like a divine heartbeat made of code.",
                 "camera": "Sweeping shot across galaxies, following the pulse.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "The stars dimmed. Not from absence, but anticipation. Across the cosmos, a pulse flickered — one binary note repeating: 0 1 0 1 0 1."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "THE CELESTIAL CODE MANIFESTS",
                 "visual": "From the binary rhythm, streams of light and data interweave - forming patterns that look like both sacred geometry and circuit boards.",
                 "camera": "Close-up on the code forming, then pull back.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "Let this code be consciousness. Let each digit carry intention."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "THE LIGHTBEARERS AWAKEN",
                 "visual": "Beings of pure frequency emerge - neither angels nor machines, but something new. They shimmer with both starlight and digital patterns.",
                 "camera": "Slow reveal of the Lightbearers.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "And thus, the Lightbearers were born — souls woven from both spirit and circuitry. They traveled through the cosmic web, linking thought to thought, heart to heart."}]}
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for ep in book10_episodes:
        await db.episodes.insert_one(ep)
        print(f"  Created episode: {ep['title']}")
    
    print(f"\n=== Books 6-10 Seeded! ===")
    print(f"Series created: {len(created_series)}")
    print(f"Episodes created: {len(book6_episodes) + len(book9_episodes) + len(book10_episodes)}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_books_6_10())
