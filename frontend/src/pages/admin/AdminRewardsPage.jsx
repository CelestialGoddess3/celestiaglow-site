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

const AdminRewardsPage = () => {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingReward, setEditingReward] = useState(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    slug: '',
    name: '',
    description: '',
    points_required: 0,
    discount_type: 'fixed',
    discount_value: 0
  });

  useEffect(() => {
    loadRewards();
  }, []);

  const loadRewards = async () => {
    try {
      const res = await axios.get(`${API}/rewards`);
      setRewards(res.data);
    } catch (error) {
      console.error('Error loading rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReward) {
        await axios.put(`${API}/admin/rewards/${editingReward.id}`, formData);
        toast.success('Reward updated');
      } else {
        await axios.post(`${API}/admin/rewards`, formData);
        toast.success('Reward created');
      }
      loadRewards();
      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const deleteReward = async (id) => {
    if (!window.confirm('Delete this reward?')) return;
    try {
      await axios.delete(`${API}/admin/rewards/${id}`);
      toast.success('Reward deleted');
      loadRewards();
    } catch (error) {
      toast.error('Failed to delete reward');
    }
  };

  const resetForm = () => {
    setFormData({
      slug: '',
      name: '',
      description: '',
      points_required: 0,
      discount_type: 'fixed',
      discount_value: 0
    });
    setEditingReward(null);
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
              Glow Admin - Rewards
            </span>
          </h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow">
                <Plus className="w-4 h-4 mr-2" />
                Add Reward
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#1A1429] border-purple-400/30">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-purple-400">
                  {editingReward ? 'Edit Reward' : 'New Reward'}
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
                  <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required className="bg-white/5 border-white/10 text-white" rows={3} />
                </div>
                <div>
                  <Label className="text-purple-300">Points Required</Label>
                  <Input type="number" value={formData.points_required} onChange={(e) => setFormData({ ...formData, points_required: parseInt(e.target.value) })} required className="bg-white/5 border-white/10 text-white" />
                </div>
                <div>
                  <Label className="text-purple-300">Discount Type</Label>
                  <select value={formData.discount_type} onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })} className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2">
                    <option value="fixed">Fixed Amount</option>
                    <option value="percentage">Percentage</option>
                  </select>
                </div>
                <div>
                  <Label className="text-purple-300">Discount Value {formData.discount_type === 'fixed' ? '(cents)' : '(%)'}</Label>
                  <Input type="number" value={formData.discount_value} onChange={(e) => setFormData({ ...formData, discount_value: parseInt(e.target.value) })} required className="bg-white/5 border-white/10 text-white" />
                </div>
                <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90">
                  {editingReward ? 'Update' : 'Create'} Reward
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rewards.map(reward => (
            <div key={reward.id} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{reward.name}</h3>
                  <p className="text-purple-200 text-sm mb-3">{reward.description}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-yellow-400 font-semibold">{reward.points_required} pts</span>
                    <span className="px-3 py-1 rounded-full bg-green-400/20 text-green-400 text-sm">
                      {reward.discount_type === 'fixed' ? `$${(reward.discount_value / 100).toFixed(2)}` : `${reward.discount_value}%`} off
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => { setEditingReward(reward); setFormData(reward); setOpen(true); }} size="sm" variant="ghost" className="text-purple-400 hover:text-purple-300">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => deleteReward(reward.id)} size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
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

export default AdminRewardsPage;
