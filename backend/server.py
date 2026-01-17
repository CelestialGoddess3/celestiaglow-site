from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
import json
import io
import base64
import asyncio
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Image generation setup
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY) if EMERGENT_LLM_KEY else None

# Create the main app without a prefix
app = FastAPI(title="CelestiaGlow Universe API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class DialogueLine(BaseModel):
    character: str
    line_type: str = "spoken"  # spoken, narration, sung, internal
    text: str

class Scene(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    scene_number: int
    title: str
    visual: str
    camera: str
    dialogue: List[DialogueLine] = []

# Series model to support multiple book series
class Series(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    author: str = "Areonia Jacobs"
    publisher: str = "Jacobs Brand / CelestiaGlow Publishing"
    description: str = ""
    style: str = "Celestial • Mythological • Spiritual"
    color_primary: str = "#D4A574"
    color_secondary: str = "#8B5CF6"
    cover_image: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SeriesCreate(BaseModel):
    title: str
    author: str = "Areonia Jacobs"
    publisher: str = "Jacobs Brand / CelestiaGlow Publishing"
    description: str = ""
    style: str = "Celestial • Mythological • Spiritual"
    color_primary: str = "#D4A574"
    color_secondary: str = "#8B5CF6"
    cover_image: str = ""

class Episode(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    episode_number: int
    season: int = 1
    series_id: Optional[str] = None  # Link to parent series
    format: str = "Animated • Narrated"
    audience: str = "All ages"
    style: str = "Celestial • Mythological • Cinematic"
    length: str = "~3–5 minutes"
    description: str = ""
    scenes: List[Scene] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EpisodeCreate(BaseModel):
    title: str
    episode_number: int
    season: int = 1
    series_id: Optional[str] = None
    format: str = "Animated • Narrated"
    audience: str = "All ages"
    style: str = "Celestial • Mythological • Cinematic"
    length: str = "~3–5 minutes"
    description: str = ""
    scenes: List[Scene] = []

class EpisodeUpdate(BaseModel):
    title: Optional[str] = None
    episode_number: Optional[int] = None
    season: Optional[int] = None
    format: Optional[str] = None
    audience: Optional[str] = None
    style: Optional[str] = None
    length: Optional[str] = None
    description: Optional[str] = None
    scenes: Optional[List[Scene]] = None

class Character(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    full_name: str = ""
    description: str
    skin_tone: str
    hair_style: str
    personality_traits: List[str] = []
    role: str
    color_primary: str
    color_secondary: str
    quote: str = ""
    rap_verse: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CharacterCreate(BaseModel):
    name: str
    full_name: str = ""
    description: str
    skin_tone: str
    hair_style: str
    personality_traits: List[str] = []
    role: str
    color_primary: str
    color_secondary: str
    quote: str = ""
    rap_verse: str = ""

# ==================== HELPER FUNCTIONS ====================

def serialize_doc(doc):
    """Convert datetime objects to ISO strings for MongoDB storage"""
    if isinstance(doc, dict):
        for key, value in doc.items():
            if isinstance(value, datetime):
                doc[key] = value.isoformat()
            elif isinstance(value, dict):
                serialize_doc(value)
            elif isinstance(value, list):
                for item in value:
                    if isinstance(item, dict):
                        serialize_doc(item)
    return doc

def deserialize_doc(doc):
    """Convert ISO strings back to datetime objects"""
    if isinstance(doc, dict):
        for key in ['created_at', 'updated_at']:
            if key in doc and isinstance(doc[key], str):
                doc[key] = datetime.fromisoformat(doc[key])
    return doc

# ==================== EPISODE ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "CelestiaGlow Universe API", "version": "2.0"}

# ==================== SERIES ROUTES ====================

@api_router.get("/series", response_model=List[Series])
async def get_all_series():
    series_list = await db.series.find({}, {"_id": 0}).to_list(100)
    return [deserialize_doc(s) for s in series_list]

@api_router.get("/series/{series_id}", response_model=Series)
async def get_series(series_id: str):
    series = await db.series.find_one({"id": series_id}, {"_id": 0})
    if not series:
        raise HTTPException(status_code=404, detail="Series not found")
    return deserialize_doc(series)

@api_router.post("/series", response_model=Series, status_code=201)
async def create_series(input: SeriesCreate):
    series = Series(**input.model_dump())
    doc = serialize_doc(series.model_dump())
    await db.series.insert_one(doc)
    return series

@api_router.get("/series/{series_id}/episodes", response_model=List[Episode])
async def get_series_episodes(series_id: str):
    episodes = await db.episodes.find({"series_id": series_id}, {"_id": 0}).to_list(100)
    return [deserialize_doc(ep) for ep in episodes]

# ==================== EPISODE ROUTES ====================

@api_router.get("/episodes", response_model=List[Episode])
async def get_episodes(series_id: Optional[str] = None):
    query = {"series_id": series_id} if series_id else {}
    episodes = await db.episodes.find(query, {"_id": 0}).to_list(100)
    return [deserialize_doc(ep) for ep in episodes]

@api_router.get("/episodes/{episode_id}", response_model=Episode)
async def get_episode(episode_id: str):
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    return deserialize_doc(episode)

@api_router.post("/episodes", response_model=Episode, status_code=201)
async def create_episode(input: EpisodeCreate):
    episode = Episode(**input.model_dump())
    doc = serialize_doc(episode.model_dump())
    await db.episodes.insert_one(doc)
    return episode

@api_router.put("/episodes/{episode_id}", response_model=Episode)
async def update_episode(episode_id: str, input: EpisodeUpdate):
    existing = await db.episodes.find_one({"id": episode_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.episodes.update_one({"id": episode_id}, {"$set": update_data})
    updated = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    return deserialize_doc(updated)

@api_router.delete("/episodes/{episode_id}")
async def delete_episode(episode_id: str):
    result = await db.episodes.delete_one({"id": episode_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Episode not found")
    return {"message": "Episode deleted successfully"}

# ==================== CHARACTER ROUTES ====================

@api_router.get("/characters", response_model=List[Character])
async def get_characters():
    characters = await db.characters.find({}, {"_id": 0}).to_list(100)
    return [deserialize_doc(char) for char in characters]

@api_router.get("/characters/{character_id}", response_model=Character)
async def get_character(character_id: str):
    character = await db.characters.find_one({"id": character_id}, {"_id": 0})
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return deserialize_doc(character)

@api_router.post("/characters", response_model=Character, status_code=201)
async def create_character(input: CharacterCreate):
    character = Character(**input.model_dump())
    doc = serialize_doc(character.model_dump())
    await db.characters.insert_one(doc)
    return character

@api_router.delete("/characters/{character_id}")
async def delete_character(character_id: str):
    result = await db.characters.delete_one({"id": character_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")
    return {"message": "Character deleted successfully"}

# ==================== IMAGE GENERATION ROUTES ====================

class ImageGenerationRequest(BaseModel):
    scene_id: str
    prompt_override: Optional[str] = None

class SceneImage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    scene_id: str
    episode_id: str
    image_type: str  # "main", "character", "background", "action"
    prompt: str
    image_base64: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

def build_scene_prompts(scene: dict, episode: dict, characters: list) -> List[dict]:
    """Build multiple image prompts for a scene"""
    prompts = []
    
    # Base style for all images
    base_style = "cartoon animation style, Afro-Indigenous aesthetic, warm cosmic colors, painterly cinematic look, honey gold and caramel tones, starfield background, family-friendly, high quality illustration"
    
    # Character reference info
    celestialg_desc = "CelestialG: Black woman with honey golden-caramel glowing skin, full beautiful Afro curls, warm confident expression"
    lilpants_desc = "Lil Pants: Black man with caramel frappuccino skin, short faded box cut with wavy curls, calm cool demeanor, gaming controller"
    littlestar_desc = "Little Star: Child with warm caramel skin with golden undertones, soft curly puffs hair that sparkles, curious joyful expression"
    
    scene_title = scene.get('title', '')
    scene_visual = scene.get('visual', '')
    scene_camera = scene.get('camera', '')
    
    # 1. Main scene establishing shot
    main_prompt = f"{scene_visual}. {base_style}. Camera: {scene_camera}"
    prompts.append({
        "type": "main",
        "prompt": main_prompt,
        "description": f"Main shot: {scene_title}"
    })
    
    # 2. Generate character-focused images based on dialogue
    dialogue = scene.get('dialogue', [])
    for i, line in enumerate(dialogue):
        character = line.get('character', '').upper()
        line_type = line.get('line_type', 'spoken')
        text = line.get('text', '')
        
        if 'CELESTIALG' in character and 'LIL PANTS' not in character:
            char_prompt = f"{celestialg_desc}, {scene_visual}, {'rapping with confidence and style' if line_type == 'rap' else 'speaking warmly'}, {base_style}"
            prompts.append({
                "type": "character",
                "prompt": char_prompt,
                "description": f"CelestialG: {text[:50]}..."
            })
        elif 'LIL PANTS' in character and 'CELESTIALG' not in character:
            char_prompt = f"{lilpants_desc}, {scene_visual}, {'rapping with calm flow' if line_type == 'rap' else 'speaking coolly'}, {base_style}"
            prompts.append({
                "type": "character", 
                "prompt": char_prompt,
                "description": f"Lil Pants: {text[:50]}..."
            })
        elif 'LITTLE STAR' in character:
            char_prompt = f"{littlestar_desc}, {scene_visual}, excited and joyful, {base_style}"
            prompts.append({
                "type": "character",
                "prompt": char_prompt,
                "description": f"Little Star: {text[:50]}..."
            })
        elif 'BOTH' in character or 'ALL' in character:
            if 'LITTLE STAR' in scene_visual or 'Little Star' in scene_visual or 'ALL THREE' in character:
                together_prompt = f"{celestialg_desc} and {lilpants_desc} and {littlestar_desc}, together as a family, {scene_visual}, {'performing together' if line_type == 'rap' else 'sharing a moment'}, {base_style}"
            else:
                together_prompt = f"{celestialg_desc} and {lilpants_desc}, side by side as couple, {scene_visual}, {'rapping in harmony' if line_type == 'rap' else 'connected moment'}, {base_style}"
            prompts.append({
                "type": "character",
                "prompt": together_prompt,
                "description": f"Together: {text[:50]}..."
            })
    
    # 3. Background/atmosphere shot
    bg_prompt = f"Cosmic background scene, {scene_visual}, no characters, atmospheric establishing shot, {base_style}"
    prompts.append({
        "type": "background",
        "prompt": bg_prompt,
        "description": f"Background: {scene_title}"
    })
    
    return prompts

@api_router.get("/episodes/{episode_id}/scenes/{scene_id}/images")
async def get_scene_images(episode_id: str, scene_id: str):
    """Get all generated images for a scene"""
    images = await db.scene_images.find(
        {"episode_id": episode_id, "scene_id": scene_id},
        {"_id": 0}
    ).to_list(100)
    return images

@api_router.get("/episodes/{episode_id}/images")
async def get_episode_images(episode_id: str):
    """Get all generated images for an episode"""
    images = await db.scene_images.find(
        {"episode_id": episode_id},
        {"_id": 0}
    ).to_list(500)
    return images

@api_router.post("/episodes/{episode_id}/scenes/{scene_id}/generate-images")
async def generate_scene_images(episode_id: str, scene_id: str, background_tasks: BackgroundTasks):
    """Generate images for a specific scene"""
    if not image_gen:
        raise HTTPException(status_code=500, detail="Image generation not configured")
    
    # Get episode and scene
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    scene = None
    for s in episode.get('scenes', []):
        if s['id'] == scene_id:
            scene = s
            break
    
    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")
    
    # Get characters for reference
    characters = await db.characters.find({}, {"_id": 0}).to_list(10)
    
    # Build prompts
    prompts = build_scene_prompts(scene, episode, characters)
    
    # Generate images (this will run in background for long operations)
    generated_images = []
    
    for prompt_info in prompts:
        try:
            images = await image_gen.generate_images(
                prompt=prompt_info['prompt'],
                model="gpt-image-1",
                number_of_images=1
            )
            
            if images and len(images) > 0:
                image_base64 = base64.b64encode(images[0]).decode('utf-8')
                
                scene_image = SceneImage(
                    scene_id=scene_id,
                    episode_id=episode_id,
                    image_type=prompt_info['type'],
                    prompt=prompt_info['prompt'],
                    image_base64=image_base64
                )
                
                doc = serialize_doc(scene_image.model_dump())
                await db.scene_images.insert_one(doc)
                
                generated_images.append({
                    "id": scene_image.id,
                    "type": prompt_info['type'],
                    "description": prompt_info['description']
                })
        except Exception as e:
            logger.error(f"Error generating image: {e}")
            generated_images.append({
                "type": prompt_info['type'],
                "error": str(e)
            })
    
    return {
        "message": f"Generated {len([g for g in generated_images if 'error' not in g])} images for scene",
        "scene_id": scene_id,
        "images": generated_images
    }

@api_router.post("/episodes/{episode_id}/generate-all-images")
async def generate_all_episode_images(episode_id: str):
    """Generate images for all scenes in an episode"""
    if not image_gen:
        raise HTTPException(status_code=500, detail="Image generation not configured")
    
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    # Return info about what will be generated
    scenes = episode.get('scenes', [])
    characters = await db.characters.find({}, {"_id": 0}).to_list(10)
    
    total_images = 0
    scene_info = []
    
    for scene in scenes:
        prompts = build_scene_prompts(scene, episode, characters)
        total_images += len(prompts)
        scene_info.append({
            "scene_id": scene['id'],
            "scene_number": scene['scene_number'],
            "title": scene['title'],
            "images_to_generate": len(prompts)
        })
    
    return {
        "episode_id": episode_id,
        "episode_title": episode['title'],
        "total_scenes": len(scenes),
        "total_images_to_generate": total_images,
        "scenes": scene_info,
        "note": "Call POST /api/episodes/{episode_id}/scenes/{scene_id}/generate-images for each scene"
    }

@api_router.delete("/episodes/{episode_id}/images")
async def delete_episode_images(episode_id: str):
    """Delete all generated images for an episode"""
    result = await db.scene_images.delete_many({"episode_id": episode_id})
    return {"message": f"Deleted {result.deleted_count} images"}

# ==================== EXPORT/DOWNLOAD ROUTES ====================

@api_router.get("/episodes/{episode_id}/export/json")
async def export_episode_json(episode_id: str):
    """Export episode as JSON file"""
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    json_content = json.dumps(episode, indent=2, default=str)
    filename = f"S{episode['season']}E{episode['episode_number']}_{episode['title'].replace(' ', '_')}.json"
    
    return StreamingResponse(
        io.BytesIO(json_content.encode()),
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@api_router.get("/episodes/{episode_id}/export/script")
async def export_episode_script(episode_id: str):
    """Export episode as plain text script"""
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    # Build script text
    lines = []
    lines.append(f"{'='*60}")
    lines.append(f"CELESTIALG & LIL PANTS")
    lines.append(f"EPISODE {episode['episode_number']} — \"{episode['title'].upper()}\"")
    lines.append(f"{'='*60}")
    lines.append(f"")
    lines.append(f"Format: {episode['format']}")
    lines.append(f"Audience: {episode['audience']}")
    lines.append(f"Style: {episode['style']}")
    lines.append(f"Length: {episode['length']}")
    lines.append(f"")
    lines.append(f"DESCRIPTION:")
    lines.append(f"{episode['description']}")
    lines.append(f"")
    lines.append(f"{'='*60}")
    lines.append(f"SCENES")
    lines.append(f"{'='*60}")
    
    for scene in episode.get('scenes', []):
        lines.append(f"")
        lines.append(f"--- SCENE {scene['scene_number']}: {scene['title']} ---")
        lines.append(f"")
        lines.append(f"VISUAL: {scene['visual']}")
        lines.append(f"CAMERA: {scene['camera']}")
        lines.append(f"")
        
        for dialogue in scene.get('dialogue', []):
            line_type = f" ({dialogue['line_type']})" if dialogue['line_type'] != 'spoken' else ""
            lines.append(f"{dialogue['character']}{line_type}:")
            for text_line in dialogue['text'].split('\n'):
                lines.append(f"    {text_line}")
            lines.append(f"")
    
    lines.append(f"{'='*60}")
    lines.append(f"END OF EPISODE {episode['episode_number']}")
    lines.append(f"{'='*60}")
    lines.append(f"")
    lines.append(f"CELESTIALG & LIL PANTS")
    lines.append(f"All ages. All light. All love.")
    
    script_content = '\n'.join(lines)
    filename = f"S{episode['season']}E{episode['episode_number']}_{episode['title'].replace(' ', '_')}_Script.txt"
    
    return StreamingResponse(
        io.BytesIO(script_content.encode()),
        media_type="text/plain",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@api_router.get("/episodes/{episode_id}/export/youtube")
async def export_youtube_description(episode_id: str):
    """Export YouTube-ready description with timestamps"""
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    lines = []
    lines.append(f"🌟 CelestialG & Lil Pants | S{episode['season']}E{episode['episode_number']}: {episode['title']}")
    lines.append(f"")
    lines.append(f"{episode['description']}")
    lines.append(f"")
    lines.append(f"━━━━━━━━━━━━━━━━━━━━━━")
    lines.append(f"✨ TIMESTAMPS")
    lines.append(f"━━━━━━━━━━━━━━━━━━━━━━")
    
    # Calculate approximate timestamps (30 seconds per scene average)
    time_offset = 0
    for scene in episode.get('scenes', []):
        minutes = time_offset // 60
        seconds = time_offset % 60
        lines.append(f"{minutes}:{seconds:02d} - {scene['title']}")
        time_offset += 30  # 30 seconds per scene
    
    lines.append(f"")
    lines.append(f"━━━━━━━━━━━━━━━━━━━━━━")
    lines.append(f"🎨 ABOUT THE SERIES")
    lines.append(f"━━━━━━━━━━━━━━━━━━━━━━")
    lines.append(f"A cosmic animated musical series celebrating Afro-Indigenous culture,")
    lines.append(f"family, creativity, and love through freestyle rap and painterly visuals.")
    lines.append(f"")
    lines.append(f"🏷️ TAGS")
    lines.append(f"#CelestialG #LilPants #AnimatedSeries #AfroIndigenous #LofiHipHop #FamilyFriendly #Animation #Rap")
    lines.append(f"")
    lines.append(f"━━━━━━━━━━━━━━━━━━━━━━")
    lines.append(f"All ages. All light. All love. ✨")
    
    return {"youtube_description": '\n'.join(lines), "title": f"CelestialG & Lil Pants | S{episode['season']}E{episode['episode_number']}: {episode['title']}"}

@api_router.get("/episodes/{episode_id}/export/social")
async def export_social_media(episode_id: str):
    """Export social media ready content"""
    episode = await db.episodes.find_one({"id": episode_id}, {"_id": 0})
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")
    
    # Twitter/X post
    twitter = f"🌟 NEW EPISODE! CelestialG & Lil Pants S{episode['season']}E{episode['episode_number']}: \"{episode['title']}\" ✨\n\n{episode['description'][:100]}...\n\n#Animation #AfroIndigenous #LofiHipHop"
    
    # Instagram caption
    instagram = f"✨ EPISODE {episode['episode_number']}: {episode['title'].upper()} ✨\n\n{episode['description']}\n\n🎨 Style: {episode['style']}\n⏱️ Length: {episode['length']}\n\nAll ages. All light. All love. 🌟\n\n#CelestialGandLilPants #AnimatedSeries #AfroIndigenous #FamilyAnimation #LofiBeats #IndigenousArt #BlackAnimation #CosmicVibes"
    
    # TikTok caption
    tiktok = f"CelestialG & Lil Pants Ep {episode['episode_number']} 🌟 {episode['title']} #animation #afroindigenous #lofi #familyfriendly"
    
    return {
        "twitter": twitter,
        "instagram": instagram,
        "tiktok": tiktok,
        "hashtags": ["CelestialGandLilPants", "AnimatedSeries", "AfroIndigenous", "LofiHipHop", "FamilyAnimation", "IndigenousArt", "CosmicVibes"]
    }

# ==================== SEED DATA ROUTE ====================

@api_router.post("/seed")
async def seed_data():
    """Seed the database with Episodes and characters"""
    
    # Check if data already exists
    existing_episodes = await db.episodes.count_documents({})
    existing_characters = await db.characters.count_documents({})
    
    if existing_episodes > 0 and existing_characters > 0:
        return {"message": "Data already seeded", "episodes": existing_episodes, "characters": existing_characters}
    
    # Seed Characters - Main cast + supporting
    characters_data = [
        {
            "name": "CelestialG",
            "full_name": "CelestialG",
            "description": "A radiant creator with honey golden-caramel skin that glows softly like starlight. Her full Afro curls move gently as if touched by celestial winds. She's a mother, maker, and spiritual guide who builds worlds with her words while maintaining perfect balance between creativity and real life.",
            "skin_tone": "Honey golden-caramel",
            "hair_style": "Full Afro curls that move with starlight",
            "personality_traits": ["Confident", "Playful", "Creative", "Spiritual", "Balanced", "Strong imagination", "Warm", "Teasing"],
            "role": "Mother, Maker, Creator",
            "color_primary": "#D4A574",
            "color_secondary": "#FFB347",
            "quote": "Tap in.",
            "rap_verse": "Honey-gold glow, yeah I carry that light\nAfro curls crowned, stars wrapped tight\nIndigenous roots, cosmic in my veins\nI create with intention, turn pressure to gain\nMother and maker, imagination strong\nBuild worlds with my words, still laugh all day long\nSpiritual balance, but I'm real, not stiff\nCelestialG present — yeah, that's the gift"
        },
        {
            "name": "Lil Pants",
            "full_name": "Lil Pants",
            "description": "A grounded provider with caramel frappuccino skin tone and mixed Indigenous wavy curls in a short faded box cut. Always calm and steady, he's a husband, father, and dedicated gamer who streams nightly. His presence is wide even though he doesn't say much.",
            "skin_tone": "Caramel frappuccino",
            "hair_style": "Mixed Indigenous wavy curls, short faded box cut",
            "personality_traits": ["Calm", "Grounded", "Provider", "Protective", "Dry humor", "Steady", "Loving", "Cool"],
            "role": "Husband, Father, Gamer, Provider",
            "color_primary": "#A67B5B",
            "color_secondary": "#C19A6B",
            "quote": "We just getting started.",
            "rap_verse": "Caramel frappé skin, built steady, no rush\nProvider every day, still creating with love\nHusband. Father. Stream nightly, stay live\nGaming hub buzzing when the moon hits the sky\nIndigenous wave fade clean on the side\nI don't say much, but my presence is wide\nProtect what I love, I don't flex, I provide\nLil Pants in the stars — yeah I'm cool with the ride"
        },
        {
            "name": "Little Star",
            "full_name": "Little Star",
            "description": "The child of CelestialG and Lil Pants, a bundle of curiosity and cosmic energy. With a mix of their parents' beautiful features - warm caramel skin with golden undertones and soft curly hair that sparkles. Always asking questions and seeing magic in everything.",
            "skin_tone": "Warm caramel with golden undertones",
            "hair_style": "Soft curly puffs that sparkle like mini galaxies",
            "personality_traits": ["Curious", "Imaginative", "Playful", "Sweet", "Energetic", "Dreamer", "Loving"],
            "role": "Child, Dreamer, Heart of the Family",
            "color_primary": "#E8C49A",
            "color_secondary": "#FFD700",
            "quote": "Look mama, look daddy!",
            "rap_verse": "Little Star shining, I'm the heart of the crew\nAsking all the questions, learning something new\nMama teaches magic, daddy shows me games\nIn this cosmic family, love's our claim to fame"
        },
        {
            "name": "Ancestral Elder",
            "full_name": "The Ancestral Elder",
            "description": "A wise spiritual presence who appears in moments of guidance. An elder ancestor with deep brown skin marked with constellation patterns that glow softly. Their voice echoes with the wisdom of generations, connecting the family to their Indigenous roots.",
            "skin_tone": "Deep brown with glowing constellation patterns",
            "hair_style": "Long silver locs adorned with small stars",
            "personality_traits": ["Wise", "Patient", "Mystical", "Loving", "Protective", "Ancient", "Guiding"],
            "role": "Spiritual Guide, Ancestor, Keeper of Wisdom",
            "color_primary": "#4A3728",
            "color_secondary": "#C0C0C0",
            "quote": "The stars remember what we sometimes forget.",
            "rap_verse": "From the ancient days, wisdom flows through time\nConstellations in my skin, ancestors in my rhyme\nWatch over my children, guide them through the night\nThe Elder stays present, keeping spirits bright"
        },
        {
            "name": "DJ Nebula",
            "full_name": "DJ Nebula",
            "description": "The cosmic beatmaker and longtime friend of the family. A cool, laid-back artist with purple-tinted brown skin and hair that shifts colors like a nebula. Creates all the lo-fi beats that soundtrack their adventures.",
            "skin_tone": "Purple-tinted brown",
            "hair_style": "Color-shifting waves like a nebula cloud",
            "personality_traits": ["Creative", "Chill", "Supportive", "Musical", "Loyal", "Vibe-setter"],
            "role": "Beatmaker, Friend, Musical Soul",
            "color_primary": "#8B5CF6",
            "color_secondary": "#EC4899",
            "quote": "Let the beat tell the story.",
            "rap_verse": "DJ Nebula on the ones and twos\nCrafting cosmic beats, painting purple hues\nEvery track I make got that family sound\nLo-fi vibes floating, keeping love around"
        }
    ]
    
    for char_data in characters_data:
        char = Character(**char_data)
        doc = serialize_doc(char.model_dump())
        await db.characters.insert_one(doc)
    
    # Seed Episode 1
    episode1_data = {
        "title": "Introductions in the Stars",
        "episode_number": 1,
        "season": 1,
        "format": "Musical / Rap Freestyle",
        "audience": "All ages (clean language)",
        "style": "Afro-Indigenous • Painterly • Cinematic • Light comedy",
        "length": "~3–4 minutes",
        "description": "Meet CelestialG and Lil Pants as they introduce themselves through freestyle rap in a beautiful cosmic setting. This pilot episode establishes their personalities, their bond, and the unique visual style of the series.",
        "scenes": [
            {
                "id": str(uuid.uuid4()),
                "scene_number": 1,
                "title": "OPENING – STARFIELD",
                "visual": "Slow-moving star field, soft cosmic clouds drifting. Subtle lo-fi hip-hop beat fades in (90–100 BPM).",
                "camera": "Slow forward push.",
                "dialogue": [
                    {"character": "BOTH", "line_type": "spoken", "text": "Yeah… We right here."}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 2,
                "title": "CELESTIALG ENTERS FRAME",
                "visual": "CelestialG steps forward. Honey golden-caramel skin glows softly. Full Afro curls move gently as if touched by starlight.",
                "camera": "Medium shot, slow sway. Warm rim light.",
                "dialogue": [
                    {"character": "CELESTIALG", "line_type": "rap", "text": "Honey-gold glow, yeah I carry that light\nAfro curls crowned, stars wrapped tight\nIndigenous roots, cosmic in my veins\nI create with intention, turn pressure to gain\nMother and maker, imagination strong\nBuild worlds with my words, still laugh all day long\nSpiritual balance, but I'm real, not stiff\nCelestialG present — yeah, that's the gift"}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 3,
                "title": "LIL PANTS ENTERS FRAME",
                "visual": "Lil Pants steps into view beside her. Caramel frappuccino skin tone, mixed Indigenous wavy curls in a short faded box cut. Controller casually in hand.",
                "camera": "Side angle rotates gently to front. Cooler light with warm edge glow.",
                "dialogue": [
                    {"character": "LIL PANTS", "line_type": "rap", "text": "Caramel frappé skin, built steady, no rush\nProvider every day, still creating with love\nHusband. Father. Stream nightly, stay live\nGaming hub buzzing when the moon hits the sky\nIndigenous wave fade clean on the side\nI don't say much, but my presence is wide\nProtect what I love, I don't flex, I provide\nLil Pants in the stars — yeah I'm cool with the ride"}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 4,
                "title": "COMEDIC BEAT – BOTH ON SCREEN",
                "visual": "They sit side-by-side on a glowing constellation line.",
                "camera": "Balanced two-shot.",
                "dialogue": [
                    {"character": "CELESTIALG", "line_type": "spoken", "text": "You always this calm?"},
                    {"character": "LIL PANTS", "line_type": "spoken", "text": "Somebody gotta balance you."}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 5,
                "title": "SHARED HOOK – TOGETHER",
                "visual": "Stars brighten and pulse gently with the rhythm.",
                "camera": "Slow pull back.",
                "dialogue": [
                    {"character": "BOTH", "line_type": "rap", "text": "We build together, yeah we move as one\nFrom the roots to the sky, still get it done\nFamily first, creativity strong\nCelestialG & Lil Pants — welcome to the song"}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 6,
                "title": "OUTRO – CONSTELLATION FORM",
                "visual": "Stars rearrange to form their names. Music fades gently.",
                "camera": "Fade to wide.",
                "dialogue": [
                    {"character": "LIL PANTS", "line_type": "spoken", "text": "We just getting started."},
                    {"character": "CELESTIALG", "line_type": "spoken", "text": "Tap in."}
                ]
            }
        ]
    }
    
    episode1 = Episode(**episode1_data)
    await db.episodes.insert_one(serialize_doc(episode1.model_dump()))
    
    # Seed Episode 2
    episode2_data = {
        "title": "Building Together",
        "episode_number": 2,
        "season": 1,
        "format": "Musical / Rap Freestyle",
        "audience": "All ages (clean language)",
        "style": "Afro-Indigenous • Painterly • Cinematic • Light comedy",
        "length": "~3–4 minutes",
        "description": "CelestialG and Lil Pants show us what it means to build together - whether it's creating art, gaming, or raising their family. Little Star makes their first appearance, and we see the beautiful chaos of their creative household.",
        "scenes": [
            {
                "id": str(uuid.uuid4()),
                "scene_number": 1,
                "title": "OPENING – THE COSMIC HOME",
                "visual": "A cozy cosmic home floating among gentle nebulae. Warm light glows from windows shaped like constellations. Lo-fi beat fades in, slightly more upbeat (95–105 BPM).",
                "camera": "Slow zoom into the home.",
                "dialogue": [
                    {"character": "CELESTIALG", "line_type": "spoken", "text": "Home is where the stars align."}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 2,
                "title": "CELESTIALG CREATING",
                "visual": "CelestialG sits surrounded by floating holographic art pieces. Her hands move gracefully, pulling colors from the cosmos itself. Paintings of ancestors and future dreams orbit around her.",
                "camera": "Circular tracking shot around her workspace.",
                "dialogue": [
                    {"character": "CELESTIALG", "line_type": "rap", "text": "Pulling dreams from the void, paint with starlight hands\nEvery stroke tells a story that the universe understands\nAncestors whisper colors I ain't even got names for\nCreating worlds for my babies, that's what mama came for\nLate nights with the canvas, coffee getting cold\nBut these visions in my spirit gotta be told\nBuilding something bigger than me, legacy in art\nEvery piece I make comes straight from the heart"}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 3,
                "title": "LIL PANTS GAMING",
                "visual": "Cut to Lil Pants in his gaming setup. Multiple screens show cosmic games and chat streams. His calm demeanor contrasts with the explosive action on screen. Chat messages float by like shooting stars.",
                "camera": "Over-the-shoulder shot, then face reveal.",
                "dialogue": [
                    {"character": "LIL PANTS", "line_type": "rap", "text": "Stream going live, community tuned in\nBuilding something real while I'm getting this win\nThey say gaming's just playing, nah it's deeper than that\nConnecting with people, building bonds that's a fact\nEvery sub, every follow is a friend in the stars\nLil Pants gaming hub reaching near and far\nProvide for my family while I do what I love\nController in my hands, blessed from above"}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 4,
                "title": "LITTLE STAR'S ENTRANCE",
                "visual": "Little Star bursts into frame, trailing sparkles. Their energy is infectious, bouncing between both parents' spaces. They're holding a drawing that looks like both a game controller and a paintbrush merged together.",
                "camera": "Dynamic tracking following Little Star's movement.",
                "dialogue": [
                    {"character": "LITTLE STAR", "line_type": "spoken", "text": "Look what I made! It's both of you together!"},
                    {"character": "CELESTIALG", "line_type": "spoken", "text": "Baby, that's beautiful!"},
                    {"character": "LIL PANTS", "line_type": "spoken", "text": "That's the one. Right there."}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 5,
                "title": "FAMILY FREESTYLE",
                "visual": "All three together now. The room transforms as their energies combine - art pieces and gaming elements swirl together in a cosmic dance. Little Star's drawing floats at the center, glowing.",
                "camera": "Wide shot pulling back to show the magical scene.",
                "dialogue": [
                    {"character": "ALL THREE", "line_type": "rap", "text": "Building together, that's the family way\nEvery single moment, we create every day\nPaint and pixels mixing, dreams taking flight\nCelestialG, Lil Pants, Little Star shining bright\nDon't need no blueprint, we design as we go\nLove is the foundation, watch the legacy grow"}
                ]
            },
            {
                "id": str(uuid.uuid4()),
                "scene_number": 6,
                "title": "CLOSING – FAMILY PORTRAIT",
                "visual": "The family sits together, Little Star between them. Behind them, their cosmic home glows. Stars arrange to frame them like a living portrait.",
                "camera": "Slow push in, then freeze frame becoming a painting.",
                "dialogue": [
                    {"character": "CELESTIALG", "line_type": "spoken", "text": "This right here? This is everything."},
                    {"character": "LIL PANTS", "line_type": "spoken", "text": "Building together."},
                    {"character": "LITTLE STAR", "line_type": "spoken", "text": "Family vibes!"}
                ]
            }
        ]
    }
    
    episode2 = Episode(**episode2_data)
    await db.episodes.insert_one(serialize_doc(episode2.model_dump()))
    
    return {"message": "Data seeded successfully", "episodes": 2, "characters": 5}

@api_router.post("/seed-books")
async def seed_books():
    """Seed the database with CelestiaGlow book series as animated episodes"""
    
    # Check if books already seeded
    existing_series = await db.series.count_documents({"publisher": "Jacobs Brand / CelestiaGlow Publishing"})
    if existing_series > 0:
        series_list = await db.series.find({}, {"_id": 0}).to_list(10)
        episode_count = await db.episodes.count_documents({"series_id": {"$exists": True, "$ne": None}})
        return {"message": "Books already seeded", "series": len(series_list), "episodes": episode_count}
    
    # Create the main series
    book_series = [
        {
            "title": "The Celestial Glow: Aurora of the First Light",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "The origin story of Aurora, the divine creator of light. Follow her journey from the first spark of existence through the creation of worlds, the battle between light and shadow, and her eternal promise to all creation.",
            "style": "Celestial • Creation Mythology • Divine Fantasy",
            "color_primary": "#FFD700",
            "color_secondary": "#FF6B35",
        },
        {
            "title": "The Cosmic Crystalline Tome",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "Enter the Eternal Library where Lyren and Saphyra guard the wisdom of the cosmos. A tale of crystalline knowledge, infinite shelves, and the sacred duty of preserving universal truth.",
            "style": "Cosmic Library • Mystical Knowledge • Crystal Magic",
            "color_primary": "#00CED1",
            "color_secondary": "#9370DB",
        },
        {
            "title": "The Celestial Grimoire",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "The sacred book of celestial magic. Follow Serai and Kael as they discover the Flame of Remembrance and unlock the ancient wisdom of the Grimoire.",
            "style": "Sacred Magic • Ancient Wisdom • Spiritual Journey",
            "color_primary": "#8B4513",
            "color_secondary": "#FFD700",
        },
        {
            "title": "The Celestial Path: The Goddess's Return",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "Aurora descends from the divine realm to walk among mortals. Through Elyra, witness the Gathering of Dawns and the goddess's promise of return.",
            "style": "Divine Return • Mortal Realm • Sacred Path",
            "color_primary": "#E6E6FA",
            "color_secondary": "#FFB6C1",
        },
        {
            "title": "High Celestial Creator & Guide",
            "author": "Areonia Jacobs",
            "publisher": "Jacobs Brand / CelestiaGlow Publishing",
            "description": "The complete guide to the Glow Realm. Witness the birth of the elements, the awakening of life, the Seven Luminaries, and the age of expansion across all creation.",
            "style": "World-Building • Elemental Magic • Cosmic Evolution",
            "color_primary": "#9B59B6",
            "color_secondary": "#3498DB",
        }
    ]
    
    created_series = []
    for series_data in book_series:
        series = Series(**series_data)
        doc = serialize_doc(series.model_dump())
        await db.series.insert_one(doc)
        created_series.append(series)
    
    # Create episodes for Book 1: The Celestial Glow
    book1_series_id = created_series[0].id
    book1_episodes = [
        {
            "title": "The First Light",
            "episode_number": 1,
            "season": 1,
            "series_id": book1_series_id,
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Celestial • Mythological • Cinematic",
            "length": "~4–5 minutes",
            "description": "In the beginning, there was only stillness—an infinite expanse of potential waiting to be realized. Then came the first light: Aurora.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE VOID BEFORE CREATION",
                 "visual": "Absolute darkness. Not emptiness, but infinite potential. Slowly, a single point of golden light appears in the center, pulsing like a heartbeat.",
                 "camera": "Extreme wide shot slowly pushing in toward the light.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "Before time had a name, before space knew distance, there was only the quiet breath of possibility. And within that breath... a spark."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "AURORA'S AWAKENING",
                 "visual": "The light expands, revealing Aurora—a luminous feminine form made of pure golden light, her hair flowing like solar flares, eyes like twin suns.",
                 "camera": "Slow reveal, circular tracking shot around Aurora.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "I am... I am becoming."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "THE FIRST CREATION",
                 "visual": "Aurora raises her hands, and from her fingertips flow rivers of light that become stars, galaxies, nebulae—creation exploding into existence.",
                 "camera": "Dynamic tracking following the streams of creation.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "With her first breath, she exhaled infinity. With her first thought, she dreamed reality into being."}]},
                {"id": str(uuid.uuid4()), "scene_number": 4, "title": "THE SONG OF LIGHT",
                 "visual": "Aurora begins to sing, her voice becoming visible as waves of golden energy that paint the cosmos with color and form.",
                 "camera": "Wide cosmic shot with Aurora at center, creation spiraling outward.",
                 "dialogue": [{"character": "AURORA", "line_type": "sung", "text": "From silence I rise, from darkness I bloom, I am the first light that conquers the gloom."}]}
            ]
        },
        {
            "title": "The Tapestry of Worlds",
            "episode_number": 2,
            "season": 1,
            "series_id": book1_series_id,
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Celestial • Mythological • Cinematic",
            "length": "~4–5 minutes",
            "description": "Aurora weaves the fabric of reality, creating worlds upon worlds, each a unique thread in the infinite tapestry of existence.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE COSMIC LOOM",
                 "visual": "Aurora stands before an enormous loom made of starlight, threads of various colors representing different dimensions and realities.",
                 "camera": "Establishing shot of the loom, then close-up on Aurora's hands.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "Each thread a universe. Each weave a story. Aurora, the eternal weaver, saw not just what was—but what could be."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "WORLDS TAKING FORM",
                 "visual": "As Aurora weaves, spheres of light form—planets, moons, suns—each one unique, some crystal, some fire, some water.",
                 "camera": "Tracking shot following a single thread as it becomes a world.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "You shall be a world of crystal song... and you, a realm of eternal spring... and you—you shall hold my heart."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "THE GLOW REALM EMERGES",
                 "visual": "A particularly bright thread forms into the Glow Realm—a world of luminescent beauty, aurora-lit skies, and crystal forests.",
                 "camera": "Zoom into the Glow Realm, exploring its ethereal landscapes.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "And from her deepest love emerged the Glow Realm—the first world to hold consciousness, the first world to remember its creator."}]}
            ]
        }
    ]
    
    for ep_data in book1_episodes:
        ep = Episode(**ep_data)
        await db.episodes.insert_one(serialize_doc(ep.model_dump()))
    
    # Create episodes for Book 5: High Celestial Creator & Guide (The most comprehensive)
    book5_series_id = created_series[4].id
    book5_episodes = [
        {
            "title": "The First Pulse of Divinity",
            "episode_number": 1,
            "season": 1,
            "series_id": book5_series_id,
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Celestial • Mythological • Cinematic",
            "length": "~5–6 minutes",
            "description": "Before sound, before sight, before separation, there was stillness. Then came the first motion: a pulse that would echo through eternity.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE ETERNAL STILLNESS",
                 "visual": "Pure potential—not void, but infinite possibility. A darkness that shimmers with unseen energy, waiting to be born.",
                 "camera": "Static wide shot, imperceptible movement building.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "Before sound, before sight, before separation, there was stillness. Not void—potential. Every possibility rested within that quiet, coiled like a heartbeat waiting to be born."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "THE FIRST PULSE",
                 "visual": "A ripple of golden energy pulses outward from the center—the first motion of existence. Light begins to weave through the silence.",
                 "camera": "Push in to the pulse, then follow the ripple outward.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "Then came the first motion: a pulse. It did not echo through space, for space did not yet exist. It echoed through being."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "THE BREATH OF BECOMING",
                 "visual": "Aurora's form coalesces from the light—radiant, slow, eternal. Each exhale unfolds into new spectrums of light.",
                 "camera": "Slow reveal of Aurora's divine form.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "I am the thought that desired to know itself. I am creation's first breath."}]},
                {"id": str(uuid.uuid4()), "scene_number": 4, "title": "BIRTH OF THE GLOW REALM",
                 "visual": "Aurora breathes upon a luminous veil, igniting it with colors unseen—hues of empathy, sound made visible, intention woven into texture.",
                 "camera": "Wide shot of the Glow Realm forming, aurora forests and memory oceans.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "This was the Glow Realm, the first world where love had structure, shape, and touch. Neither heaven nor earth, but the place where both learned to speak."}]},
                {"id": str(uuid.uuid4()), "scene_number": 5, "title": "THE SEVEN LUMINARIES",
                 "visual": "Seven luminous beings emerge from Aurora's spectrum—Solyn of flame, Auralis of reflection, Veyra of song, Ethon of order, Lunara of dreams, Cael of motion, Serai of compassion.",
                 "camera": "Panoramic shot of all seven Luminaries surrounding Aurora.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "You are my light divided into purpose. Together, you shall guide all creation."}]}
            ]
        },
        {
            "title": "The Birth of the Elements",
            "episode_number": 2,
            "season": 1,
            "series_id": book5_series_id,
            "format": "Animated • Narrated",
            "audience": "All ages",
            "style": "Celestial • Mythological • Cinematic",
            "length": "~5–6 minutes",
            "description": "From Aurora's essence emerge the five sacred elements—Air, Fire, Water, Earth, and Spirit—each carrying divine purpose.",
            "scenes": [
                {"id": str(uuid.uuid4()), "scene_number": 1, "title": "THE DREAM OF STRUCTURE",
                 "visual": "Aurora places her hands upon the glowing soil. Ripples of pure intention form, and mountains exhale into being.",
                 "camera": "Close-up on Aurora's hands, pull back to reveal landscapes forming.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "After the first dawn, Aurora beheld her creation and smiled. It was perfect, yet still—too still. Creation was no longer thought—it was touch."}]},
                {"id": str(uuid.uuid4()), "scene_number": 2, "title": "AERIS - THE BREATH",
                 "visual": "Aurora exhales, and the first wind dances across the realm—invisible, curious, free. Aeris, the Element of Breath, is born.",
                 "camera": "Tracking shot following the wind across landscapes.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "Be free. Carry my whispers to every corner of existence."}]},
                {"id": str(uuid.uuid4()), "scene_number": 3, "title": "IGNIS - THE FLAME",
                 "visual": "A spark ignites from Aurora's core, bursting into a sun. Ignis, the Element of Flame, blazes with purpose.",
                 "camera": "Dynamic shot of fire spreading across the realm, illuminating everything.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "Its fire lit the stars and gave energy to every being that would ever act in love or faith."}]},
                {"id": str(uuid.uuid4()), "scene_number": 4, "title": "LYRA - THE FLOW",
                 "visual": "Aurora weeps tears of beauty. Rivers of liquid light rise, shimmering with emotion. Lyra, the Element of Flow, is born.",
                 "camera": "Flowing camera movement following water through crystal valleys.",
                 "dialogue": [{"character": "AURORA", "line_type": "spoken", "text": "Teach them that power can be gentle. That even the stillest depths hold divine truth."}]},
                {"id": str(uuid.uuid4()), "scene_number": 5, "title": "SOLARA AND AETHERIS",
                 "visual": "Starlight solidifies into mountains and forests—Solara, the Element of Form. Then from Aurora's heart, the fifth element—Aetheris, pure Spirit—wraps everything in soft luminescence.",
                 "camera": "Split screen showing Earth forming and Spirit connecting all.",
                 "dialogue": [{"character": "NARRATOR", "line_type": "narration", "text": "And thus, the five sacred elements danced together—Air, Fire, Water, Earth, and Spirit—each an echo of the Creator's own nature."}]}
            ]
        }
    ]
    
    for ep_data in book5_episodes:
        ep = Episode(**ep_data)
        await db.episodes.insert_one(serialize_doc(ep.model_dump()))
    
    total_episodes = len(book1_episodes) + len(book5_episodes)
    
    return {
        "message": "Books seeded successfully as animated series",
        "series_created": len(created_series),
        "episodes_created": total_episodes,
        "series": [{"id": s.id, "title": s.title} for s in created_series]
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
