"use client";

import { useCartStore } from '@/store/cartStore';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, AlertCircle, Truck } from 'lucide-react';

export default function Checkout() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const [shippingCost, setShippingCost] = useState(subtotal >= 5000 ? 0 : 300);
  const total = subtotal + shippingCost;

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState('Standard Delivery');

  // Saved user addresses
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddrId, setSelectedAddrId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkAuthAndLoadData() {
      try {
        const authRes = await fetch('/api/auth/me');
        const authData = await authRes.json();

        if (!authData.user) {
          if (active) {
            router.push('/login?callbackUrl=/checkout');
          }
          return;
        }

        if (active) {
          setName(authData.user.fullName || '');
          setEmail(authData.user.email || '');
        }

        // Only fetch addresses if user is authenticated
        const addrRes = await fetch('/api/user/addresses');
        const addrData = await addrRes.json();

        if (active && addrData.addresses && addrData.addresses.length > 0) {
          setSavedAddresses(addrData.addresses);
          const defaultAddr = addrData.addresses.find((a: any) => a.isDefaultShipping) || addrData.addresses[0];
          if (defaultAddr) {
            setSelectedAddrId(defaultAddr.id);
            setStreet(defaultAddr.street || '');
            setCity(defaultAddr.city || '');
            setPostalCode(defaultAddr.postalCode || '');
            if (defaultAddr.phone) setPhone(defaultAddr.phone);
          }
        }
      } catch (err) {
        console.error('Failed to load user or address data', err);
        if (active) {
          router.push('/login?callbackUrl=/checkout');
        }
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    }

    checkAuthAndLoadData();

    return () => {
      active = false;
    };
  }, [router]);

  const handleSelectSavedAddress = (id: string) => {
    setSelectedAddrId(id);
    const addr = savedAddresses.find((a) => a.id === id);
    if (addr) {
      setStreet(addr.street || '');
      setCity(addr.city || '');
      setPostalCode(addr.postalCode || '');
      if (addr.phone) setPhone(addr.phone);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!name || !email || !phone || !street || !city || !postalCode) {
      setError('Please fill in all required fields');
      setSubmitting(false);
      return;
    }

    const orderPayload = {
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      street,
      city,
      postalCode,
      shippingMethod,
      items: items.map((i) => ({
        productId: i.id,
        quantity: i.quantity,
      })),
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Order creation failed');
        return;
      }

      clearCart();
      router.push(`/orders/${data.id}`);
    } catch {
      setError('Could not process order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-serif font-bold text-gray-900 mb-4">Checking authentication...</h1>
        <p className="text-sm text-gray-500">Please wait while we verify your session.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">No items to checkout</h1>
        <button onClick={() => router.push('/shop')} className="px-6 py-2 bg-gray-900 text-white rounded-full font-semibold">Start Shopping</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-serif font-bold text-gray-900 mb-10">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-8 flex items-center gap-2 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Shipping & Payment */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-serif font-bold text-gray-900">Delivery Address</h2>
                {savedAddresses.length > 0 && (
                  <span className="text-xs text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200 font-semibold">
                    ✓ Saved addresses loaded
                  </span>
                )}
              </div>

              {savedAddresses.length > 0 && (
                <div className="mb-6 bg-card border border-border/80 rounded-2xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Select Saved Location
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => (
                      <button
                        type="button"
                        key={addr.id}
                        onClick={() => handleSelectSavedAddress(addr.id)}
                        className={`text-left p-3.5 rounded-xl border text-xs transition-smooth ${
                          selectedAddrId === addr.id
                            ? 'border-primary bg-primary/5 font-medium shadow-sm'
                            : 'border-border hover:border-gray-400 bg-background/50'
                        }`}
                      >
                        <span className="font-bold text-primary block">{addr.label || 'Home'}</span>
                        <span className="text-gray-700 block truncate">{addr.street}</span>
                        <span className="text-gray-500 block">{addr.city}, {addr.postalCode}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+923000000000"
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Street Address *</label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    required
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">City *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    placeholder="Faisalabad"
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Postal Code *</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                    placeholder="38000"
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 pt-6 mb-6">Delivery Speed</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`p-5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-smooth ${shippingMethod === 'Standard Delivery' ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'Standard Delivery'}
                    onChange={() => {
                      setShippingMethod('Standard Delivery');
                      setShippingCost(subtotal >= 5000 ? 0 : 300);
                    }}
                    className="sr-only"
                  />
                  <div>
                    <span className="block font-bold text-gray-950">Standard Delivery</span>
                    <span className="block text-xs text-gray-500 mt-1">3-5 business days</span>
                  </div>
                  <span className="block text-base font-bold text-gray-900 mt-4">
                    {subtotal >= 5000 ? 'FREE' : 'Rs. 300'}
                  </span>
                </label>

                <label className={`p-5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-smooth ${shippingMethod === 'Express Delivery' ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'Express Delivery'}
                    onChange={() => {
                      setShippingMethod('Express Delivery');
                      setShippingCost(700);
                    }}
                    className="sr-only"
                  />
                  <div>
                    <span className="block font-bold text-gray-950">Express Delivery</span>
                    <span className="block text-xs text-gray-500 mt-1">1-2 business days</span>
                  </div>
                  <span className="block text-base font-bold text-gray-900 mt-4">Rs. 700</span>
                </label>
              </div>
            </div>

            {/* Payment Method — COD Only */}
            <div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 pt-6 mb-6">Payment Method</h2>
              <div className="p-5 rounded-2xl border border-primary bg-primary/5 flex items-center gap-4">
                <Truck className="w-8 h-8 text-primary shrink-0" />
                <div>
                  <span className="block font-bold text-gray-900">Cash on Delivery (COD)</span>
                  <span className="block text-xs text-gray-500 mt-0.5">Pay when your order arrives at your doorstep.</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-10 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth disabled:opacity-50 shadow-premium text-sm"
            >
              {submitting ? 'Processing Order...' : 'Confirm & Place Order'}
            </button>
          </div>

          {/* Order Details Panel */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-premium sticky top-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 mb-6 pb-4 border-b border-border">Order Review</h2>

              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6">
                {items.map((i) => (
                  <div key={i.id} className="flex justify-between items-center gap-4 text-sm">
                    <div className="flex-grow">
                      <span className="font-bold text-gray-900 block">{i.name}</span>
                      <span className="text-xs text-gray-500">Qty: {i.quantity}</span>
                    </div>
                    <span className="font-semibold text-gray-900">Rs. {(i.price * i.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4 text-sm pt-4 border-t border-border mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">Rs. {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold text-gray-900">{shippingCost === 0 ? 'FREE' : `Rs. ${shippingCost.toLocaleString()}`}</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-lg font-bold border-t border-border pt-4">
                <span className="text-gray-900">Total</span>
                <span className="text-xl text-gray-950 font-serif">Rs. {total.toLocaleString()}</span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-6 bg-white p-3 rounded-xl border border-border/80">
                <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                <span>Pay securely on delivery. No advance payment required.</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
