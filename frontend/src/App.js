import React, { useEffect, useState, useCallback, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Play, Pause, Star, Users, Film, Home, Menu, X, ChevronRight, Sparkles, Mic2, Camera, Eye, Plus, Edit, Trash2, Save, Square, SkipBack, SkipForward, Volume2, VolumeX, Download, Share2, Youtube, Twitter, Instagram, FileText, FileJson, Maximize, Minimize, Image, Loader2, RefreshCw, ChevronLeft, Grid3X3 } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Cosmic background images (fallbacks)
const COSMIC_IMAGES = {
  hero: "https://images.unsplash.com/photo-1528722828814-77b9b83aafb2",
  nebula: "https://images.unsplash.com/photo-1530253051357-e0b79ee40459",
  stars: "https://images.unsplash.com/photo-1709403909532-4b3d9c55c90c",
  energy: "https://images.unsplash.com/photo-1610209455607-89e8b3e0e393",
  home: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564",
  galaxy: "https://images.unsplash.com/photo-1684151952112-53d0917c685b"
};

// Character artwork reference
const CHARACTER_ART = "https://customer-assets.emergentagent.com/job_cartoon-central-1/artifacts/ygrvy43a_BBED309A-C721-4DFF-ABC9-94FE697B078B.png";

// Lo-fi music tracks (royalty-free placeholder URLs - in production would use actual tracks)
const LOFI_TRACKS = [
  "https://assets.mixkit.co/music/preview/mixkit-hip-hop-02-738.mp3",
  "https://assets.mixkit.co/music/preview/mixkit-sleepy-cat-135.mp3"
];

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

// ==================== EPISODE PLAYER COMPONENT ====================

