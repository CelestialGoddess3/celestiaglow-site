import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, RotateCw, Trophy } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const GamePlayPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);

  useEffect(() => {
    loadGame();
  }, [slug]);

  const loadGame = async () => {
    try {
      const res = await axios.get(`${API}/games/${slug}`);
      setGame(res.data);
      if (res.data.slug === 'glow-match') {
        initializeMemoryGame();
      }
    } catch (error) {
      console.error('Error loading game:', error);
      toast.error('Game not found');
      navigate('/games');
    } finally {
      setLoading(false);
    }
  };

  const initializeMemoryGame = () => {
    const symbols = ['✨', '🌙', '⭐', '💜', '🌸', '🧚', '✨', '🌙', '⭐', '💜', '🌸', '🧚'];
    const shuffled = symbols.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setScore(0);
  };

  const handleCardClick = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (cards[first] === cards[second]) {
        setMatched([...matched, first, second]);
        setScore(score + 10);
        setFlipped([]);
        
        // Check if game is complete
        if (matched.length + 2 === cards.length) {
          setTimeout(() => submitScore(score + 10), 500);
        }
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  const spinWheel = async () => {
    setSpinning(true);
    const randomScore = Math.floor(Math.random() * 100) + 10;
    
    setTimeout(() => {
      setScore(randomScore);
      setSpinning(false);
      submitScore(randomScore);
    }, 2000);
  };

  const submitScore = async (finalScore) => {
    try {
      const res = await axios.post(`${API}/games/play`, {
        game_id: game.id,
        score: finalScore
      });
      toast.success(`You earned ${res.data.points_awarded} loyalty points!`);
      setPlaying(false);
    } catch (error) {
      toast.error('Failed to submit score');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cosmic-gradient flex items-center justify-center bottom-nav-spacing">
        <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!game) return null;

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <button
          onClick={() => navigate('/games')}
          className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-8 transition-colors"
          data-testid="back-to-games-btn"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Games
        </button>

        <div className="glass-card rounded-3xl p-8 md:p-12 space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-purple-400 to-pink-400">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="game-title">
              {game.name}
            </h1>
            <p className="text-lg text-purple-200">{game.description}</p>
            {score > 0 && (
              <div className="inline-block px-6 py-3 rounded-full bg-purple-400/20">
                <span className="text-2xl font-bold text-purple-400" data-testid="game-score">Score: {score}</span>
              </div>
            )}
          </div>

          {/* Game Content */}
          {game.slug === 'cosmic-wheel' && (
            <div className="flex flex-col items-center gap-8">
              <div className={`w-64 h-64 rounded-full bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 flex items-center justify-center ${
                spinning ? 'animate-spin' : ''
              }`} data-testid="spin-wheel">
                <div className="w-56 h-56 rounded-full bg-[#0F0B1E] flex items-center justify-center">
                  <span className="text-6xl font-bold text-purple-400">
                    {spinning ? '?' : score > 0 ? score : '?'}
                  </span>
                </div>
              </div>
              <Button
                onClick={spinWheel}
                disabled={spinning || score > 0}
                className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-6 text-lg btn-glow"
                data-testid="spin-btn"
              >
                <RotateCw className={`w-5 h-5 mr-2 ${spinning ? 'animate-spin' : ''}`} />
                {spinning ? 'Spinning...' : score > 0 ? 'Played!' : 'Spin the Wheel'}
              </Button>
            </div>
          )}

          {game.slug === 'glow-match' && (
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4" data-testid="memory-game-grid">
                {cards.map((symbol, index) => (
                  <button
                    key={index}
                    onClick={() => handleCardClick(index)}
                    disabled={matched.includes(index)}
                    className={`aspect-square rounded-2xl text-4xl font-bold transition-all ${
                      flipped.includes(index) || matched.includes(index)
                        ? 'bg-gradient-to-r from-purple-400 to-pink-400'
                        : 'glass-card hover:border-purple-400/50'
                    }`}
                    data-testid={`memory-card-${index}`}
                  >
                    {flipped.includes(index) || matched.includes(index) ? symbol : '?'}
                  </button>
                ))}
              </div>
              {matched.length === cards.length && (
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-400 mb-4" data-testid="game-complete-message">Game Complete!</p>
                  <Button
                    onClick={initializeMemoryGame}
                    className="rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10"
                    data-testid="play-again-btn"
                  >
                    Play Again
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamePlayPage;
