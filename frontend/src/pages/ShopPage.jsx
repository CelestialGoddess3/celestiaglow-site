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
            {products.map((product, index) => {
              // Alternate card styles for visual variety
              const cardStyle = index % 3;
              return (
                <Link key={product.id} to={`/product/${product.slug}`}>
                  <div 
                    className={`group relative overflow-hidden transition-all duration-500 ${
                      cardStyle === 0 ? 'rounded-3xl glass-card hover:border-purple-400/50' :
                      cardStyle === 1 ? 'rounded-2xl bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-white/10 hover:border-pink-400/50' :
                      'rounded-xl glass-card hover:shadow-[0_0_30px_rgba(224,176,255,0.3)] hover:border-cyan-400/50'
                    }`}
                    data-testid={`product-card-${product.slug}`}
                  >
                    <div className="aspect-square overflow-hidden bg-white/5 relative">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {product.compare_at_cents && (
                        <div className="absolute top-4 right-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                          SALE
                        </div>
                      )}
                    </div>
                    <div className={`p-6 space-y-3 ${cardStyle === 1 ? 'bg-gradient-to-t from-black/20' : ''}`}>
                      <h3 className={`font-semibold ${cardStyle === 0 ? 'text-xl' : cardStyle === 1 ? 'text-lg' : 'text-xl'}`} style={{ fontFamily: 'Playfair Display, serif' }}>
                        {product.name}
                      </h3>
                      <p className="text-purple-200 text-sm line-clamp-2">
                        {product.short_description}
                      </p>
                      {product.for_conditions && product.for_conditions.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {product.for_conditions.slice(0, 2).map(condition => (
                            <span key={condition} className="text-xs px-2 py-1 rounded-full bg-purple-400/20 text-purple-300">
                              {condition}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className={`flex items-center justify-between pt-2 ${cardStyle === 2 ? 'flex-col items-start gap-2' : ''}`}>
                        <div>
                          <p className={`font-bold ${cardStyle === 2 ? 'text-3xl bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text' : 'text-2xl text-purple-400'}`}>
                            ${(product.price_cents / 100).toFixed(2)}
                          </p>
                          {product.compare_at_cents && (
                            <p className="text-sm text-gray-400 line-through">
                              ${(product.compare_at_cents / 100).toFixed(2)}
                            </p>
                          )}
                        </div>
                        {cardStyle !== 2 && <Sparkles className="w-6 h-6 text-pink-400 group-hover:animate-pulse" />}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
