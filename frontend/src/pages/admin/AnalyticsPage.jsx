import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, Users, Gamepad2, DollarSign, TrendingUp } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AnalyticsPage = () => {
  const [overview, setOverview] = useState(null);
  const [gameAnalytics, setGameAnalytics] = useState([]);
  const [userActivities, setUserActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [overviewRes, gamesRes, activitiesRes] = await Promise.all([
        axios.get(`${API}/admin/analytics/overview`),
        axios.get(`${API}/admin/analytics/games`),
        axios.get(`${API}/admin/analytics/user-activity`)
      ]);
      
      setOverview(overviewRes.data);
      setGameAnalytics(gamesRes.data);
      setUserActivities(activitiesRes.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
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
        <h1 className="text-4xl md:text-6xl font-bold text-center mb-12" style={{ fontFamily: 'Playfair Display, serif' }}>
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
            Glow Analytics
          </span>
        </h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-black'
                : 'glass-card text-purple-300 hover:border-purple-400/50'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('games')}
            className={`px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'games'
                ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-black'
                : 'glass-card text-purple-300 hover:border-purple-400/50'
            }`}
          >
            Games
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'activity'
                ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-black'
                : 'glass-card text-purple-300 hover:border-purple-400/50'
            }`}
          >
            User Activity
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-400/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300">Total Users</p>
                    <p className="text-3xl font-bold text-purple-400">{overview.total_users}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-400/20 flex items-center justify-center">
                    <Gamepad2 className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300">Games Played (30d)</p>
                    <p className="text-3xl font-bold text-purple-400">{overview.games_played_30d}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300">Total Revenue</p>
                    <p className="text-3xl font-bold text-purple-400">${overview.total_revenue.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-400/20 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300">Active Subscribers</p>
                    <p className="text-3xl font-bold text-purple-400">{overview.active_subscriptions}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Most Played Games */}
            <div className="glass-card rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-purple-400 mb-6">Most Played Games</h2>
              <div className="space-y-4">
                {overview.most_played_games.map((game, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                    <span className="text-purple-200">{game.game_name}</span>
                    <span className="text-purple-400 font-semibold">{game.play_count} plays</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Games Tab */}
        {activeTab === 'games' && (
          <div className="glass-card rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-purple-400 mb-6">Game Statistics</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-purple-400/30">
                    <th className="text-left py-4 px-4 text-purple-300">Game</th>
                    <th className="text-right py-4 px-4 text-purple-300">Total Plays</th>
                    <th className="text-right py-4 px-4 text-purple-300">Avg Score</th>
                    <th className="text-right py-4 px-4 text-purple-300">Points Awarded</th>
                  </tr>
                </thead>
                <tbody>
                  {gameAnalytics.map((game, index) => (
                    <tr key={index} className="border-b border-purple-400/10 hover:bg-white/5">
                      <td className="py-4 px-4 text-purple-200">{game.game_name}</td>
                      <td className="py-4 px-4 text-right text-purple-400">{game.total_plays}</td>
                      <td className="py-4 px-4 text-right text-purple-400">{game.avg_score.toFixed(1)}</td>
                      <td className="py-4 px-4 text-right text-purple-400">{game.total_points_awarded}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* User Activity Tab */}
        {activeTab === 'activity' && (
          <div className="glass-card rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-purple-400 mb-6">Recent User Activity</h2>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {userActivities.map((activity, index) => (
                <div key={index} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 rounded-full bg-purple-400/20 text-purple-300 text-xs font-medium">
                          {activity.activity_type}
                        </span>
                        <span className="text-sm text-purple-400">{formatDate(activity.timestamp)}</span>
                      </div>
                      <div className="text-sm text-purple-200">
                        {activity.activity_type === 'game_play' && (
                          <span>
                            Played <strong>{activity.activity_data.game_name}</strong> - 
                            Score: {activity.activity_data.score} - 
                            Points: {activity.activity_data.points_earned}
                          </span>
                        )}
                        {activity.activity_type === 'product_view' && (
                          <span>Viewed <strong>{activity.activity_data.product_name}</strong></span>
                        )}
                        {activity.activity_type === 'routine_view' && (
                          <span>Viewed routine: <strong>{activity.activity_data.routine_title}</strong></span>
                        )}
                        {activity.activity_type === 'page_view' && (
                          <span>Visited: <strong>{activity.activity_data.page}</strong></span>
                        )}
                        {activity.session_duration && (
                          <span className="ml-2 text-purple-400">
                            ({activity.session_duration}s)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;