const EpisodePlayer = ({ episode, onClose }) => {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDialogue, setShowDialogue] = useState(true);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [sceneImages, setSceneImages] = useState({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loadingImages, setLoadingImages] = useState(false);
  const audioRef = useRef(null);
  const playerRef = useRef(null);
  const intervalRef = useRef(null);

  const currentScene = episode?.scenes?.[currentSceneIndex];
  const totalScenes = episode?.scenes?.length || 0;
  const progress = totalScenes > 0 ? ((currentSceneIndex + 1) / totalScenes) * 100 : 0;
  
  // Get images for current scene
  const currentSceneImages = currentScene ? (sceneImages[currentScene.id] || []) : [];
  const currentImage = currentSceneImages[currentImageIndex];

  // Fetch images for the episode
  useEffect(() => {
    const fetchImages = async () => {
      if (!episode?.id) return;
      setLoadingImages(true);
      try {
        const res = await axios.get(`${API}/episodes/${episode.id}/images`);
        // Group images by scene_id
        const grouped = {};
        res.data.forEach(img => {
          if (!grouped[img.scene_id]) grouped[img.scene_id] = [];
          grouped[img.scene_id].push(img);
        });
        setSceneImages(grouped);
      } catch (e) {
        console.error("Error fetching images:", e);
      }
      setLoadingImages(false);
    };
    fetchImages();
  }, [episode?.id]);

  // Reset image index when scene changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [currentSceneIndex]);

  useEffect(() => {
    // Auto-advance scenes when playing
    if (isPlaying && currentScene) {
      const dialogueCount = currentScene.dialogue?.length || 1;
      const sceneTime = dialogueCount * 4000; // 4 seconds per dialogue line

      intervalRef.current = setTimeout(() => {
        if (dialogueIndex < (currentScene.dialogue?.length || 1) - 1) {
          setDialogueIndex(d => d + 1);
        } else if (currentSceneIndex < totalScenes - 1) {
          setCurrentSceneIndex(i => i + 1);
          setDialogueIndex(0);
        } else {
          setIsPlaying(false);
        }
      }, 4000);
    }

    return () => clearTimeout(intervalRef.current);
  }, [isPlaying, currentSceneIndex, dialogueIndex, currentScene, totalScenes]);

  useEffect(() => {
    // Play/pause audio with player
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handlePlay = () => setIsPlaying(true);
  const handlePause = () => setIsPlaying(false);
  const handleStop = () => {
    setIsPlaying(false);
    setCurrentSceneIndex(0);
    setDialogueIndex(0);
  };

  const handlePrevScene = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(i => i - 1);
      setDialogueIndex(0);
    }
  };

  const handleNextScene = () => {
    if (currentSceneIndex < totalScenes - 1) {
      setCurrentSceneIndex(i => i + 1);
      setDialogueIndex(0);
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      playerRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
  };

  const handlePrevImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(i => i - 1);
    }
  };

  const handleNextImage = () => {
    if (currentImageIndex < currentSceneImages.length - 1) {
      setCurrentImageIndex(i => i + 1);
    }
  };

  const getCharacterColor = (char) => {
    if (char?.includes('CELESTIALG')) return '#D4A574';
    if (char?.includes('LIL PANTS')) return '#A67B5B';
    if (char?.includes('LITTLE STAR')) return '#FFD700';
    if (char?.includes('ELDER') || char?.includes('ANCESTRAL')) return '#C0C0C0';
    if (char?.includes('DJ NEBULA')) return '#8B5CF6';
    if (char?.includes('BOTH') || char?.includes('ALL')) return 'linear-gradient(90deg, #D4A574, #A67B5B)';
    return '#9CA3AF';
  };

  // Get background image - prefer generated image, fallback to cosmic stock image
  const getBackgroundImage = () => {
    if (currentImage?.image_base64) {
      return `data:image/png;base64,${currentImage.image_base64}`;
    }
    return COSMIC_IMAGES[Object.keys(COSMIC_IMAGES)[currentSceneIndex % 6]];
  };

  if (!episode) return null;

  return (
    <div className="episode-player-overlay">
      <div ref={playerRef} className={`episode-player ${isFullscreen ? 'fullscreen' : ''}`}>
        {/* Header */}
        <div className="player-header">
          <div>
            <span className="text-gold text-sm">S{episode.season} E{episode.episode_number}</span>
            <h2 className="text-xl font-bold text-white">{episode.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {loadingImages && <Loader2 className="w-5 h-5 text-gold animate-spin" />}
            {currentSceneImages.length > 0 && (
              <span className="text-xs text-gray-400">
                {currentImageIndex + 1}/{currentSceneImages.length} frames
              </span>
            )}
            <button onClick={onClose} className="player-close-btn" data-testid="player-close">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Visual Display - Now with Generated Images */}
        <div className="player-visual" style={{ backgroundImage: `url(${getBackgroundImage()})` }}>
          {/* Image navigation overlay */}
          {currentSceneImages.length > 1 && (
            <div className="image-nav-overlay">
              <button 
                onClick={handlePrevImage} 
                disabled={currentImageIndex === 0}
                className="image-nav-btn prev"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={handleNextImage}
                disabled={currentImageIndex === currentSceneImages.length - 1}
                className="image-nav-btn next"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}
          
          <div className="player-visual-overlay">
            <div className="scene-info">
              <span className="scene-badge">Scene {currentScene?.scene_number}</span>
              <h3 className="scene-title">{currentScene?.title}</h3>
              {currentImage && (
                <span className="image-type-badge">{currentImage.image_type}</span>
              )}
            </div>
            
            <div className="visual-description">
              <Eye className="w-4 h-4" />
              <p>{currentScene?.visual}</p>
            </div>

            <div className="camera-direction">
              <Camera className="w-4 h-4" />
              <p>{currentScene?.camera}</p>
            </div>
          </div>
        </div>

        {/* Dialogue Display */}
        {showDialogue && currentScene?.dialogue && currentScene.dialogue.length > 0 && (
          <div className="player-dialogue">
            <div className="dialogue-display">
              {currentScene.dialogue.map((line, i) => (
                <div 
                  key={i} 
                  className={`dialogue-item ${i === dialogueIndex ? 'active' : i < dialogueIndex ? 'past' : 'future'}`}
                >
                  <span 
                    className="dialogue-speaker"
                    style={{ 
                      color: getCharacterColor(line.character),
                      background: line.character.includes('BOTH') || line.character.includes('ALL') ? getCharacterColor(line.character) : 'transparent',
                      WebkitBackgroundClip: line.character.includes('BOTH') || line.character.includes('ALL') ? 'text' : 'unset',
                      WebkitTextFillColor: line.character.includes('BOTH') || line.character.includes('ALL') ? 'transparent' : 'unset'
                    }}
                  >
                    {line.character}
                    {line.line_type !== 'spoken' && (
                      <span className="line-type-badge">{line.line_type}</span>
                    )}
                  </span>
                  <p className={`dialogue-content ${line.line_type === 'rap' ? 'rap-text' : ''}`}>
                    {line.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="player-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-text">{currentSceneIndex + 1} / {totalScenes} scenes</span>
        </div>

        {/* Controls */}
        <div className="player-controls">
          <div className="controls-left">
            <button onClick={handlePrevScene} disabled={currentSceneIndex === 0} data-testid="player-prev">
              <SkipBack className="w-5 h-5" />
            </button>
            
            {isPlaying ? (
              <button onClick={handlePause} className="play-btn" data-testid="player-pause">
                <Pause className="w-6 h-6" />
              </button>
            ) : (
              <button onClick={handlePlay} className="play-btn" data-testid="player-play">
                <Play className="w-6 h-6" />
              </button>
            )}
            
            <button onClick={handleStop} data-testid="player-stop">
              <Square className="w-5 h-5" />
            </button>
            
            <button onClick={handleNextScene} disabled={currentSceneIndex === totalScenes - 1} data-testid="player-next">
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <div className="controls-right">
            <button onClick={() => setIsMuted(!isMuted)} data-testid="player-mute">
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button onClick={toggleFullscreen} data-testid="player-fullscreen">
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Hidden Audio */}
        <audio ref={audioRef} loop>
          <source src={LOFI_TRACKS[0]} type="audio/mpeg" />
        </audio>
      </div>
    </div>
  );
};

// ==================== DOWNLOAD/EXPORT MODAL ====================

const ExportModal = ({ episode, onClose }) => {
  const [youtubeData, setYoutubeData] = useState(null);
  const [socialData, setSocialData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchExportData = async () => {
      setLoading(true);
      try {
        const [ytRes, socialRes] = await Promise.all([
          axios.get(`${API}/episodes/${episode.id}/export/youtube`),
          axios.get(`${API}/episodes/${episode.id}/export/social`)
        ]);
        setYoutubeData(ytRes.data);
        setSocialData(socialRes.data);
      } catch (e) {
        console.error("Error fetching export data:", e);
      }
      setLoading(false);
    };
    fetchExportData();
  }, [episode.id]);

  const handleDownloadScript = () => {
    window.open(`${API}/episodes/${episode.id}/export/script`, '_blank');
  };

  const handleDownloadJSON = () => {
    window.open(`${API}/episodes/${episode.id}/export/json`, '_blank');
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  return (
    <div className="modal-overlay">
      <div className="export-modal">
        <div className="modal-header">
          <h2>Export & Download</h2>
          <button onClick={onClose}><X className="w-6 h-6" /></button>
        </div>

        <div className="export-sections">
          {/* Download Section */}
          <div className="export-section">
            <h3><Download className="w-5 h-5" /> Download for Offline</h3>
            <div className="export-buttons">
              <button onClick={handleDownloadScript} className="export-btn" data-testid="download-script">
                <FileText className="w-5 h-5" />
                <span>Download Script (.txt)</span>
              </button>
              <button onClick={handleDownloadJSON} className="export-btn" data-testid="download-json">
                <FileJson className="w-5 h-5" />
                <span>Download Data (.json)</span>
              </button>
            </div>
          </div>

          {/* YouTube Section */}
          <div className="export-section">
            <h3><Youtube className="w-5 h-5" /> YouTube Ready</h3>
            {loading ? (
              <div className="loading-spinner small" />
            ) : youtubeData && (
              <div className="export-content">
                <p className="export-label">Video Title:</p>
                <div className="export-copyable">
                  <span>{youtubeData.title}</span>
                  <button onClick={() => copyToClipboard(youtubeData.title, 'Title')}>Copy</button>
                </div>
                <p className="export-label">Description:</p>
                <div className="export-textarea">
                  <pre>{youtubeData.youtube_description}</pre>
                  <button onClick={() => copyToClipboard(youtubeData.youtube_description, 'Description')}>Copy</button>
                </div>
              </div>
            )}
          </div>

          {/* Social Media Section */}
          <div className="export-section">
            <h3><Share2 className="w-5 h-5" /> Social Media</h3>
            {loading ? (
              <div className="loading-spinner small" />
            ) : socialData && (
              <div className="social-exports">
                <div className="social-item">
                  <div className="social-header">
                    <Twitter className="w-4 h-4" /> Twitter/X
                  </div>
                  <p>{socialData.twitter}</p>
                  <button onClick={() => copyToClipboard(socialData.twitter, 'Twitter post')}>Copy</button>
                </div>
                <div className="social-item">
                  <div className="social-header">
                    <Instagram className="w-4 h-4" /> Instagram
                  </div>
                  <p>{socialData.instagram.substring(0, 200)}...</p>
                  <button onClick={() => copyToClipboard(socialData.instagram, 'Instagram caption')}>Copy</button>
                </div>
                <div className="social-item">
                  <div className="social-header">
                    <Film className="w-4 h-4" /> TikTok
                  </div>
                  <p>{socialData.tiktok}</p>
                  <button onClick={() => copyToClipboard(socialData.tiktok, 'TikTok caption')}>Copy</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== CHARACTER CARD ====================

const CharacterCard = ({ character, detailed = false }) => {
  const isMainCast = character.name === "CelestialG" || character.name === "Lil Pants";
  const isPrimary = character.name === "CelestialG";
  
  const getCharacterEmoji = (name) => {
    if (name === "CelestialG") return '✨';
    if (name === "Lil Pants") return '🎮';
    if (name === "Little Star") return '⭐';
    if (name === "Ancestral Elder") return '🌙';
    if (name === "DJ Nebula") return '🎵';
    return '🌟';
  };
  
  return (
    <div 
      className={`character-card ${isPrimary ? 'celestialg' : character.name === 'Lil Pants' ? 'lilpants' : ''}`}
      data-testid={`character-card-${character.name.toLowerCase().replace(' ', '-')}`}
    >
      {isMainCast ? (
        <div className="character-portrait-container">
          <img 
            src={CHARACTER_ART} 
            alt={character.name}
            className={`character-portrait ${isPrimary ? 'celestialg-portrait' : 'lilpants-portrait'}`}
          />
          <div className="character-glow" style={{ background: `radial-gradient(circle, ${character.color_primary}40 0%, transparent 70%)` }} />
        </div>
      ) : (
        <div className="character-avatar" style={{ background: `linear-gradient(135deg, ${character.color_primary}, ${character.color_secondary})` }}>
          <span className="text-4xl">{getCharacterEmoji(character.name)}</span>
        </div>
      )}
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
    if (char.includes('LITTLE STAR')) return '#FFD700';
    if (char.includes('ELDER') || char.includes('ANCESTRAL')) return '#C0C0C0';
    if (char.includes('DJ NEBULA')) return '#8B5CF6';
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
  const [episodes, setEpisodes] = useState([]);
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
      setEpisodes(epsRes.data);
    } catch (e) {
      console.error("Error fetching data:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    seedAndFetch();
  }, [seedAndFetch]);

  // Filter main characters for preview
  const mainCharacters = characters.filter(c => c.name === "CelestialG" || c.name === "Lil Pants");
  const featuredEpisode = episodes.find(ep => ep.episode_number === 1);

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
              <Play className="w-5 h-5" /> Watch Episodes
            </Link>
            <Link to="/characters" className="btn-secondary" data-testid="meet-characters-btn">
              <Users className="w-5 h-5" /> Meet the Characters
            </Link>
          </div>
        </div>
      </section>

      {/* Episodes Preview */}
      <section className="section" data-testid="episodes-preview">
        <div className="section-header">
          <Film className="w-6 h-6 text-gold" />
          <h2>Latest Episodes</h2>
        </div>
        <div className="episodes-preview-grid">
          {episodes.slice(0, 2).map(ep => (
            <Link key={ep.id} to={`/episodes/${ep.id}`} className="episode-preview-card">
              <div className="episode-thumbnail" style={{ backgroundImage: `url(${COSMIC_IMAGES[ep.episode_number === 1 ? 'stars' : 'home']})` }}>
                <span className="episode-badge">S{ep.season} E{ep.episode_number}</span>
                <div className="episode-play-overlay">
                  <Play className="w-12 h-12" />
                </div>
              </div>
              <div className="episode-info">
                <h3>{ep.title}</h3>
                <p>{ep.description?.slice(0, 80)}...</p>
                <div className="episode-meta">
                  <span>{ep.length}</span>
                  <span>{ep.scenes?.length || 0} scenes</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center mt-6">
          <Link to="/episodes" className="btn-secondary">
            View All Episodes <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Characters Preview */}
      <section className="section" data-testid="characters-preview">
        <div className="section-header">
          <Users className="w-6 h-6 text-gold" />
          <h2>Meet the Stars</h2>
        </div>
        <div className="characters-grid">
          {mainCharacters.map(char => (
            <CharacterCard key={char.id} character={char} />
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/characters" className="btn-secondary">
            View All {characters.length} Characters <ChevronRight className="w-4 h-4" />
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
  const [series, setSeries] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await axios.post(`${API}/seed`);
        await axios.post(`${API}/seed-books`);
        
        const [episodesRes, seriesRes] = await Promise.all([
          axios.get(`${API}/episodes`),
          axios.get(`${API}/series`)
        ]);
        
        setEpisodes(episodesRes.data);
        setSeries(seriesRes.data);
      } catch (e) {
        console.error("Error fetching data:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter episodes based on selected series
  const filteredEpisodes = selectedSeries 
    ? episodes.filter(ep => ep.series_id === selectedSeries)
    : episodes.filter(ep => !ep.series_id); // Show animated series (no series_id) by default

  const currentSeriesInfo = series.find(s => s.id === selectedSeries);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }

  return (
    <div className="page-container pt-24">
      <StarField />
      <div className="max-w-6xl mx-auto px-4">
        <div className="page-header">
          <h1 className="page-title">
            {currentSeriesInfo ? currentSeriesInfo.title : "CelestialG & Lil Pants"}
          </h1>
          <p className="page-subtitle">
            {currentSeriesInfo ? currentSeriesInfo.description?.slice(0, 100) + "..." : "Explore the cosmic animated adventures"}
          </p>
        </div>

        {/* Series Selector */}
        <div className="series-selector mb-8">
          <div className="series-tabs">
            <button 
              className={`series-tab ${!selectedSeries ? 'active' : ''}`}
              onClick={() => setSelectedSeries(null)}
              style={{ borderColor: !selectedSeries ? '#D4A574' : 'transparent' }}
            >
              <Film className="w-4 h-4" />
              Animated Series
            </button>
            {series.map(s => (
              <button 
                key={s.id}
                className={`series-tab ${selectedSeries === s.id ? 'active' : ''}`}
                onClick={() => setSelectedSeries(s.id)}
                style={{ borderColor: selectedSeries === s.id ? s.color_primary : 'transparent' }}
              >
                <Star className="w-4 h-4" style={{ color: s.color_primary }} />
                {s.title.length > 25 ? s.title.slice(0, 22) + "..." : s.title}
              </button>
            ))}
          </div>
        </div>

        {!selectedSeries && (
          <div className="flex justify-end mb-4">
            <Link to="/episodes/new" className="btn-primary" data-testid="create-episode-btn">
              <Plus className="w-4 h-4" /> Create New Episode
            </Link>
          </div>
        )}

        <div className="episodes-grid">
          {filteredEpisodes.map(ep => (
            <Link key={ep.id} to={`/episodes/${ep.id}`} className="episode-card" data-testid={`episode-card-${ep.episode_number}`}>
              <div className="episode-thumbnail" style={{ 
                backgroundImage: `url(${COSMIC_IMAGES[Object.keys(COSMIC_IMAGES)[ep.episode_number % 6]]})`,
                borderTop: currentSeriesInfo ? `3px solid ${currentSeriesInfo.color_primary}` : 'none'
              }}>
                <span className="episode-badge" style={{ background: currentSeriesInfo?.color_primary || '#D4A574' }}>
                  {currentSeriesInfo ? `Ch.${ep.episode_number}` : `S${ep.season} E${ep.episode_number}`}
                </span>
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

        {filteredEpisodes.length === 0 && (
          <div className="empty-state">
            <Film className="w-16 h-16 text-gray-600 mx-auto" />
            <h3>No Episodes Yet</h3>
            <p>{selectedSeries ? "This book series is being prepared..." : "Create your first episode to get started!"}</p>
            {!selectedSeries && (
              <Link to="/episodes/new" className="btn-primary mt-4">
                <Plus className="w-4 h-4" /> Create Episode
              </Link>
            )}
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
  const [showPlayer, setShowPlayer] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [episodeImages, setEpisodeImages] = useState([]);
  const [generatingImages, setGeneratingImages] = useState(false);
  const [generatingScene, setGeneratingScene] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    const fetchEpisode = async () => {
      try {
        const res = await axios.get(`${API}/episodes/${id}`);
        setEpisode(res.data);
        // Also fetch images
        const imagesRes = await axios.get(`${API}/episodes/${id}/images`);
        setEpisodeImages(imagesRes.data);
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

  const generateSceneImages = async (sceneId, sceneNumber) => {
    setGeneratingImages(true);
    setGeneratingScene(sceneNumber);
    try {
      await axios.post(`${API}/episodes/${id}/scenes/${sceneId}/generate-images`);
      // Refresh images
      const imagesRes = await axios.get(`${API}/episodes/${id}/images`);
      setEpisodeImages(imagesRes.data);
    } catch (e) {
      console.error("Error generating images:", e);
      alert("Error generating images. Please try again.");
    }
    setGeneratingImages(false);
    setGeneratingScene(null);
  };

  const generateAllImages = async () => {
    if (!episode?.scenes) return;
    setGeneratingImages(true);
    
    for (const scene of episode.scenes) {
      setGeneratingScene(scene.scene_number);
      try {
        await axios.post(`${API}/episodes/${id}/scenes/${scene.id}/generate-images`);
      } catch (e) {
        console.error(`Error generating images for scene ${scene.scene_number}:`, e);
      }
    }
    
    // Refresh all images
    const imagesRes = await axios.get(`${API}/episodes/${id}/images`);
    setEpisodeImages(imagesRes.data);
    setGeneratingImages(false);
    setGeneratingScene(null);
  };

  const getSceneImages = (sceneId) => {
    return episodeImages.filter(img => img.scene_id === sceneId);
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
            
            <div className="flex flex-wrap gap-3 mt-6">
              <button 
                onClick={() => setShowPlayer(true)} 
                className="btn-primary"
                data-testid="play-episode-btn"
              >
                <Play className="w-5 h-5" /> Watch Episode
              </button>
              <button 
                onClick={() => setShowExport(true)} 
                className="btn-secondary"
                data-testid="export-btn"
              >
                <Download className="w-4 h-4" /> Download / Export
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

      {/* Image Gallery Section */}
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <div className="image-gallery-section">
          <div className="gallery-header">
            <h3>
              <Image className="w-6 h-6 text-purple-400" />
              Episode Artwork ({episodeImages.length} images)
            </h3>
            <div className="gallery-actions">
              {generatingImages ? (
                <div className="generating-status">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Scene {generatingScene}...
                </div>
              ) : (
                <button 
                  onClick={generateAllImages} 
                  className="generate-btn"
                  disabled={generatingImages}
                  data-testid="generate-all-btn"
                >
                  <Sparkles className="w-4 h-4" /> Generate All Visuals
                </button>
              )}
            </div>
          </div>

          {episodeImages.length > 0 ? (
            <div className="gallery-grid">
              {episodeImages.map((img, i) => (
                <div 
                  key={img.id} 
                  className="gallery-item"
                  onClick={() => setLightboxImage(img)}
                >
                  <img 
                    src={`data:image/png;base64,${img.image_base64}`} 
                    alt={`Scene artwork ${i + 1}`}
                  />
                  <div className="gallery-item-overlay">
                    <span>{img.image_type}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="gallery-empty">
              <Grid3X3 className="w-16 h-16" />
              <h4 className="text-white mt-4">No artwork generated yet</h4>
              <p className="mt-2">Click "Generate All Visuals" to create AI artwork for each scene</p>
            </div>
          )}

          {/* Per-scene generation */}
          {episode.scenes && episodeImages.length > 0 && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <h4 className="text-sm text-gray-400 mb-3">Generate for specific scenes:</h4>
              <div className="flex flex-wrap gap-2">
                {episode.scenes.map(scene => {
                  const sceneImgCount = getSceneImages(scene.id).length;
                  return (
                    <button
                      key={scene.id}
                      onClick={() => generateSceneImages(scene.id, scene.scene_number)}
                      disabled={generatingImages}
                      className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded hover:border-purple-500 transition disabled:opacity-50"
                    >
                      Scene {scene.scene_number} ({sceneImgCount})
                      {generatingScene === scene.scene_number && (
                        <Loader2 className="w-3 h-3 ml-1 inline animate-spin" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-content" onClick={e => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setLightboxImage(null)}>
              <X className="w-6 h-6" />
            </button>
            <img 
              src={`data:image/png;base64,${lightboxImage.image_base64}`} 
              alt="Artwork"
            />
            <div className="lightbox-info">
              <span className="text-purple-400">{lightboxImage.image_type}</span>
            </div>
          </div>
        </div>
      )}

      {/* Player Modal */}
      {showPlayer && (
        <EpisodePlayer episode={episode} onClose={() => setShowPlayer(false)} />
      )}

      {/* Export Modal */}
      {showExport && (
        <ExportModal episode={episode} onClose={() => setShowExport(false)} />
      )}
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

  // Separate main cast from supporting
  const mainCast = characters.filter(c => c.name === "CelestialG" || c.name === "Lil Pants");
  const supportingCast = characters.filter(c => c.name !== "CelestialG" && c.name !== "Lil Pants");

  return (
    <div className="page-container pt-24">
      <StarField />
      <div className="max-w-6xl mx-auto px-4">
        <div className="page-header">
          <h1 className="page-title">Characters</h1>
          <p className="page-subtitle">Meet the stars of our cosmic story</p>
        </div>

        {/* Main Cast */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-gold mb-6 flex items-center gap-2">
            <Star className="w-5 h-5" /> Main Cast
          </h2>
          <div className="characters-detail-grid">
            {mainCast.map(char => (
              <CharacterCard key={char.id} character={char} detailed />
            ))}
          </div>
        </div>

        {/* Supporting Cast */}
        {supportingCast.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-purple-400 mb-6 flex items-center gap-2">
              <Users className="w-5 h-5" /> Supporting Cast
            </h2>
            <div className="characters-detail-grid three-col">
              {supportingCast.map(char => (
                <CharacterCard key={char.id} character={char} detailed />
              ))}
            </div>
          </div>
        )}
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
                    backgroundImage: `url(${COSMIC_IMAGES[Object.keys(COSMIC_IMAGES)[index % 6]]})` 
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
