import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Sunrise, Moon, Calendar, Clock, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { trackRoutineView } from '../utils/analytics';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RoutineDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [routine, setRoutine] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoutine();
  }, [slug]);

  const loadRoutine = async () => {
    try {
      const res = await axios.get(`${API}/routines/${slug}`);
      setRoutine(res.data);
      // Track routine view
      if (user) {
        trackRoutineView(res.data);
      }
    } catch (error) {
      console.error('Error loading routine:', error);
      toast.error('Routine not found');
      navigate('/routines');
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (time_of_day) => {
    const timeStr = time_of_day ? time_of_day.toLowerCase() : '';
    if (timeStr.includes('morning')) return <Sunrise className="w-12 h-12" />;
    if (timeStr.includes('night') || timeStr.includes('evening')) return <Moon className="w-12 h-12" />;
    if (timeStr.includes('weekly') || timeStr.includes('monthly')) return <Calendar className="w-12 h-12" />;
    return <Sunrise className="w-12 h-12" />;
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

  if (!routine) return null;

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <button
          onClick={() => navigate('/routines')}
          className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-8 transition-colors"
          data-testid="back-to-routines-btn"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Routines
        </button>

        <div className="glass-card rounded-3xl p-8 md:p-12 space-y-8">
          <div className="text-center space-y-6">
            <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r ${getGradient(routine.time_of_day)}`}>
              {getIcon(routine.time_of_day)}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="routine-title">
              {routine.title}
            </h1>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <span className="inline-block px-4 py-2 rounded-full bg-purple-400/20 text-purple-300 capitalize">
                {routine.category || routine.type || 'Routine'}
              </span>
              {routine.duration && (
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-400/20 text-pink-300">
                  <Clock className="w-4 h-4" />
                  {routine.duration}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-xl text-purple-100 leading-relaxed text-center" data-testid="routine-description">
              {routine.description || routine.body}
            </p>

            {routine.steps && routine.steps.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-purple-200 flex items-center gap-2">
                  <Sparkles className="w-6 h-6" />
                  Steps
                </h2>
                <ol className="space-y-3 list-none">
                  {routine.steps.map((step, index) => (
                    <li key={index} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-black font-semibold text-sm">
                        {index + 1}
                      </span>
                      <p className="text-purple-100 leading-relaxed pt-1">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {routine.products && routine.products.length > 0 && (
              <div className="space-y-4 pt-6">
                <h3 className="text-xl font-semibold text-purple-200">Recommended Products</h3>
                <div className="flex flex-wrap gap-2">
                  {routine.products.map((product, index) => (
                    <span key={index} className="px-4 py-2 rounded-full bg-purple-400/10 border border-purple-400/30 text-purple-200 text-sm">
                      {product}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-8 text-center">
            <Button
              onClick={() => navigate('/shop')}
              className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-6 btn-glow"
              data-testid="shop-products-btn"
            >
              Shop Products for This Routine
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutineDetailPage;
