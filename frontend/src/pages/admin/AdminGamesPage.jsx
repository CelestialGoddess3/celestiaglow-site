import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminGamesPage = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingGame, setEditingGame] = useState(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ slug: '', name: '', description: '' });

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    try {
      const res = await axios.get(`${API}/games`);
      setGames(res.data);
    } catch (error) {
      console.error('Error loading games:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGame) {
        await axios.put(`${API}/admin/games/${editingGame.id}`, formData);
        toast.success('Game updated');
      } else {
        await axios.post(`${API}/admin/games`, formData);
        toast.success('Game created');
      }
      loadGames();
      setOpen(false);
      setFormData({ slug: '', name: '', description: '' });
      setEditingGame(null);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const deleteGame = async (id) => {
    if (!window.confirm('Delete this game?')) return;
    try {
      await axios.delete(`${API}/admin/games/${id}`);
      toast.success('Game deleted');
      loadGames();
    } catch (error) {
      toast.error('Failed to delete game');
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
              Glow Admin - Games
            </span>
          </h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setFormData({ slug: '', name: '', description: '' }); setEditingGame(null); }} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow">
                <Plus className="w-4 h-4 mr-2" />
                Add Game
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#1A1429] border-purple-400/30">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-purple-400">
                  {editingGame ? 'Edit Game' : 'New Game'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-purple-300">Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                </div>
                <div>
                  <Label className="text-purple-300">Slug</Label>
                  <Input value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                </div>
                <div>
                  <Label className="text-purple-300">Description</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required className="bg-white/5 border-white/10 text-white" rows={4} />
                </div>
                <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90">
                  {editingGame ? 'Update' : 'Create'} Game
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {games.map(game => (
            <div key={game.id} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold mb-2">{game.name}</h3>
                  <p className="text-purple-200 text-sm">{game.description}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => { setEditingGame(game); setFormData(game); setOpen(true); }} size="sm" variant="ghost" className="text-purple-400 hover:text-purple-300">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => deleteGame(game.id)} size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminGamesPage;
