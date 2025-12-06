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

const AdminRoutinesPage = () => {
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    type: 'morning',
    body: ''
  });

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRoutine) {
        await axios.put(`${API}/admin/routines/${editingRoutine.id}`, formData);
        toast.success('Routine updated');
      } else {
        await axios.post(`${API}/admin/routines`, formData);
        toast.success('Routine created');
      }
      loadRoutines();
      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const deleteRoutine = async (id) => {
    if (!window.confirm('Delete this routine?')) return;
    try {
      await axios.delete(`${API}/admin/routines/${id}`);
      toast.success('Routine deleted');
      loadRoutines();
    } catch (error) {
      toast.error('Failed to delete routine');
    }
  };

  const resetForm = () => {
    setFormData({
      slug: '',
      title: '',
      type: 'morning',
      body: ''
    });
    setEditingRoutine(null);
  };

  const openEditDialog = (routine) => {
    setEditingRoutine(routine);
    setFormData({ slug: routine.slug, title: routine.title, type: routine.type, body: routine.body });
    setOpen(true);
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
              Glow Admin - Routines
            </span>
          </h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow">
                <Plus className="w-4 h-4 mr-2" />
                Add Routine
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-[#1A1429] border-purple-400/30">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-purple-400">
                  {editingRoutine ? 'Edit Routine' : 'New Routine'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-purple-300">Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-purple-300">Slug</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    required
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-purple-300">Type</Label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2"
                  >
                    <option value="morning">Morning</option>
                    <option value="night">Night</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
                <div>
                  <Label className="text-purple-300">Body</Label>
                  <Textarea
                    value={formData.body}
                    onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                    required
                    className="bg-white/5 border-white/10 text-white"
                    rows={6}
                  />
                </div>
                <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90">
                  {editingRoutine ? 'Update' : 'Create'} Routine
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {routines.map(routine => (
            <div key={routine.id} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold mb-2">{routine.title}</h3>
                  <span className="px-3 py-1 rounded-full bg-purple-400/20 text-purple-300 text-sm capitalize">
                    {routine.type}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => openEditDialog(routine)}
                    size="sm"
                    variant="ghost"
                    className="text-purple-400 hover:text-purple-300"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => deleteRoutine(routine.id)}
                    size="sm"
                    variant="ghost"
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <p className="text-purple-200 text-sm">{routine.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminRoutinesPage;
