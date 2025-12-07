import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ShoppingCart, ArrowLeft, Sparkles } from 'lucide-react';
import { trackProductView } from '../utils/analytics';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ProductDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [slug]);

  const loadProduct = async () => {
    try {
      const res = await axios.get(`${API}/products/${slug}`);
      setProduct(res.data);
      // Track product view
      if (user) {
        trackProductView(res.data);
      }
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Product not found');
      navigate('/shop');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    if (!user) {
      toast.error('Please sign in to add items to cart');
      navigate('/auth');
      return;
    }

    setAdding(true);
    try {
      await axios.post(`${API}/cart`, null, {
        params: { product_id: product.id, quantity }
      });
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cosmic-gradient flex items-center justify-center bottom-nav-spacing">
        <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Back Button */}
        <button
          onClick={() => navigate('/shop')}
          className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-8 transition-colors"
          data-testid="back-to-shop-btn"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Shop
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="rounded-3xl overflow-hidden glass-card" data-testid="product-image-container">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="product-name">
                {product.name}
              </h1>
              <p className="text-xl text-purple-200">{product.short_description}</p>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <p className="text-4xl font-bold text-purple-400" data-testid="product-price">
                ${(product.price_cents / 100).toFixed(2)}
              </p>
              {product.compare_at_cents && (
                <p className="text-xl text-gray-400 line-through">
                  ${(product.compare_at_cents / 100).toFixed(2)}
                </p>
              )}
            </div>

            {/* Conditions */}
            {product.for_conditions && product.for_conditions.length > 0 && (
              <div className="glass-card rounded-xl p-4">
                <p className="text-sm text-purple-300 mb-2">Formulated for:</p>
                <div className="flex flex-wrap gap-2">
                  {product.for_conditions.map(condition => (
                    <span
                      key={condition}
                      className="px-3 py-1 rounded-full bg-purple-400/20 text-purple-300 text-sm"
                    >
                      {condition}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Universal Suitability */}
            <div className="glass-card rounded-xl p-4 flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-pink-400" />
              <p className="text-purple-200">{product.universal_suitability}</p>
            </div>

            {/* Size */}
            <div>
              <p className="text-purple-300 mb-2">Size: <span className="text-white font-semibold">{product.size}</span></p>
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <p className="text-purple-300">Quantity:</p>
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  variant="outline"
                  className="rounded-full w-12 h-12 border-white/20 bg-transparent text-white hover:bg-white/10"
                  data-testid="quantity-decrease-btn"
                >
                  -
                </Button>
                <span className="text-2xl font-semibold w-12 text-center" data-testid="quantity-value">{quantity}</span>
                <Button
                  onClick={() => setQuantity(quantity + 1)}
                  variant="outline"
                  className="rounded-full w-12 h-12 border-white/20 bg-transparent text-white hover:bg-white/10"
                  data-testid="quantity-increase-btn"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Add to Cart */}
            <Button
              onClick={addToCart}
              disabled={adding || product.inventory_count === 0}
              className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all py-6 text-lg btn-glow"
              data-testid="add-to-cart-btn"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {adding ? 'Adding...' : product.inventory_count === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>

            {/* Description */}
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>About This Product</h3>
              <p className="text-purple-200 leading-relaxed">{product.detailed_description}</p>
            </div>

            {/* Ingredients */}
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Ingredients</h3>
              <p className="text-purple-200 leading-relaxed">{product.ingredients}</p>
            </div>

            {/* Usage Instructions */}
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h3 className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>How to Use</h3>
              <p className="text-purple-200 leading-relaxed">{product.usage_instructions}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
