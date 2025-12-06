import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const res = await axios.get(`${API}/cart`);
      setCartItems(res.data);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await axios.delete(`${API}/cart/${itemId}`);
      setCartItems(cartItems.filter(item => item.id !== itemId));
      toast.success('Item removed');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await axios.put(`${API}/cart/${itemId}`, null, { params: { quantity: newQuantity } });
      setCartItems(cartItems.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ));
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      if (item.product) {
        return sum + (item.product.price_cents * item.quantity);
      }
      return sum;
    }, 0);
  };

  const checkout = async () => {
    setCheckingOut(true);
    try {
      const res = await axios.post(`${API}/checkout/create-session`, {
        origin_url: window.location.origin
      });
      window.location.href = res.data.url;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Checkout failed');
      setCheckingOut(false);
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
      <div className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-4xl md:text-6xl font-bold mb-8 text-center" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="cart-page-title">
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
            Your Cart
          </span>
        </h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-20" data-testid="empty-cart">
            <ShoppingBag className="w-24 h-24 mx-auto mb-6 text-purple-400 opacity-50" />
            <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Your cart is empty
            </h2>
            <p className="text-purple-200 mb-8">Start shopping to add items to your cart</p>
            <Button
              onClick={() => navigate('/shop')}
              className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-6 btn-glow"
              data-testid="go-to-shop-btn"
            >
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cart Items */}
            <div className="space-y-4" data-testid="cart-items">
              {cartItems.map(item => item.product && (
                <div key={item.id} className="glass-card rounded-2xl p-6" data-testid={`cart-item-${item.product.slug}`}>
                  <div className="flex gap-6">
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-24 h-24 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                        {item.product.name}
                      </h3>
                      <p className="text-purple-200 mb-4">${(item.product.price_cents / 100).toFixed(2)}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            variant="outline"
                            className="rounded-full w-8 h-8 p-0 border-white/20 bg-transparent text-white hover:bg-white/10"
                            data-testid={`decrease-quantity-${item.product.slug}`}
                          >
                            -
                          </Button>
                          <span className="text-lg font-semibold w-8 text-center" data-testid={`item-quantity-${item.product.slug}`}>
                            {item.quantity}
                          </span>
                          <Button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            variant="outline"
                            className="rounded-full w-8 h-8 p-0 border-white/20 bg-transparent text-white hover:bg-white/10"
                            data-testid={`increase-quantity-${item.product.slug}`}
                          >
                            +
                          </Button>
                        </div>

                        <div className="flex items-center gap-4">
                          <p className="text-xl font-bold text-purple-400" data-testid={`item-total-${item.product.slug}`}>
                            ${((item.product.price_cents * item.quantity) / 100).toFixed(2)}
                          </p>
                          <Button
                            onClick={() => removeItem(item.id)}
                            variant="ghost"
                            className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                            data-testid={`remove-item-${item.product.slug}`}
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total & Checkout */}
            <div className="glass-card rounded-2xl p-8 space-y-6">
              <div className="flex justify-between items-center text-2xl font-bold">
                <span style={{ fontFamily: 'Playfair Display, serif' }}>Total:</span>
                <span className="text-purple-400" data-testid="cart-total">
                  ${(calculateTotal() / 100).toFixed(2)}
                </span>
              </div>
              <Button
                onClick={checkout}
                disabled={checkingOut}
                className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all py-6 text-lg btn-glow"
                data-testid="checkout-btn"
              >
                {checkingOut ? 'Processing...' : (
                  <>
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
