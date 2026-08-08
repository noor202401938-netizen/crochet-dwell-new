"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Package, MapPin, Heart, LogOut, CheckCircle2, AlertCircle, ShoppingBag, Plus, Trash2, Check, Star } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';

interface Address {
  id: string;
  label?: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone?: string;
  isDefaultShipping?: boolean;
}

interface OrderItem {
  id: string;
  productName: string;
  productImageUrl?: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  reviewRequested: boolean;
  createdAt: string;
  items: OrderItem[];
}

interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  isAdmin: boolean;
  createdAt: string;
  addresses: Address[];
  orders: Order[];
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses' | 'reviews'>('profile');
  
  // Edit profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New Address modal/form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostalCode, setAddrPostalCode] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrIsDefault, setAddrIsDefault] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const wishlistCount = useWishlistStore((state) => state.items.length);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile');
      if (res.status === 401) {
        router.push('/login?callbackUrl=/profile');
        return;
      }
      const data = await res.json();
      if (data.user) {
        setProfile(data.user);
        setFullName(data.user.fullName || '');
        setPhone(data.user.phone || '');
      } else {
        setMessage({ type: 'error', text: 'Failed to load profile details' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'An unexpected error occurred' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setMessage(null);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone }),
      });
      const data = await res.json();

      if (res.ok) {
        setProfile((prev) => (prev ? { ...prev, fullName: data.user.fullName, phone: data.user.phone } : null));
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Update failed' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred while updating profile.' });
    } finally {
      setUpdating(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);

    try {
      const res = await fetch('/api/user/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: addrLabel,
          street: addrStreet,
          city: addrCity,
          postalCode: addrPostalCode,
          phone: addrPhone,
          isDefaultShipping: addrIsDefault,
        }),
      });

      const data = await res.json();
      if (res.ok && data.address) {
        // Refresh profile to reflect new address
        await fetchProfile();
        setShowAddressForm(false);
        setAddrStreet('');
        setAddrCity('');
        setAddrPostalCode('');
        setAddrPhone('');
        setAddrIsDefault(false);
      } else {
        alert(data.error || 'Failed to save address');
      }
    } catch {
      alert('Error saving address');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;

    try {
      const res = await fetch(`/api/user/addresses?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProfile((prev) =>
          prev ? { ...prev, addresses: prev.addresses.filter((a) => a.id !== id) } : null
        );
      }
    } catch {
      alert('Failed to delete address');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center pt-24 pb-12">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-foreground/60">Loading your profile...</p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-card border border-border/70 rounded-3xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary border-2 border-primary/20 flex items-center justify-center text-2xl font-bold font-serif shadow-inner shrink-0">
            {profile.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold text-foreground">{profile.fullName}</h1>
              {profile.isAdmin && (
                <span className="text-[10px] font-bold bg-accent/20 text-primary px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 border border-accent/30">
                  Admin
                </span>
              )}
            </div>
            <p className="text-sm text-foreground/70">{profile.email}</p>
            <p className="text-xs text-foreground/50 mt-1">Member since {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {profile.isAdmin && (
            <Link href="/admin" className="btn-lift bg-accent/15 text-primary border border-accent/30 hover:bg-accent hover:text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-smooth flex items-center gap-1.5">
              Admin Panel
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="btn-lift bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold px-4 py-2.5 rounded-xl transition-smooth flex items-center gap-1.5 ml-auto md:ml-0"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-semibold transition-smooth text-left ${
              activeTab === 'profile'
                ? 'bg-primary text-white shadow-md'
                : 'bg-card text-foreground/80 hover:bg-primary/5 hover:text-primary border border-border/50'
            }`}
          >
            <User className="w-4 h-4" /> Account Details
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-semibold transition-smooth ${
              activeTab === 'orders'
                ? 'bg-primary text-white shadow-md'
                : 'bg-card text-foreground/80 hover:bg-primary/5 hover:text-primary border border-border/50'
            }`}
          >
            <span className="flex items-center gap-3">
              <Package className="w-4 h-4" /> Order History
            </span>
            <span className="text-xs bg-primary-foreground/20 text-current px-2 py-0.5 rounded-full font-bold">
              {profile.orders.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-semibold transition-smooth ${
              activeTab === 'addresses'
                ? 'bg-primary text-white shadow-md'
                : 'bg-card text-foreground/80 hover:bg-primary/5 hover:text-primary border border-border/50'
            }`}
          >
            <span className="flex items-center gap-3">
              <MapPin className="w-4 h-4" /> Saved Addresses
            </span>
            <span className="text-xs bg-primary-foreground/20 text-current px-2 py-0.5 rounded-full font-bold">
              {profile.addresses.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-semibold transition-smooth ${
              activeTab === 'reviews'
                ? 'bg-primary text-white shadow-md'
                : 'bg-card text-foreground/80 hover:bg-primary/5 hover:text-primary border border-border/50'
            }`}
          >
            <span className="flex items-center gap-3">
              <Star className="w-4 h-4" /> Reviews
            </span>
            {profile.orders.filter((o) => o.reviewRequested).length > 0 && (
              <span className="text-xs bg-amber-400 text-white px-2 py-0.5 rounded-full font-bold">
                {profile.orders.filter((o) => o.reviewRequested).length}
              </span>
            )}
          </button>
          <Link
            href="/wishlist"
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-semibold bg-card text-foreground/80 hover:bg-primary/5 hover:text-primary border border-border/50 transition-smooth"
          >
            <span className="flex items-center gap-3">
              <Heart className="w-4 h-4 text-red-500" /> My Wishlist
            </span>
            <span className="text-xs bg-accent/20 text-primary px-2 py-0.5 rounded-full font-bold">
              {wishlistCount}
            </span>
          </Link>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          {/* TAB 1: Profile Details Form */}
          {activeTab === 'profile' && (
            <div className="bg-card border border-border/70 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-serif font-bold text-foreground mb-1">Personal Information</h2>
              <p className="text-xs text-foreground/60 mb-6">Manage your contact details and account information.</p>

              {message && (
                <div
                  className={`p-4 rounded-2xl text-sm font-medium mb-6 flex items-center gap-2 ${
                    message.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
                  {message.text}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-5 max-w-lg">
                <div>
                  <label className="block text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-background/50 border border-border/80 rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-smooth"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full px-4 py-3 bg-gray-100/60 border border-border/40 rounded-xl text-sm text-foreground/60 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-4 py-3 bg-background/50 border border-border/80 rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-smooth"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={updating}
                    className="btn-lift bg-primary text-white font-semibold text-sm px-6 py-3 rounded-xl transition-smooth hover:bg-primary/90 disabled:opacity-50"
                  >
                    {updating ? 'Saving Changes...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: Order History */}
          {activeTab === 'orders' && (
            <div className="bg-card border border-border/70 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-serif font-bold text-foreground mb-1">Your Orders</h2>
              <p className="text-xs text-foreground/60 mb-6">Track and view your recent purchases.</p>

              {profile.orders.length === 0 ? (
                <div className="text-center py-12 bg-background/50 rounded-2xl border border-dashed border-border/80">
                  <ShoppingBag className="w-12 h-12 text-foreground/30 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground/70">No orders placed yet</p>
                  <p className="text-xs text-foreground/50 mb-4">Discover our handmade collection and make your first order!</p>
                  <Link href="/shop" className="btn-lift bg-primary text-white text-xs font-semibold px-5 py-2.5 rounded-xl inline-block">
                    Explore Shop
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {profile.orders.map((order) => (
                    <div key={order.id} className="border border-border/70 rounded-2xl p-5 hover:border-primary/40 transition-smooth bg-background/30">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 pb-3 border-b border-border/50">
                        <div>
                          <span className="font-serif font-bold text-base text-foreground mr-3">Order #{order.orderNumber}</span>
                          <span className="text-xs text-foreground/50">{new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {order.reviewRequested && (
                            <Link 
                              href={`/orders/${order.id}`} 
                              className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-full transition-smooth flex items-center gap-1 shrink-0"
                            >
                              ★ Leave Review
                            </Link>
                          )}
                          <span className={`text-[11px] font-semibold px-3 py-1 rounded-full capitalize ${
                            order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                            order.status === 'shipped' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {order.status}
                          </span>
                          <Link href={`/orders/${order.id}`} className="text-xs font-semibold text-primary hover:underline">
                            View Details →
                          </Link>
                        </div>
                      </div>

                      <div className="space-y-2 mb-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-center text-xs text-foreground/80">
                            <span>{item.productName} × {item.quantity}</span>
                            <span className="font-semibold">Rs. {(Number(item.unitPrice) * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-2 text-sm font-bold text-foreground">
                        <span>Total Amount</span>
                        <span>Rs. {Number(order.totalAmount).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Reviews */}
          {activeTab === 'reviews' && (
            <div className="bg-card border border-border/70 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-serif font-bold text-foreground mb-1">Review Requests</h2>
              <p className="text-xs text-foreground/60 mb-6">Orders where a review has been requested by the seller.</p>

              {profile.orders.filter((o) => o.reviewRequested).length === 0 ? (
                <div className="text-center py-12 bg-background/50 rounded-2xl border border-dashed border-border/80">
                  <Star className="w-12 h-12 text-foreground/30 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground/70">No review requests yet</p>
                  <p className="text-xs text-foreground/50">When the seller requests a review for your order, it will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {profile.orders
                    .filter((o) => o.reviewRequested)
                    .map((order) => (
                      <div key={order.id} className="border border-amber-200 bg-amber-50/40 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                            <span className="font-serif font-bold text-sm text-foreground">Order #{order.orderNumber}</span>
                            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                              order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs text-foreground/60">
                            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                            {' · '}Rs. {Number(order.totalAmount).toLocaleString()}
                          </p>
                          <p className="text-xs text-amber-700 font-semibold mt-1">⭐ Your review has been requested for this order</p>
                        </div>
                        <Link
                          href={`/orders/${order.id}`}
                          className="btn-lift bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-smooth flex items-center gap-1.5 shrink-0"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" /> Leave a Review
                        </Link>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Saved Addresses */}
          {activeTab === 'addresses' && (
            <div className="bg-card border border-border/70 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-foreground mb-1">Saved Addresses</h2>
                  <p className="text-xs text-foreground/60">Manage your saved locations for instant checkout.</p>
                </div>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="btn-lift bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> {showAddressForm ? 'Cancel' : 'Add New Address'}
                </button>
              </div>

              {/* Add Address Form */}
              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="bg-background/60 border border-primary/20 rounded-2xl p-5 mb-8 space-y-4 animate-slide-up">
                  <h3 className="font-serif font-bold text-sm text-foreground">Add New Delivery Location</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-foreground/70 mb-1">Label (e.g. Home, Office)</label>
                      <input
                        type="text"
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 bg-card border border-border/80 rounded-xl text-xs text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground/70 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full px-3.5 py-2.5 bg-card border border-border/80 rounded-xl text-xs text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground/70 mb-1">Street Address</label>
                    <input
                      type="text"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      required
                      placeholder="House/Apartment #, Street name"
                      className="w-full px-3.5 py-2.5 bg-card border border-border/80 rounded-xl text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-foreground/70 mb-1">City</label>
                      <input
                        type="text"
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        required
                        placeholder="Faisalabad"
                        className="w-full px-3.5 py-2.5 bg-card border border-border/80 rounded-xl text-xs text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground/70 mb-1">Postal Code</label>
                      <input
                        type="text"
                        value={addrPostalCode}
                        onChange={(e) => setAddrPostalCode(e.target.value)}
                        required
                        placeholder="38000"
                        className="w-full px-3.5 py-2.5 bg-card border border-border/80 rounded-xl text-xs text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="isDefault"
                      checked={addrIsDefault}
                      onChange={(e) => setAddrIsDefault(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                    <label htmlFor="isDefault" className="text-xs text-foreground/80 font-medium cursor-pointer">
                      Set as default shipping address
                    </label>
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-2 border border-border text-xs font-semibold rounded-xl hover:bg-gray-100 transition-smooth"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="btn-lift bg-primary text-white text-xs font-semibold px-5 py-2 rounded-xl transition-smooth disabled:opacity-50"
                    >
                      {savingAddress ? 'Saving...' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}

              {profile.addresses.length === 0 ? (
                <div className="text-center py-12 bg-background/50 rounded-2xl border border-dashed border-border/80">
                  <MapPin className="w-12 h-12 text-foreground/30 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground/70">No saved addresses</p>
                  <p className="text-xs text-foreground/50 mb-4">Add your shipping locations here for quicker checkout.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.addresses.map((addr) => (
                    <div key={addr.id} className="border border-border/70 rounded-2xl p-5 bg-background/30 flex flex-col justify-between relative group">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-xs text-primary uppercase tracking-wider flex items-center gap-1.5">
                            {addr.label || 'Home'}
                            {addr.isDefaultShipping && (
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5 normal-case font-medium">
                                <Check className="w-3 h-3" /> Default
                              </span>
                            )}
                          </span>
                          <button
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-gray-400 hover:text-red-500 transition-smooth p-1"
                            title="Delete address"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm text-foreground/80 font-medium">{addr.street}</p>
                        <p className="text-xs text-foreground/60 mt-1">{addr.city}, {addr.postalCode}</p>
                        <p className="text-xs text-foreground/60">{addr.country}</p>
                        {addr.phone && <p className="text-xs text-foreground/60 mt-2 font-medium">Phone: {addr.phone}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
