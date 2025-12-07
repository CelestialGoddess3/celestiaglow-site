import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Sunrise, Moon, Calendar } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RoutinesPage = () => {
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoutines();
  }, []);

  const loadRoutines = async () => {
    try {
      const res = await axios.get(`${API}/routines`);
      setRoutines(res.data);
    } catch (error) {
      console.error('Error loading routines:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (time_of_day) => {
    const timeStr = time_of_day ? time_of_day.toLowerCase() : '';
    if (timeStr.includes('morning')) return <Sunrise className="w-8 h-8" />;
    if (timeStr.includes('night') || timeStr.includes('evening')) return <Moon className="w-8 h-8" />;
    if (timeStr.includes('weekly') || timeStr.includes('monthly')) return <Calendar className="w-8 h-8" />;
    return <Sunrise className="w-8 h-8" />;
  };

  const getGradient = (time_of_day) => {
    const timeStr = time_of_day ? time_of_day.toLowerCase() : '';
    if (timeStr.includes('morning')) return 'from-yellow-400 to-orange-400';
    if (timeStr.includes('night') || timeStr.includes('evening')) return 'from-purple-400 to-indigo-600';
    if (timeStr.includes('weekly')) return 'from-pink-400 to-purple-400';
    if (timeStr.includes('monthly')) return 'from-indigo-400 to-purple-500';
    return 'from-purple-400 to-pink-400';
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
          <h1 className="text-4xl md:text-6xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="routines-page-title">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
              Daily Glow Routines
            </span>
          </h1>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">
            Discover rituals designed to nurture your skin and soul
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-testid="routines-grid">
          {routines.map(routine => (
            <Link key={routine.id} to={`/routine/${routine.slug}`}>
              <div className="group glass-card rounded-2xl p-8 hover:border-purple-400/50 transition-all duration-500" data-testid={`routine-card-${routine.slug}`}>
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${getGradient(routine.time_of_day)} mb-6 group-hover:scale-110 transition-transform`}>
                  {getIcon(routine.time_of_day)}
                </div>
                <h3 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
                  {routine.title}
                </h3>
                <p className="text-purple-200 mb-4 line-clamp-3">
                  {routine.description || routine.body || ''}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-purple-400 capitalize text-sm font-medium">
                    {routine.category || routine.type || 'Routine'}
                  </span>
                  {routine.duration && (
                    <span className="text-purple-300 text-xs">
                      {routine.duration}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoutinesPage;
