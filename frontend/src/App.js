import React, { useEffect, useState, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Play, Pause, Star, Users, Film, Home, Menu, X, ChevronRight, Sparkles, Mic2, Camera, Eye, Plus, Edit, Trash2, Save } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Cosmic background images
const COSMIC_IMAGES = {
  hero: "https://images.unsplash.com/photo-1528722828814-77b9b83aafb2",
  nebula: "https://images.unsplash.com/photo-1530253051357-e0b79ee40459",
  stars: "https://images.unsplash.com/photo-1709403909532-4b3d9c55c90c",
  energy: "https://images.unsplash.com/photo-1610209455607-89e8b3e0e393"
};

// Character artwork reference
const CHARACTER_ART = "https://customer-assets.emergentagent.com/job_cartoon-central-1/artifacts/ygrvy43a_BBED309A-C721-4DFF-ABC9-94FE697B078B.png";

// ==================== COMPONENTS ====================

const StarField = () => (
  <div className="star-field">
    {[...Array(100)].map((_, i) => (
      <div
        key={i}
        className="star"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 3}s`,
          animationDuration: `${2 + Math.random() * 3}s`
        }}
      />
    ))}
  </div>
);

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-space-dark/80 backdrop-blur-md border-b border-gold/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2" data-testid="nav-logo">
            <Sparkles className="w-8 h-8 text-gold" />
            <span className="text-xl font-bold bg-gradient-to-r from-gold to-caramel bg-clip-text text-transparent">
              CelestialG & Lil Pants
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="nav-link" data-testid="nav-home"><Home className="w-4 h-4" /> Home</Link>
            <Link to="/episodes" className="nav-link" data-testid="nav-episodes"><Film className="w-4 h-4" /> Episodes</Link>
            <Link to="/characters" className="nav-link" data-testid="nav-characters"><Users className="w-4 h-4" /> Characters</Link>
            <Link to="/storyboard" className="nav-link" data-testid="nav-storyboard"><Camera className="w-4 h-4" /> Storyboard</Link>
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)} data-testid="mobile-menu-btn">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-2">
            <Link to="/" className="mobile-nav-link" onClick={() => setIsOpen(false)}><Home className="w-4 h-4" /> Home</Link>
            <Link to="/episodes" className="mobile-nav-link" onClick={() => setIsOpen(false)}><Film className="w-4 h-4" /> Episodes</Link>
            <Link to="/characters" className="mobile-nav-link" onClick={() => setIsOpen(false)}><Users className="w-4 h-4" /> Characters</Link>
            <Link to="/storyboard" className="mobile-nav-link" onClick={() => setIsOpen(false)}><Camera className="w-4 h-4" /> Storyboard</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

const CharacterCard = ({ character, detailed = false }) => {
  const isPrimary = character.name === "CelestialG";
  
  return (
    <div 
      className={`character-card ${isPrimary ? 'celestialg' : 'lilpants'}`}
      data-testid={`character-card-${character.name.toLowerCase().replace(' ', '-')}`}
    >
      <div className="character-portrait-container">
        <img 
          src={CHARACTER_ART} 
          alt={character.name}
          className={`character-portrait ${isPrimary ? 'celestialg-portrait' : 'lilpants-portrait'}`}
        />
        <div className="character-glow" style={{ background: `radial-gradient(circle, ${character.color_primary}40 0%, transparent 70%)` }} />
      </div>
      <h3 className="text-2xl font-bold mt-4" style={{ color: character.color_primary }}>{character.name}</h3>
      <p className="text-gray-300 text-sm mt-1">{character.role}</p>
      
      {detailed && (
        <>
          <p className="text-gray-400 mt-4 text-sm leading-relaxed">{character.description}</p>
          
          <div className="mt-4">
            <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-2">Appearance</h4>
            <p className="text-sm text-gray-300"><strong>Skin:</strong> {character.skin_tone}</p>
            <p className="text-sm text-gray-300"><strong>Hair:</strong> {character.hair_style}</p>
          </div>
          
          <div className="mt-4">
            <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-2">Traits</h4>
            <div className="flex flex-wrap gap-2">
              {character.personality_traits?.map((trait, i) => (
                <span key={i} className="trait-badge" style={{ borderColor: character.color_primary }}>{trait}</span>
              ))}
            </div>
          </div>
          
          {character.rap_verse && (
            <div className="mt-4 p-4 rounded-lg bg-space-darker/50 border border-white/10">
              <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-2">
                <Mic2 className="w-3 h-3" /> Signature Verse
              </h4>
              <p className="text-sm text-gray-300 italic whitespace-pre-line">{character.rap_verse}</p>
            </div>
          )}
          
          {character.quote && (
            <p className="mt-4 text-lg italic" style={{ color: character.color_primary }}>"{character.quote}"</p>
          )}
        </>
      )}
    </div>
  );
};

const SceneCard = ({ scene, episodeTitle }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const getCharacterColor = (char) => {
    if (char.includes('CELESTIALG')) return '#D4A574';
    if (char.includes('LIL PANTS')) return '#A67B5B';
    return '#9CA3AF';
  };

  return (
    <div className="scene-card" data-testid={`scene-${scene.scene_number}`}>
      <div className="flex items-start justify-between">
        <div>
          <span className="scene-number">Scene {scene.scene_number}</span>
          <h3 className="text-xl font-semibold text-white mt-1">{scene.title}</h3>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gold hover:text-gold-light transition"
          data-testid={`scene-expand-${scene.scene_number}`}
        >
          <ChevronRight className={`w-6 h-6 transform transition ${isExpanded ? 'rotate-90' : ''}`} />
        </button>
      </div>
      
      <div className="mt-4 grid md:grid-cols-2 gap-4">
        <div className="flex items-start gap-2">
          <Eye className="w-4 h-4 text-purple-400 mt-1 flex-shrink-0" />
          <div>
            <span className="text-xs uppercase tracking-wider text-purple-400">Visual</span>
            <p className="text-sm text-gray-300 mt-1">{scene.visual}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Camera className="w-4 h-4 text-blue-400 mt-1 flex-shrink-0" />
          <div>
            <span className="text-xs uppercase tracking-wider text-blue-400">Camera</span>
            <p className="text-sm text-gray-300 mt-1">{scene.camera}</p>
          </div>
        </div>
      </div>
      
      {isExpanded && scene.dialogue && scene.dialogue.length > 0 && (
        <div className="mt-6 space-y-4 border-t border-white/10 pt-4">
          <h4 className="text-sm uppercase tracking-wider text-gray-500 flex items-center gap-2">
            <Mic2 className="w-4 h-4" /> Dialogue
          </h4>
          {scene.dialogue.map((line, i) => (
            <div key={i} className="dialogue-line">
              <span 
                className="dialogue-character"
                style={{ color: getCharacterColor(line.character) }}
              >
                {line.character}
                {line.line_type !== 'spoken' && (
                  <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-white/10">
                    {line.line_type}
                  </span>
                )}
              </span>
              <p className={`dialogue-text ${line.line_type === 'rap' ? 'whitespace-pre-line font-mono' : ''}`}>
                {line.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==================== PAGES ====================

const HomePage = () => {
  const [characters, setCharacters] = useState([]);
  const [featuredEpisode, setFeaturedEpisode] = useState(null);
  const [loading, setLoading] = useState(true);

  const seedAndFetch = useCallback(async () => {
    try {
      // Seed data first
      await axios.post(`${API}/seed`);
      
      // Fetch characters and episodes
      const [charsRes, epsRes] = await Promise.all([
        axios.get(`${API}/characters`),
        axios.get(`${API}/episodes`)
      ]);
      
      setCharacters(charsRes.data);
      if (epsRes.data.length > 0) {
        setFeaturedEpisode(epsRes.data[0]);
      }
    } catch (e) {
      console.error("Error fetching data:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    seedAndFetch();
  }, [seedAndFetch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero-section" data-testid="hero-section">
        <div className="hero-bg" style={{ backgroundImage: `url(${COSMIC_IMAGES.hero})` }} />
        <StarField />
        <div className="hero-content">
          <div className="hero-character-art">
            <img src={CHARACTER_ART} alt="CelestialG & Lil Pants" className="hero-characters-image" />
          </div>
          <h1 className="hero-title">
            <span className="text-gold">CelestialG</span>
            <span className="text-white"> & </span>
            <span className="text-caramel">Lil Pants</span>
          </h1>
          <p className="hero-subtitle">All ages. All light. All love.</p>
          <p className="hero-description">
            A cosmic animated musical series celebrating Afro-Indigenous culture, 
            family, creativity, and love through freestyle rap and painterly visuals.
          </p>
          <div className="hero-badges">
            <span className="badge">Musical / Rap Freestyle</span>
            <span className="badge">Afro-Indigenous</span>
            <span className="badge">Family Friendly</span>
          </div>
          <div className="hero-cta">
            <Link to="/episodes" className="btn-primary" data-testid="watch-now-btn">
              <Play className="w-5 h-5" /> Watch Episode 1
            </Link>
            <Link to="/characters" className="btn-secondary" data-testid="meet-characters-btn">
              <Users className="w-5 h-5" /> Meet the Characters
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Episode */}
      {featuredEpisode && (
        <section className="section" data-testid="featured-episode">
          <div className="section-header">
            <Star className="w-6 h-6 text-gold" />
            <h2>Featured Episode</h2>
          </div>
          <div className="featured-card">
            <div className="featured-image" style={{ backgroundImage: `url(${COSMIC_IMAGES.nebula})` }}>
              <div className="featured-overlay">
                <span className="episode-badge">S{featuredEpisode.season} E{featuredEpisode.episode_number}</span>
              </div>
            </div>
            <div className="featured-content">
              <h3>{featuredEpisode.title}</h3>
              <p className="text-gray-400 mt-2">{featuredEpisode.description}</p>
              <div className="featured-meta">
                <span><Film className="w-4 h-4" /> {featuredEpisode.format}</span>
                <span><Sparkles className="w-4 h-4" /> {featuredEpisode.style}</span>
              </div>
              <Link to={`/episodes/${featuredEpisode.id}`} className="btn-primary mt-4" data-testid="view-episode-btn">
                View Full Script <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Characters Preview */}
      <section className="section" data-testid="characters-preview">
        <div className="section-header">
          <Users className="w-6 h-6 text-gold" />
          <h2>Meet the Stars</h2>
        </div>
        <div className="characters-grid">
          {characters.map(char => (
            <CharacterCard key={char.id} character={char} />
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/characters" className="btn-secondary">
            View Full Profiles <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Series Info */}
      <section className="section bg-gradient-to-b from-space-dark to-space-darker">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">About the Series</h2>
          <p className="text-gray-300 text-lg leading-relaxed">
            <strong className="text-gold">CelestialG & Lil Pants</strong> is an animated musical series 
            that blends Afro-Indigenous aesthetics with cosmic visuals and freestyle rap. 
            Following a creative mother and her grounded gamer husband, each episode celebrates 
            family, spirituality, and the power of building together.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            <div className="info-card">
              <Sparkles className="w-10 h-10 text-gold mx-auto" />
              <h3>Painterly Visuals</h3>
              <p>Cinematic animation style with warm, cosmic aesthetics</p>
            </div>
            <div className="info-card">
              <Mic2 className="w-10 h-10 text-caramel mx-auto" />
              <h3>Musical Format</h3>
              <p>Lo-fi hip-hop beats with freestyle rap storytelling</p>
            </div>
            <div className="info-card">
              <Users className="w-10 h-10 text-purple-400 mx-auto" />
              <h3>Family First</h3>
              <p>Clean content celebrating love, creativity, and togetherness</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const EpisodesPage = () => {
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEpisodes = async () => {
      try {
        await axios.post(`${API}/seed`);
        const res = await axios.get(`${API}/episodes`);
        setEpisodes(res.data);
      } catch (e) {
        console.error("Error fetching episodes:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchEpisodes();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }

  return (
    <div className="page-container pt-24">
      <StarField />
      <div className="max-w-6xl mx-auto px-4">
        <div className="page-header">
          <h1 className="page-title">Episodes</h1>
          <p className="page-subtitle">Explore the cosmic adventures of CelestialG & Lil Pants</p>
          <Link to="/episodes/new" className="btn-primary mt-4" data-testid="create-episode-btn">
            <Plus className="w-4 h-4" /> Create New Episode
          </Link>
        </div>

        <div className="episodes-grid">
          {episodes.map(ep => (
            <Link key={ep.id} to={`/episodes/${ep.id}`} className="episode-card" data-testid={`episode-card-${ep.episode_number}`}>
              <div className="episode-thumbnail" style={{ backgroundImage: `url(${COSMIC_IMAGES.stars})` }}>
                <span className="episode-badge">S{ep.season} E{ep.episode_number}</span>
              </div>
              <div className="episode-info">
                <h3>{ep.title}</h3>
                <p>{ep.description?.slice(0, 100)}...</p>
                <div className="episode-meta">
                  <span>{ep.length}</span>
                  <span>{ep.scenes?.length || 0} scenes</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {episodes.length === 0 && (
          <div className="empty-state">
            <Film className="w-16 h-16 text-gray-600 mx-auto" />
            <h3>No Episodes Yet</h3>
            <p>Create your first episode to get started!</p>
            <Link to="/episodes/new" className="btn-primary mt-4">
              <Plus className="w-4 h-4" /> Create Episode
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

const EpisodeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [episode, setEpisode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const fetchEpisode = async () => {
      try {
        const res = await axios.get(`${API}/episodes/${id}`);
        setEpisode(res.data);
      } catch (e) {
        console.error("Error fetching episode:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchEpisode();
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this episode?')) {
      try {
        await axios.delete(`${API}/episodes/${id}`);
        navigate('/episodes');
      } catch (e) {
        console.error("Error deleting episode:", e);
      }
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }

  if (!episode) {
    return (
      <div className="page-container pt-24">
        <div className="empty-state">
          <h3>Episode Not Found</h3>
          <Link to="/episodes" className="btn-primary mt-4">Back to Episodes</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container pt-20">
      <StarField />
      
      {/* Episode Header */}
      <div className="episode-header" style={{ backgroundImage: `url(${COSMIC_IMAGES.energy})` }}>
        <div className="episode-header-overlay">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center gap-2 mb-4">
              <Link to="/episodes" className="text-gray-400 hover:text-white transition">Episodes</Link>
              <ChevronRight className="w-4 h-4 text-gray-600" />
              <span className="text-gold">S{episode.season} E{episode.episode_number}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{episode.title}</h1>
            <p className="text-gray-300 text-lg max-w-3xl">{episode.description}</p>
            
            <div className="flex flex-wrap gap-3 mt-6">
              <span className="badge">{episode.format}</span>
              <span className="badge">{episode.style}</span>
              <span className="badge">{episode.audience}</span>
              <span className="badge">{episode.length}</span>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setIsPlaying(!isPlaying)} 
                className="btn-primary"
                data-testid="play-btn"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {isPlaying ? 'Pause' : 'Play Scene Audio'}
              </button>
              <Link to={`/episodes/${id}/edit`} className="btn-secondary" data-testid="edit-episode-btn">
                <Edit className="w-4 h-4" /> Edit
              </Link>
              <button onClick={handleDelete} className="btn-danger" data-testid="delete-episode-btn">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scenes */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Camera className="w-6 h-6 text-gold" /> Scenes ({episode.scenes?.length || 0})
        </h2>
        <div className="scenes-list">
          {episode.scenes?.map(scene => (
            <SceneCard key={scene.id} scene={scene} episodeTitle={episode.title} />
          ))}
        </div>
      </div>
    </div>
  );
};

const CharactersPage = () => {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        await axios.post(`${API}/seed`);
        const res = await axios.get(`${API}/characters`);
        setCharacters(res.data);
      } catch (e) {
        console.error("Error fetching characters:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchCharacters();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }

  return (
    <div className="page-container pt-24">
      <StarField />
      <div className="max-w-6xl mx-auto px-4">
        <div className="page-header">
          <h1 className="page-title">Characters</h1>
          <p className="page-subtitle">Meet the stars of our cosmic story</p>
        </div>

        <div className="characters-detail-grid">
          {characters.map(char => (
            <CharacterCard key={char.id} character={char} detailed />
          ))}
        </div>
      </div>
    </div>
  );
};

const StoryboardPage = () => {
  const [episodes, setEpisodes] = useState([]);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await axios.post(`${API}/seed`);
        const res = await axios.get(`${API}/episodes`);
        setEpisodes(res.data);
        if (res.data.length > 0) {
          setSelectedEpisode(res.data[0]);
        }
      } catch (e) {
        console.error("Error fetching data:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }

  return (
    <div className="page-container pt-24">
      <StarField />
      <div className="max-w-7xl mx-auto px-4">
        <div className="page-header">
          <h1 className="page-title">Storyboard</h1>
          <p className="page-subtitle">Scene-by-scene visual breakdown</p>
        </div>

        {/* Episode Selector */}
        <div className="mb-8">
          <label className="text-gray-400 text-sm mb-2 block">Select Episode</label>
          <select 
            value={selectedEpisode?.id || ''}
            onChange={(e) => setSelectedEpisode(episodes.find(ep => ep.id === e.target.value))}
            className="storyboard-select"
            data-testid="episode-selector"
          >
            {episodes.map(ep => (
              <option key={ep.id} value={ep.id}>
                S{ep.season}E{ep.episode_number}: {ep.title}
              </option>
            ))}
          </select>
        </div>

        {selectedEpisode && (
          <>
            <div className="storyboard-header">
              <h2>{selectedEpisode.title}</h2>
              <div className="storyboard-meta">
                <span>{selectedEpisode.format}</span>
                <span>{selectedEpisode.length}</span>
                <span>{selectedEpisode.scenes?.length || 0} Scenes</span>
              </div>
            </div>

            <div className="storyboard-grid">
              {selectedEpisode.scenes?.map((scene, index) => (
                <div key={scene.id} className="storyboard-frame" data-testid={`storyboard-scene-${index + 1}`}>
                  <div className="storyboard-frame-header">
                    <span className="frame-number">{index + 1}</span>
                    <h3>{scene.title}</h3>
                  </div>
                  
                  <div className="storyboard-visual" style={{ 
                    backgroundImage: `url(${COSMIC_IMAGES[Object.keys(COSMIC_IMAGES)[index % 4]]})` 
                  }}>
                    <div className="storyboard-visual-overlay">
                      <Eye className="w-8 h-8 text-white/50" />
                    </div>
                  </div>
                  
                  <div className="storyboard-details">
                    <div className="detail-row">
                      <span className="detail-label">Visual</span>
                      <p>{scene.visual}</p>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Camera</span>
                      <p>{scene.camera}</p>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Dialogue</span>
                      <div className="dialogue-preview">
                        {scene.dialogue?.slice(0, 2).map((line, i) => (
                          <p key={i}><strong>{line.character}:</strong> {line.text.slice(0, 50)}...</p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const EpisodeFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    episode_number: 1,
    season: 1,
    format: 'Musical / Rap Freestyle',
    audience: 'All ages (clean language)',
    style: 'Afro-Indigenous • Painterly • Cinematic • Light comedy',
    length: '~3–4 minutes',
    description: '',
    scenes: []
  });

  useEffect(() => {
    if (isEdit) {
      const fetchEpisode = async () => {
        try {
          const res = await axios.get(`${API}/episodes/${id}`);
          setFormData(res.data);
        } catch (e) {
          console.error("Error fetching episode:", e);
        } finally {
          setLoading(false);
        }
      };
      fetchEpisode();
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await axios.put(`${API}/episodes/${id}`, formData);
      } else {
        await axios.post(`${API}/episodes`, formData);
      }
      navigate('/episodes');
    } catch (e) {
      console.error("Error saving episode:", e);
    } finally {
      setSaving(false);
    }
  };

  const addScene = () => {
    const newScene = {
      id: crypto.randomUUID(),
      scene_number: formData.scenes.length + 1,
      title: '',
      visual: '',
      camera: '',
      dialogue: []
    };
    setFormData({ ...formData, scenes: [...formData.scenes, newScene] });
  };

  const updateScene = (index, field, value) => {
    const newScenes = [...formData.scenes];
    newScenes[index] = { ...newScenes[index], [field]: value };
    setFormData({ ...formData, scenes: newScenes });
  };

  const removeScene = (index) => {
    const newScenes = formData.scenes.filter((_, i) => i !== index);
    // Renumber scenes
    newScenes.forEach((scene, i) => scene.scene_number = i + 1);
    setFormData({ ...formData, scenes: newScenes });
  };

  const addDialogue = (sceneIndex) => {
    const newScenes = [...formData.scenes];
    newScenes[sceneIndex].dialogue.push({ character: '', line_type: 'spoken', text: '' });
    setFormData({ ...formData, scenes: newScenes });
  };

  const updateDialogue = (sceneIndex, dialogueIndex, field, value) => {
    const newScenes = [...formData.scenes];
    newScenes[sceneIndex].dialogue[dialogueIndex][field] = value;
    setFormData({ ...formData, scenes: newScenes });
  };

  const removeDialogue = (sceneIndex, dialogueIndex) => {
    const newScenes = [...formData.scenes];
    newScenes[sceneIndex].dialogue = newScenes[sceneIndex].dialogue.filter((_, i) => i !== dialogueIndex);
    setFormData({ ...formData, scenes: newScenes });
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }

  return (
    <div className="page-container pt-24">
      <StarField />
      <div className="max-w-4xl mx-auto px-4">
        <div className="page-header">
          <h1 className="page-title">{isEdit ? 'Edit Episode' : 'Create New Episode'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update your episode script' : 'Write a new episode for the series'}</p>
        </div>

        <form onSubmit={handleSubmit} className="episode-form" data-testid="episode-form">
          <div className="form-section">
            <h2>Episode Details</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Episode title"
                  required
                  data-testid="input-title"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Season</label>
                  <input
                    type="number"
                    value={formData.season}
                    onChange={(e) => setFormData({ ...formData, season: parseInt(e.target.value) })}
                    min="1"
                    data-testid="input-season"
                  />
                </div>
                <div className="form-group">
                  <label>Episode #</label>
                  <input
                    type="number"
                    value={formData.episode_number}
                    onChange={(e) => setFormData({ ...formData, episode_number: parseInt(e.target.value) })}
                    min="1"
                    data-testid="input-episode-number"
                  />
                </div>
                <div className="form-group">
                  <label>Length</label>
                  <input
                    type="text"
                    value={formData.length}
                    onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                    placeholder="~3-4 minutes"
                    data-testid="input-length"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the episode"
                  rows={3}
                  data-testid="input-description"
                />
              </div>
              <div className="form-group">
                <label>Format</label>
                <input
                  type="text"
                  value={formData.format}
                  onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                  data-testid="input-format"
                />
              </div>
              <div className="form-group">
                <label>Style</label>
                <input
                  type="text"
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  data-testid="input-style"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="flex items-center justify-between mb-4">
              <h2>Scenes</h2>
              <button type="button" onClick={addScene} className="btn-secondary" data-testid="add-scene-btn">
                <Plus className="w-4 h-4" /> Add Scene
              </button>
            </div>

            {formData.scenes.map((scene, sceneIndex) => (
              <div key={scene.id} className="scene-form" data-testid={`scene-form-${sceneIndex}`}>
                <div className="scene-form-header">
                  <span>Scene {scene.scene_number}</span>
                  <button 
                    type="button" 
                    onClick={() => removeScene(sceneIndex)}
                    className="btn-icon-danger"
                    data-testid={`remove-scene-${sceneIndex}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={scene.title}
                    onChange={(e) => updateScene(sceneIndex, 'title', e.target.value)}
                    placeholder="Scene title"
                  />
                </div>
                <div className="form-group">
                  <label>Visual Description</label>
                  <textarea
                    value={scene.visual}
                    onChange={(e) => updateScene(sceneIndex, 'visual', e.target.value)}
                    placeholder="Describe the visual elements"
                    rows={2}
                  />
                </div>
                <div className="form-group">
                  <label>Camera Direction</label>
                  <input
                    type="text"
                    value={scene.camera}
                    onChange={(e) => updateScene(sceneIndex, 'camera', e.target.value)}
                    placeholder="Camera movement and framing"
                  />
                </div>

                {/* Dialogue */}
                <div className="dialogue-section">
                  <div className="flex items-center justify-between mb-2">
                    <label>Dialogue</label>
                    <button 
                      type="button" 
                      onClick={() => addDialogue(sceneIndex)}
                      className="btn-text"
                    >
                      <Plus className="w-3 h-3" /> Add Line
                    </button>
                  </div>
                  {scene.dialogue.map((line, dialogueIndex) => (
                    <div key={dialogueIndex} className="dialogue-form-row">
                      <input
                        type="text"
                        value={line.character}
                        onChange={(e) => updateDialogue(sceneIndex, dialogueIndex, 'character', e.target.value)}
                        placeholder="Character"
                        className="w-32"
                      />
                      <select
                        value={line.line_type}
                        onChange={(e) => updateDialogue(sceneIndex, dialogueIndex, 'line_type', e.target.value)}
                        className="w-24"
                      >
                        <option value="spoken">Spoken</option>
                        <option value="rap">Rap</option>
                        <option value="sung">Sung</option>
                      </select>
                      <textarea
                        value={line.text}
                        onChange={(e) => updateDialogue(sceneIndex, dialogueIndex, 'text', e.target.value)}
                        placeholder="Dialogue text"
                        rows={2}
                        className="flex-1"
                      />
                      <button 
                        type="button" 
                        onClick={() => removeDialogue(sceneIndex, dialogueIndex)}
                        className="btn-icon-danger"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/episodes')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving} data-testid="save-episode-btn">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : (isEdit ? 'Update Episode' : 'Create Episode')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== APP ====================

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/episodes" element={<EpisodesPage />} />
          <Route path="/episodes/new" element={<EpisodeFormPage />} />
          <Route path="/episodes/:id" element={<EpisodeDetailPage />} />
          <Route path="/episodes/:id/edit" element={<EpisodeFormPage />} />
          <Route path="/characters" element={<CharactersPage />} />
          <Route path="/storyboard" element={<StoryboardPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
