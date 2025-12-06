import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CheckoutSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      verifyPayment();
    } else {
      navigate('/cart');
    }
  }, [sessionId]);

  const verifyPayment = async () => {
    let attempts = 0;
    const maxAttempts = 5;
    const pollInterval = 2000;

    const poll = async () => {
      if (attempts >= maxAttempts) {
        toast.error('Payment verification timeout');
        setVerifying(false);
        return;
      }

      try {
        const res = await axios.get(`${API}/checkout/status/${sessionId}`);
        if (res.data.payment_status === 'paid') {
          setSuccess(true);
          setVerifying(false);
        } else if (res.data.status === 'expired') {
          toast.error('Payment session expired');
          setVerifying(false);
        } else {
          attempts++;
          setTimeout(poll, pollInterval);
        }
      } catch (error) {
        console.error('Error verifying payment:', error);
        attempts++;
        setTimeout(poll, pollInterval);
      }
    };

    poll();
  };

  if (verifying) {
    return (
      <div className="min-h-screen cosmic-gradient flex items-center justify-center bottom-nav-spacing">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-purple-200 text-lg">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-gradient bottom-nav-spacing">
      <div className="max-w-2xl mx-auto px-6 py-20">
        <div className="glass-card rounded-3xl p-12 text-center space-y-6" data-testid="success-message">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-green-400 to-cyan-400 mb-6">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>
            {success ? 'Order Confirmed!' : 'Processing...'}
          </h1>
          
          <p className="text-xl text-purple-200">
            {success
              ? 'Thank you for your purchase! Your order has been confirmed and will be shipped soon.'
              : 'Your payment is being processed. Please check your email for confirmation.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <Button
              onClick={() => navigate('/profile')}
              className="rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 transition-all px-8 py-6 btn-glow"
              data-testid="view-orders-btn"
            >
              View Orders
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              onClick={() => navigate('/shop')}
              variant="outline"
              className="rounded-full border-2 border-white/20 bg-transparent text-white hover:bg-white/10 px-8 py-6"
              data-testid="continue-shopping-btn"
            >
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccessPage;
