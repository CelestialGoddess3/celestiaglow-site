import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminEventsPage = () => {
  const [liveEvents, setLiveEvents] = useState([]);
  const [vrLinks, setVrLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState(null);
  const [editingVr, setEditingVr] = useState(null);
  const [eventOpen, setEventOpen] = useState(false);
  const [vrOpen, setVrOpen] = useState(false);
  const [eventForm, setEventForm] = useState({ platform: '', title: '', schedule: '', url: '' });
  const [vrForm, setVrForm] = useState({ title: '', description: '', url: '' });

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

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await axios.put(`${API}/admin/live-events/${editingEvent.id}`, eventForm);
        toast.success('Event updated');
      } else {
        await axios.post(`${API}/admin/live-events`, eventForm);
        toast.success('Event created');
      }
      loadData();
      setEventOpen(false);
      setEventForm({ platform: '', title: '', schedule: '', url: '' });
      setEditingEvent(null);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleVrSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingVr) {
        await axios.put(`${API}/admin/vr-links/${editingVr.id}`, vrForm);
        toast.success('VR link updated');
      } else {
        await axios.post(`${API}/admin/vr-links`, vrForm);
        toast.success('VR link created');
      }
      loadData();
      setVrOpen(false);
      setVrForm({ title: '', description: '', url: '' });
      setEditingVr(null);
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await axios.delete(`${API}/admin/live-events/${id}`);
      toast.success('Event deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const deleteVr = async (id) => {
    if (!window.confirm('Delete this VR link?')) return;
    try {
      await axios.delete(`${API}/admin/vr-links/${id}`);
      toast.success('VR link deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete VR link');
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
        <h1 className="text-4xl font-bold mb-8" style={{ fontFamily: 'Playfair Display, serif' }}>
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
            Glow Admin - Experiences
          </span>
        </h1>

        <Tabs defaultValue="events" className="w-full">
          <TabsList className="glass mb-8">
            <TabsTrigger value="events">Live Events</TabsTrigger>
            <TabsTrigger value="vr">VR Links</TabsTrigger>
          </TabsList>

          <TabsContent value="events">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Live Events</h2>
              <Dialog open={eventOpen} onOpenChange={setEventOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => { setEventForm({ platform: '', title: '', schedule: '', url: '' }); setEditingEvent(null); }} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Event
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#1A1429] border-purple-400/30">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-purple-400">{editingEvent ? 'Edit Event' : 'New Event'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleEventSubmit} className="space-y-4">
                    <div>
                      <Label className="text-purple-300">Platform</Label>
                      <Input value={eventForm.platform} onChange={(e) => setEventForm({ ...eventForm, platform: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                    </div>
                    <div>
                      <Label className="text-purple-300">Title</Label>
                      <Input value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                    </div>
                    <div>
                      <Label className="text-purple-300">Schedule</Label>
                      <Input value={eventForm.schedule} onChange={(e) => setEventForm({ ...eventForm, schedule: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                    </div>
                    <div>
                      <Label className="text-purple-300">URL</Label>
                      <Input value={eventForm.url} onChange={(e) => setEventForm({ ...eventForm, url: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                    </div>
                    <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90">
                      {editingEvent ? 'Update' : 'Create'} Event
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {liveEvents.map(event => (
                <div key={event.id} className="glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-3 py-1 rounded-full bg-pink-400/20 text-pink-400 text-sm">{event.platform}</span>
                      <h3 className="text-xl font-semibold mt-2">{event.title}</h3>
                      <p className="text-purple-300 text-sm mt-1">{event.schedule}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => { setEditingEvent(event); setEventForm(event); setEventOpen(true); }} size="sm" variant="ghost" className="text-purple-400 hover:text-purple-300">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button onClick={() => deleteEvent(event.id)} size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="vr">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">VR Links</h2>
              <Dialog open={vrOpen} onOpenChange={setVrOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => { setVrForm({ title: '', description: '', url: '' }); setEditingVr(null); }} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow">
                    <Plus className="w-4 h-4 mr-2" />
                    Add VR Link
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#1A1429] border-purple-400/30">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-purple-400">{editingVr ? 'Edit VR Link' : 'New VR Link'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleVrSubmit} className="space-y-4">
                    <div>
                      <Label className="text-purple-300">Title</Label>
                      <Input value={vrForm.title} onChange={(e) => setVrForm({ ...vrForm, title: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                    </div>
                    <div>
                      <Label className="text-purple-300">Description</Label>
                      <Textarea value={vrForm.description} onChange={(e) => setVrForm({ ...vrForm, description: e.target.value })} required className="bg-white/5 border-white/10 text-white" rows={3} />
                    </div>
                    <div>
                      <Label className="text-purple-300">URL</Label>
                      <Input value={vrForm.url} onChange={(e) => setVrForm({ ...vrForm, url: e.target.value })} required className="bg-white/5 border-white/10 text-white" />
                    </div>
                    <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90">
                      {editingVr ? 'Update' : 'Create'} VR Link
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {vrLinks.map(link => (
                <div key={link.id} className="glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold">{link.title}</h3>
                      <p className="text-purple-200 text-sm mt-2">{link.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => { setEditingVr(link); setVrForm(link); setVrOpen(true); }} size="sm" variant="ghost" className="text-purple-400 hover:text-purple-300">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button onClick={() => deleteVr(link.id)} size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminEventsPage;
