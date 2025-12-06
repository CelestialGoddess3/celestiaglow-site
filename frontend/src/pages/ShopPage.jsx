import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ShopPage = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [catRes, prodRes] = await Promise.all([
        axios.get(`${API}/categories`),
        axios.get(`${API}/products`)
      ]);
      setCategories(catRes.data);
      setProducts(prodRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterByCategory = async (categoryId) => {
    setSelectedCategory(categoryId);
    try {
      const res = await axios.get(`${API}/products`, {
        params: categoryId ? { category_id: categoryId } : {}
      });
      setProducts(res.data);
    } catch (error) {
      console.error('Error filtering products:', error);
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
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="shop-page-title">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
              Shop
            </span>
          </h1>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">
            Explore our handcrafted collection, designed for sensitive skin and everyone's unique glow
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-12">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={() => filterByCategory(null)}
              variant={!selectedCategory ? "default" : "outline"}
              className={`rounded-full ${
                !selectedCategory
                  ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-black btn-glow'
                  : 'border-white/20 bg-transparent text-white hover:bg-white/10'
              }`}
              data-testid="category-all-btn"
            >
              All Products
            </Button>
            {categories.map(cat => (
              <Button
                key={cat.id}
                onClick={() => filterByCategory(cat.id)}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                className={`rounded-full ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-black btn-glow'
                    : 'border-white/20 bg-transparent text-white hover:bg-white/10'
                }`}
                data-testid={`category-${cat.slug}-btn`}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-purple-200 text-lg">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="products-grid">
            {products.map(product => (
              <Link key={product.id} to={`/product/${product.slug}`}>
                <div className="group relative overflow-hidden rounded-2xl glass-card hover:border-purple-400/50 transition-all duration-500" data-testid={`product-card-${product.slug}`}>
                  <div className="aspect-square overflow-hidden bg-white/5">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <h3 className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
                      {product.name}
                    </h3>
                    <p className="text-purple-200 text-sm line-clamp-2">
                      {product.short_description}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <p className="text-2xl font-bold text-purple-400">
                          ${(product.price_cents / 100).toFixed(2)}
                        </p>
                        {product.compare_at_cents && (
                          <p className="text-sm text-gray-400 line-through">
                            ${(product.compare_at_cents / 100).toFixed(2)}
                          </p>
                        )}
                      </div>
                      <Sparkles className="w-6 h-6 text-pink-400" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
