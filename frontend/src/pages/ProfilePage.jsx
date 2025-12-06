import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { User, Package, Trophy, Crown, LogOut, ShoppingBag } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ProfilePage = () => {
  const { user, logout } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const [profile, setProfile] = useState(user);
  const [orders, setOrders] = useState([]);
  const [loyaltyAccount, setLoyaltyAccount] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [name, setName] = useState(user?.name || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    loadData();
    
    // Check for subscription success
    if (searchParams.get('subscription') === 'success') {
      toast.success('Subscription activated!');
    }
  }, []);

  const loadData = async () => {
    try {
      const [profileRes, ordersRes, loyaltyRes, rewardsRes, subRes] = await Promise.all([
        axios.get(`${API}/auth/me`),
        axios.get(`${API}/orders`),
        axios.get(`${API}/loyalty`),
        axios.get(`${API}/rewards`),
        axios.get(`${API}/subscription`)
      ]);
      setProfile(profileRes.data);
      setOrders(ordersRes.data);
      setLoyaltyAccount(loyaltyRes.data);
      setRewards(rewardsRes.data);
      setSubscription(subRes.data);
      setName(profileRes.data.name);
      setAddress(profileRes.data.address || '');
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async () => {
    try {
      await axios.put(`${API}/auth/me`, null, { params: { name, address } });
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const subscribe = async () => {
    setSubscribing(true);
    try {
      const res = await axios.post(`${API}/subscription/subscribe`, {
        origin_url: window.location.origin
      });
      window.location.href = res.data.url;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Subscription failed');
      setSubscribing(false);
    }
  };

  const cancelSubscription = async () => {
    try {
      await axios.post(`${API}/subscription/cancel`);
      toast.success('Subscription cancelled');
      loadData();
    } catch (error) {
      toast.error('Failed to cancel subscription');
    }
  };

  const redeemReward = async (rewardId) => {
    try {
      const res = await axios.post(`${API}/rewards/${rewardId}/redeem`);
      toast.success(res.data.message + ` Code: ${res.data.discount_code}`);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to redeem reward');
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
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="profile-page-title">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
              Profile
            </span>
          </h1>
          <Button
            onClick={logout}
            variant="outline"
            className="rounded-full border-red-400/50 bg-transparent text-red-400 hover:bg-red-400/10"
            data-testid="logout-btn"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Info */}
            <div className="glass-card rounded-2xl p-6 space-y-4" data-testid="profile-info-card">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold" data-testid="user-name">{profile.name}</h2>
                  <p className="text-purple-300 text-sm" data-testid="user-email">{profile.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-purple-300">Name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-purple-400 rounded-xl mt-1"
                    data-testid="profile-name-input"
                  />
                </div>
                <div>
                  <Label className="text-purple-300">Address</Label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-purple-400 rounded-xl mt-1"
                    placeholder="Your address"
                    data-testid="profile-address-input"
                  />
                </div>
                <Button
                  onClick={updateProfile}
                  className="w-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 text-black font-semibold hover:opacity-90 btn-glow"
                  data-testid="update-profile-btn"
                >
                  Update Profile
                </Button>
              </div>
            </div>

            {/* Loyalty Points */}
            {loyaltyAccount && (
              <div className="glass-card rounded-2xl p-6 space-y-4" data-testid="loyalty-card">
                <div className="flex items-center gap-3 mb-4">
                  <Trophy className="w-6 h-6 text-yellow-400" />
                  <h3 className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Loyalty Rewards</h3>
                </div>
                <div className="text-center py-4 space-y-3">
                  <p className="text-5xl font-bold text-purple-400 mb-2" data-testid="loyalty-points-value">{loyaltyAccount.points}</p>
                  <span className={`px-4 py-2 rounded-full capitalize font-semibold ${
                    loyaltyAccount.tier === 'diamond' ? 'bg-gradient-to-r from-cyan-400 to-blue-400 text-white' :
                    loyaltyAccount.tier === 'platinum' ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-black' :
                    loyaltyAccount.tier === 'gold' ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-black' :
                    loyaltyAccount.tier === 'silver' ? 'bg-gray-300 text-gray-800' :
                    'bg-amber-700 text-white'
                  }`}>
                    {loyaltyAccount.tier} Tier
                  </span>
                  
                  {/* Tier Progress */}
                  <div className="pt-4 space-y-2">
                    <div className="flex justify-between text-sm text-purple-300">
                      <span>Progress to next tier</span>
                      <span className="font-semibold">
                        {loyaltyAccount.tier === 'diamond' ? 'Max Level!' :
                         loyaltyAccount.tier === 'platinum' ? `${2000 - loyaltyAccount.points} pts to Diamond` :
                         loyaltyAccount.tier === 'gold' ? `${1000 - loyaltyAccount.points} pts to Platinum` :
                         loyaltyAccount.tier === 'silver' ? `${500 - loyaltyAccount.points} pts to Gold` :
                         `${200 - loyaltyAccount.points} pts to Silver`}
                      </span>
                    </div>
                    {loyaltyAccount.tier !== 'diamond' && (
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-400 to-pink-400 h-2 rounded-full transition-all"
                          style={{
                            width: `${
                              loyaltyAccount.tier === 'platinum' ? ((loyaltyAccount.points - 1000) / 1000) * 100 :
                              loyaltyAccount.tier === 'gold' ? ((loyaltyAccount.points - 500) / 500) * 100 :
                              loyaltyAccount.tier === 'silver' ? ((loyaltyAccount.points - 200) / 300) * 100 :
                              (loyaltyAccount.points / 200) * 100
                            }%`
                          }}
                        />
                      </div>
                    )}
                  </div>
                  
                  {/* Tier Benefits */}
                  <div className="pt-4 text-left">
                    <p className="text-sm font-semibold text-purple-300 mb-2">Your Benefits:</p>
                    <ul className="text-sm text-purple-200 space-y-1">
                      {loyaltyAccount.tier === 'diamond' && (
                        <>
                          <li>• 20% discount on all purchases</li>
                          <li>• Exclusive early access to new products</li>
                          <li>• VIP priority support</li>
                          <li>• Free express shipping</li>
                        </>
                      )}
                      {loyaltyAccount.tier === 'platinum' && (
                        <>
                          <li>• 15% discount on all purchases</li>
                          <li>• Free standard shipping</li>
                          <li>• Priority customer support</li>
                        </>
                      )}
                      {loyaltyAccount.tier === 'gold' && (
                        <>
                          <li>• 10% discount on purchases</li>
                          <li>• Priority customer support</li>
                        </>
                      )}
                      {loyaltyAccount.tier === 'silver' && (
                        <>
                          <li>• 7% discount on purchases</li>
                          <li>• Standard support</li>
                        </>
                      )}
                      {loyaltyAccount.tier === 'bronze' && (
                        <>
                          <li>• 5% discount on purchases</li>
                          <li>• Earn points on every order</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Subscription */}
            <div className="glass-card rounded-2xl p-6 space-y-4" data-testid="subscription-card">
              <div className="flex items-center gap-3 mb-4">
                <Crown className="w-6 h-6 text-pink-400" />
                <h3 className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Subscription</h3>
              </div>
              {subscription && subscription.status === 'active' ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-green-400/10 border border-green-400/20">
                    <p className="text-green-400 font-semibold">Active Subscription</p>
                    <p className="text-sm text-purple-300 mt-1">Premium Member Benefits</p>
                  </div>
                  <Button
                    onClick={cancelSubscription}
                    variant="outline"
                    className="w-full rounded-full border-red-400/50 bg-transparent text-red-400 hover:bg-red-400/10"
                    data-testid="cancel-subscription-btn"
                  >
                    Cancel Subscription
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-purple-200 text-sm">Subscribe for $9.99/month and enjoy bonus loyalty points on purchases plus exclusive perks!</p>
                  <Button
                    onClick={subscribe}
                    disabled={subscribing}
                    className="w-full rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white font-semibold hover:opacity-90 btn-glow"
                    data-testid="subscribe-btn"
                  >
                    {subscribing ? 'Processing...' : 'Subscribe Now'}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Orders */}
            <div className="glass-card rounded-2xl p-6" data-testid="orders-section">
              <div className="flex items-center gap-3 mb-6">
                <Package className="w-6 h-6 text-purple-400" />
                <h3 className="text-2xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Order History</h3>
              </div>
              {orders.length === 0 ? (
                <div className="text-center py-12" data-testid="no-orders">
                  <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-purple-400 opacity-50" />
                  <p className="text-purple-200">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="p-4 rounded-xl bg-white/5 border border-white/10" data-testid={`order-${order.id}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-semibold">Order #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-purple-300">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          order.status === 'completed' ? 'bg-green-400/20 text-green-400' : 'bg-yellow-400/20 text-yellow-400'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-sm text-purple-200">
                            {item.name} x {item.quantity}
                          </p>
                        ))}
                      </div>
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <p className="text-lg font-semibold text-purple-400">
                          Total: ${(order.total_cents / 100).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Rewards */}
            <div className="glass-card rounded-2xl p-6" data-testid="rewards-section">
              <div className="flex items-center gap-3 mb-6">
                <Trophy className="w-6 h-6 text-yellow-400" />
                <h3 className="text-2xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>Available Rewards</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rewards.map(reward => {
                  const canRedeem = loyaltyAccount && loyaltyAccount.points >= reward.points_required;
                  return (
                    <div key={reward.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3" data-testid={`reward-${reward.slug}`}>
                      <div>
                        <h4 className="font-semibold text-lg">{reward.name}</h4>
                        <p className="text-sm text-purple-200">{reward.description}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-yellow-400 font-semibold">{reward.points_required} pts</span>
                        <Button
                          onClick={() => redeemReward(reward.id)}
                          disabled={!canRedeem}
                          size="sm"
                          className={`rounded-full ${
                            canRedeem
                              ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-black hover:opacity-90'
                              : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                          }`}
                          data-testid={`redeem-${reward.slug}-btn`}
                        >
                          {canRedeem ? 'Redeem' : 'Locked'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
