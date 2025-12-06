import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const HomePage = () => {
  useEffect(() => {
    // Initialize data if needed
    axios.post(`${API}/init-data`).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 nebula-glow opacity-50"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-32">
          <div className="text-center space-y-6 animate-fade-in-up">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
                CelestiaGlow
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-purple-200 max-w-3xl mx-auto leading-relaxed" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Handcrafted self-care formulated to comfort eczema-prone, psoriasis-prone, and sensitive skin—gentle enough for everyone
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-8">
              <Link to="/shop">
                <Button data-testid="hero-shop-btn" className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-6 text-lg btn-glow">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Explore Shop
                </Button>
              </Link>
              <Link to="/routines">
                <Button data-testid="hero-routines-btn" variant="outline" className="rounded-full border-2 border-white/20 bg-transparent text-white hover:bg-white/10 px-8 py-6 text-lg">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Daily Glow Routines
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="glass-card rounded-3xl p-8 md:p-12 space-y-6">
          <h2 className="text-3xl md:text-4xl font-semibold text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
            Welcome to Your Cosmic Sanctuary
          </h2>
          <p className="text-lg text-purple-100 leading-relaxed max-w-3xl mx-auto text-center">
            At CelestiaGlow, we believe everyone deserves products that honor their skin's unique needs. 
            Our formulations are crafted with celestial care, blending nature's finest ingredients to soothe, 
            nourish, and celebrate all skin types—from sensitive to resilient, from young to wise.
          </p>
          <p className="text-lg text-purple-100 leading-relaxed max-w-3xl mx-auto text-center">
            Safe for all ages, all identities, all beautiful beings seeking comfort and radiance.
          </p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/shop" className="group">
            <div data-testid="feature-shop-card" className="glass-card rounded-2xl p-8 hover:border-purple-400/50 transition-all duration-500">
              <ShoppingBag className="w-12 h-12 text-purple-400 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Shop</h3>
              <p className="text-purple-200 mb-4">Explore our curated collection of candles, body butters, soaps, and more.</p>
              <span className="text-purple-400 flex items-center gap-2">
                Browse Products <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link to="/routines" className="group">
            <div data-testid="feature-routines-card" className="glass-card rounded-2xl p-8 hover:border-purple-400/50 transition-all duration-500">
              <Sparkles className="w-12 h-12 text-pink-400 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Glow Routines</h3>
              <p className="text-purple-200 mb-4">Discover morning, evening, and weekly rituals for radiant skin.</p>
              <span className="text-pink-400 flex items-center gap-2">
                View Routines <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link to="/experiences" className="group">
            <div data-testid="feature-experiences-card" className="glass-card rounded-2xl p-8 hover:border-purple-400/50 transition-all duration-500">
              <Sparkles className="w-12 h-12 text-cyan-400 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Experiences</h3>
              <p className="text-purple-200 mb-4">Join live events and explore immersive VR wellness spaces.</p>
              <span className="text-cyan-400 flex items-center gap-2">
                Explore <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="glass-card rounded-3xl p-12 space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>
            Begin Your Glow Journey
          </h2>
          <p className="text-lg text-purple-200">
            Handcrafted with love. Formulated for comfort. Made for everyone.
          </p>
          <Link to="/shop">
            <Button data-testid="cta-shop-btn" className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-10 py-6 text-lg btn-glow">
              Start Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
