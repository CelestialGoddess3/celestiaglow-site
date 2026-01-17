# CelestiaGlow & Lil Pants Universe Platform - PRD

## Original Problem Statement
Build a platform for an animated series called "CelestialG & Lil Pants" with:
- Character and episode management
- Visual storyboard
- Episode creation capabilities
- Episode player with play/pause/stop controls
- Download and export options (scripts, JSON, social media formats)
- AI-generated visuals for episodes
- Multi-series support for book adaptations

## Core Features Implemented

### 1. Multi-Series Platform
- **Series Selector**: Tab-based navigation between 15+ series
- **Series Management**: API endpoints for CRUD operations
- **Dynamic Content**: Each series displays its own episodes/chapters

### 2. Episode Player
- Scene-by-scene playback with visuals and dialogue
- Play/Pause/Stop controls
- Progress tracking through scenes
- AI-generated image display

### 3. AI Visual Generation
- Integration with `emergentintegrations` library
- GPT-Image-1 model for generating cartoon/animation style visuals
- Batch generation support for entire episodes
- Image storage in MongoDB as base64

### 4. Export & Download Hub
- JSON export for data backup
- Script export as .txt files
- YouTube description generator with timestamps
- Social media formatted text (Twitter, Instagram, TikTok)

### 5. Content Management
- Character profiles with descriptions and traits
- Episode creation form
- Storyboard view

## Technical Architecture

### Frontend (React)
- **Location**: `/app/frontend/src/App.js`
- **Styling**: `/app/frontend/src/App.css`
- **Components**: SeriesTabs, EpisodePlayer, ImageGallery, ExportHub
- **State Management**: React hooks (useState, useEffect)

### Backend (FastAPI)
- **Location**: `/app/backend/server.py`
- **Database**: MongoDB via Motor (async)
- **Image Generation**: emergentintegrations library

### Database Schema
- **series**: id, title, author, publisher, description, style, colors
- **episodes**: id, series_id, title, episode_number, season, scenes[]
- **characters**: id, name, description, traits, colors
- **scene_images**: id, scene_id, episode_id, image_base64, prompt

## Content Inventory

### Series Count: 15
1. CelestialG & Lil Pants (Animated Series) - 2 episodes
2. The Celestial Glow: Aurora of the First Light - 2 chapters
3. The Cosmic Crystalline Tome - 2 chapters
4. The Celestial Grimoire - 2 chapters
5. The Celestial Path: The Goddess's Return - 2 chapters
6. High Celestial Creator & Guide - 2 chapters
7. The Mirror of Lumina - 2 chapters
8. The Aurora Sanctuary - 2 chapters
9. Whispers of the Celestial Circle - 2 chapters
10. Tales from the Cosmic Veil (Kids Book) - 2 chapters
11. The Celestial Code - 2 chapters
12. **Little Light & Starlight** (Book 11, Children's) - 5 chapters ✅ NEW
13. **Starlight Learns to Glow** (Book 12, Children's) - 5 chapters ✅ NEW
14. **The Dream Traveler's Lantern** (Book 13, Children's) - 5 chapters ✅ NEW
15. **The Celestial Glow Chronicles** (Book 14, Epic) - 4 volumes ✅ NEW
16. **CelestiaGlow VR** (Book 15, Sci-Fi) - 4 volumes ✅ NEW

### Total Episodes: 34

## What's Been Implemented (Latest)

### December 2025
- ✅ Seeded Books 11-15 into the platform
  - Book 11: Little Light & Starlight (5 chapters - children's)
  - Book 12: Starlight Learns to Glow (5 chapters - children's)
  - Book 13: The Dream Traveler's Lantern (5 chapters - children's)
  - Book 14: The Celestial Glow Chronicles (4 volumes - epic fantasy)
  - Book 15: CelestiaGlow VR (4 volumes - sci-fi)
- ✅ Created `/api/seed-books-11-15` endpoint
- ✅ All episodes have proper scenes with dialogue and visual descriptions

## Pending Tasks

### P0 - High Priority
1. **Generate Visuals for All Chapters**: Run AI image generation for all ~38 chapters that don't have visuals yet
2. **Verify Existing Visuals**: Confirm Book 9 (Tales from the Cosmic Veil) visuals display correctly

### P1 - Medium Priority
1. **Lo-fi Music Integration**: Add background music (90-100 BPM) to episode player
2. **Prepare for Books 16-20**: User mentioned having 20 books total

### P2 - Future Enhancements
1. Video/animation file upload support
2. User authentication system
3. Advanced content editors
4. Code refactoring (split monolithic files)

## API Endpoints

### Series
- `GET /api/series` - List all series
- `POST /api/series` - Create new series
- `GET /api/series/{id}` - Get series details

### Episodes
- `GET /api/episodes` - List episodes (filter by series_id)
- `GET /api/episodes/{id}` - Get episode details
- `POST /api/episodes` - Create new episode
- `PUT /api/episodes/{id}` - Update episode

### Image Generation
- `POST /api/episodes/{episode_id}/scenes/{scene_id}/generate-images` - Generate images for scene
- `POST /api/episodes/{episode_id}/generate-all-images` - Preview all images to generate
- `DELETE /api/episodes/{episode_id}/images` - Delete episode images

### Export
- `GET /api/episodes/{id}/export/json` - Export as JSON
- `GET /api/episodes/{id}/export/script` - Export as script
- `GET /api/episodes/{id}/export/youtube` - Get YouTube description

### Seeding
- `POST /api/seed` - Seed initial animated series
- `POST /api/seed-books` - Seed Books 1-10
- `POST /api/seed-books-11-15` - Seed Books 11-15

## Environment Variables

### Backend (`/app/backend/.env`)
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `EMERGENT_LLM_KEY` - API key for image generation

### Frontend (`/app/frontend/.env`)
- `REACT_APP_BACKEND_URL` - Backend API URL

## 3rd Party Integrations
- **Gemini/OpenAI Image Generation** via `emergentintegrations` - Uses Emergent LLM Key
