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

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category_id: '',
    short_description: '',
    detailed_description: '',
    for_conditions: [],
    ingredients: '',
    usage_instructions: '',
    size: '',
    price_cents: 0,
    inventory_count: 0,
    image_url: '',
    active: true,
    tags: []
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axios.get(`${API}/admin/products`),
        axios.get(`${API}/categories`)
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await axios.put(`${API}/admin/products/${editingProduct.id}`, formData);
        toast.success('Product updated');
      } else {
        await axios.post(`${API}/admin/products`, formData);
        toast.success('Product created');
      }
      loadData();
      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Archive this product?')) return;
    try {
      await axios.delete(`${API}/admin/products/${id}`);
      toast.success('Product archived');
      loadData();
    } catch (error) {
      toast.error('Failed to archive product');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      category_id: '',
      short_description: '',
      detailed_description: '',
      for_conditions: [],
      ingredients: '',
      usage_instructions: '',
      size: '',
      price_cents: 0,
      inventory_count: 0,
      image_url: '',
      active: true,
      tags: []
    });
    setEditingProduct(null);
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setFormData({ ...product });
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
              Glow Admin - Products
            </span>
          </h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#1A1429] border-purple-400/30">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-purple-400">
                  {editingProduct ? 'Edit Product' : 'New Product'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-purple-300">Name</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                </div>
                <div>
                  <Label className="text-purple-300">Category</Label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    required
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2"
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="text-purple-300">Short Description</Label>
                  <Input
                    value={formData.short_description}
                    onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                    required
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-purple-300">Detailed Description</Label>
                  <Textarea
                    value={formData.detailed_description}
                    onChange={(e) => setFormData({ ...formData, detailed_description: e.target.value })}
                    required
                    className="bg-white/5 border-white/10 text-white"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-purple-300">Ingredients</Label>
                    <Textarea
                      value={formData.ingredients}
                      onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                      required
                      className="bg-white/5 border-white/10 text-white"
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label className="text-purple-300">Usage Instructions</Label>
                    <Textarea
                      value={formData.usage_instructions}
                      onChange={(e) => setFormData({ ...formData, usage_instructions: e.target.value })}
                      required
                      className="bg-white/5 border-white/10 text-white"
                      rows={2}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label className="text-purple-300">Size</Label>
                    <Input
                      value={formData.size}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      required
                      className="bg-white/5 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-purple-300">Price (cents)</Label>
                    <Input
                      type="number"
                      value={formData.price_cents}
                      onChange={(e) => setFormData({ ...formData, price_cents: parseInt(e.target.value) })}
                      required
                      className="bg-white/5 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-purple-300">Inventory</Label>
                    <Input
                      type="number"
                      value={formData.inventory_count}
                      onChange={(e) => setFormData({ ...formData, inventory_count: parseInt(e.target.value) })}
                      required
                      className="bg-white/5 border-white/10 text-white"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-purple-300">Image URL</Label>
                  <Input
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    required
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label className="text-purple-300">Active</Label>
                </div>
                <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90">
                  {editingProduct ? 'Update' : 'Create'} Product
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-purple-300">Name</th>
                  <th className="text-left py-3 text-purple-300">Price</th>
                  <th className="text-left py-3 text-purple-300">Inventory</th>
                  <th className="text-left py-3 text-purple-300">Status</th>
                  <th className="text-right py-3 text-purple-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id} className="border-b border-white/5">
                    <td className="py-3">{product.name}</td>
                    <td className="py-3">${(product.price_cents / 100).toFixed(2)}</td>
                    <td className="py-3">{product.inventory_count}</td>
                    <td className="py-3">
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        product.active ? 'bg-green-400/20 text-green-400' : 'bg-red-400/20 text-red-400'
                      }`}>
                        {product.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <Button
                        onClick={() => openEditDialog(product)}
                        size="sm"
                        variant="ghost"
                        className="text-purple-400 hover:text-purple-300"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => deleteProduct(product.id)}
                        size="sm"
                        variant="ghost"
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProductsPage;
