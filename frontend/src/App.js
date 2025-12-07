import React, { createContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

// Context
export const AuthContext = createContext();

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Set axios defaults
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Pages
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutSuccessPage from './pages/CheckoutSuccessPage';
import RoutinesPage from './pages/RoutinesPage';
import RoutineDetailPage from './pages/RoutineDetailPage';
import ExperiencesPage from './pages/ExperiencesPage';
import GamesPage from './pages/GamesPage';
import GamePlayPage from './pages/GamePlayPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminRoutinesPage from './pages/admin/AdminRoutinesPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import AdminGamesPage from './pages/admin/AdminGamesPage';
import AdminRewardsPage from './pages/admin/AdminRewardsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';

// Components
import BottomNav from './components/BottomNav';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token
    const token = localStorage.getItem('token');
    if (token) {
      axios.get(`${API}/auth/me`)
        .then(res => {
          setUser(res.data);
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem('token');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      toast.success('Welcome back!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
      return false;
    }
  };

  const signup = async (email, password, name) => {
    try {
      const res = await axios.post(`${API}/auth/signup`, { email, password, name });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      toast.success('Welcome to CelestiaGlow!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Signup failed');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center cosmic-gradient">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-purple-200 font-light">Loading CelestiaGlow...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={user ? <CartPage /> : <Navigate to="/auth" />} />
            <Route path="/checkout-success" element={user ? <CheckoutSuccessPage /> : <Navigate to="/auth" />} />
            <Route path="/routines" element={<RoutinesPage />} />
            <Route path="/routine/:slug" element={<RoutineDetailPage />} />
            <Route path="/experiences" element={<ExperiencesPage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/game/:slug" element={user ? <GamePlayPage /> : <Navigate to="/auth" />} />
            <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/auth" />} />
            <Route path="/auth" element={!user ? <AuthPage /> : <Navigate to="/profile" />} />
            
            {/* Admin Routes */}
            <Route path="/admin/products" element={user?.role === 'admin' ? <AdminProductsPage /> : <Navigate to="/" />} />
            <Route path="/admin/routines" element={user?.role === 'admin' ? <AdminRoutinesPage /> : <Navigate to="/" />} />
            <Route path="/admin/events" element={user?.role === 'admin' ? <AdminEventsPage /> : <Navigate to="/" />} />
            <Route path="/admin/games" element={user?.role === 'admin' ? <AdminGamesPage /> : <Navigate to="/" />} />
            <Route path="/admin/rewards" element={user?.role === 'admin' ? <AdminRewardsPage /> : <Navigate to="/" />} />
            <Route path="/admin/analytics" element={user?.role === 'admin' ? <AnalyticsPage /> : <Navigate to="/" />} />
          </Routes>
          <BottomNav />
        </BrowserRouter>
        <Toaster position="top-center" theme="dark" />
      </div>
    </AuthContext.Provider>
  );
}

export default App;
