import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Tv, Calendar, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ExperiencesPage = () => {
  const [liveEvents, setLiveEvents] = useState([]);
  const [vrLinks, setVrLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [eventsRes, vrRes] = await Promise.all([
        axios.get(`${API}/live-events`),
        axios.get(`${API}/vr-links`)
      ]);
      setLiveEvents(eventsRes.data);
      setVrLinks(vrRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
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
          <h1 className="text-4xl md:text-6xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="experiences-page-title">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
              Experiences
            </span>
          </h1>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">
            Connect through live events and immersive virtual experiences
          </p>
        </div>

        {/* Live Events Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-semibold mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            <Tv className="inline w-8 h-8 mr-3 text-pink-400" />
            Live Events
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="live-events-grid">
            {liveEvents.map(event => (
              <div key={event.id} className="glass-card rounded-2xl p-6 space-y-4" data-testid={`event-card-${event.id}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-pink-400/20 text-pink-400 text-sm mb-3">
                      {event.platform}
                    </span>
                    <h3 className="text-2xl font-semibold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-2 text-purple-300">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{event.schedule}</span>
                    </div>
                  </div>
                </div>
                <a href={event.url} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full rounded-full border-2 border-purple-400/50 bg-transparent text-white hover:bg-purple-400/10" data-testid={`event-link-${event.id}`}>
                    Join Event
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* VR Links Section */}
        <div>
          <h2 className="text-3xl font-semibold mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            <span className="inline-block w-8 h-8 mr-3 text-cyan-400">🥽</span>
            Virtual Reality Experiences
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="vr-links-grid">
            {vrLinks.map(link => (
              <div key={link.id} className="glass-card rounded-2xl p-6 space-y-4" data-testid={`vr-card-${link.id}`}>
                <h3 className="text-2xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
                  {link.title}
                </h3>
                <p className="text-purple-200">
                  {link.description}
                </p>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 text-black font-semibold hover:opacity-90 transition-all" data-testid={`vr-link-${link.id}`}>
                    Enter VR Experience
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperiencesPage;
