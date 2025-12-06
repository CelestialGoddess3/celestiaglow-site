import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Gamepad2, Trophy, ArrowRight } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const GamesPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loyaltyAccount, setLoyaltyAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const gamesRes = await axios.get(`${API}/games`);
      setGames(gamesRes.data);
      
      if (user) {
        const loyaltyRes = await axios.get(`${API}/loyalty`);
        setLoyaltyAccount(loyaltyRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayGame = (slug) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    navigate(`/game/${slug}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen cosmic-gradient flex items-center justify-center bottom-nav-spacing">
        <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="games-page-title">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
              Mini Games
            </span>
          </h1>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">
            Play games and earn loyalty points to unlock rewards
          </p>
        </div>

        {/* Loyalty Points Card */}
        {user && loyaltyAccount && (
          <div className="glass-card rounded-2xl p-6 mb-12 max-w-md mx-auto" data-testid="loyalty-points-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-purple-300">Your Points</p>
                  <p className="text-2xl font-bold text-purple-400" data-testid="user-loyalty-points">{loyaltyAccount.points}</p>
                </div>
              </div>
              <div>
                <span className="px-4 py-2 rounded-full bg-purple-400/20 text-purple-300 capitalize">
                  {loyaltyAccount.tier}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="games-grid">
          {games.map(game => (
            <div key={game.id} className="group glass-card rounded-2xl p-8 hover:border-purple-400/50 transition-all duration-500 cursor-pointer" onClick={() => handlePlayGame(game.slug)} data-testid={`game-card-${game.slug}`}>
              <div className="flex items-start justify-between mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Gamepad2 className="w-8 h-8 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
                {game.name}
              </h3>
              <p className="text-purple-200 mb-6">
                {game.description}
              </p>
              <div className="flex items-center text-purple-400 group-hover:text-pink-400 transition-colors">
                <span className="font-semibold">Play Now</span>
                <ArrowRight className="w-5 h-5 ml-2" />
              </div>
            </div>
          ))}
        </div>

        {!user && (
          <div className="text-center mt-12 glass-card rounded-2xl p-8 max-w-2xl mx-auto">
            <p className="text-purple-200 mb-4">Sign in to play games and earn loyalty points!</p>
            <Link to="/auth">
              <button className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-3 btn-glow" data-testid="signin-to-play-btn">
                Sign In to Play
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default GamesPage;
