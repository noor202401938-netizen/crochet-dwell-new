"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Search, Package, Truck, CheckCircle, Clock, MapPin, AlertCircle, ArrowRight } from 'lucide-react';

const ORDER_STATUSES = [
  { key: 'pending',    label: 'Order Placed',    icon: Package,      color: 'text-blue-700',  bg: 'bg-blue-50',  border: 'border-blue-200' },
  { key: 'confirmed',  label: 'Confirmed',        icon: CheckCircle,  color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
  { key: 'processing', label: 'Being Prepared',   icon: Clock,        color: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200' },
  { key: 'shipped',    label: 'Dispatched',        icon: Truck,        color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200' },
  { key: 'delivered',  label: 'Delivered',         icon: MapPin,       color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
];

interface TrackResult {
  orderNumber: string;
  customerName: string;
  status: string;
  placedAt: string;
  estimatedDelivery: string | null;
  courier: string;
  trackingNumber: string | null;
  city: string;
  items: { name: string; qty: number; price: string }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Track Your Order | Crochet Dwell";
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotFound(false);
    setResult(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/track-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: orderNumber.trim(),
          email: email.trim(),
        }),
      });

      if (res.status === 404) {
        setNotFound(true);
      } else if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.error || 'Something went wrong');
      } else {
        const data = await res.json();
        setResult(data);
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentStatusIndex = result
    ? ORDER_STATUSES.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-[#1E1B4B] dark-section pt-32 pb-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-white transition-smooth">Home</Link>
            <span>/</span>
            <span className="text-accent font-semibold">Track Your Order</span>
          </div>
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0 mt-1">
              <Search className="w-7 h-7 text-accent" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent/80 mb-3 block">Order Status</span>
              <h1 className="text-4xl md:text-6xl font-serif font-light text-[#F9EADA] leading-tight mb-4">Track Your Order</h1>
              <p className="text-white/65 font-light max-w-xl leading-relaxed text-sm md:text-base">
                Enter your order number and the email address used at checkout to see your order status and estimated delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">

        {/* Search Form */}
        <div className="bg-card border border-border/30 rounded-3xl p-8 shadow-sm">
          <h2 className="text-lg font-serif font-bold text-[#0E2147] mb-6">Find Your Order</h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Order Number *
              </label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                required
                placeholder="e.g. ORD-1722600000000-AB3K5X"
                className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-sm focus:outline-none input-focus placeholder-gray-400/60"
              />
              <p className="text-[10px] text-gray-400 mt-1 font-light">Found in your order confirmation email</p>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Email used at checkout"
                className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-sm focus:outline-none input-focus placeholder-gray-400/60"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-lift btn-ripple w-full bg-[#1E1B4B] hover:bg-[#1E1B4B]/90 text-[#F9EADA] rounded-full py-3.5 font-semibold transition-smooth disabled:opacity-60 flex items-center justify-center gap-2 text-sm tracking-wide"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" /> Track Order
                </>
              )}
            </button>
          </form>
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="animate-slide-up bg-red-50 border border-red-200 rounded-3xl p-8 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif font-bold text-red-700 mb-1">Error</h3>
              <p className="text-sm text-red-600 font-light">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Not found */}
        {notFound && (
          <div className="animate-slide-up bg-red-50 border border-red-200 rounded-3xl p-8 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif font-bold text-red-700 mb-1">Order Not Found</h3>
              <p className="text-sm text-red-600 font-light">
                We couldn&apos;t find an order matching those details. Please double-check your order number and email address. If you still can&apos;t find it, <Link href="/contact" className="underline">contact us</Link> and we&apos;ll help.
              </p>
            </div>
          </div>
        )}

        {/* Order Result */}
        {result && (
          <div className="animate-slide-up space-y-8">
            {/* Status header */}
            <div className="bg-card border border-border/30 rounded-3xl p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Order Number</p>
                  <h2 className="text-xl font-serif font-bold text-[#0E2147]">{result.orderNumber}</h2>
                  <p className="text-xs text-gray-500 mt-1 font-light">
                    Placed on {new Date(result.placedAt).toLocaleDateString('en-PK', { dateStyle: 'long' })}
                  </p>
                </div>
                {currentStatusIndex >= 0 && (() => {
                  const current = ORDER_STATUSES[currentStatusIndex];
                  const Icon = current.icon;
                  return (
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${current.bg} ${current.border}`}>
                      <Icon className={`w-4 h-4 ${current.color}`} />
                      <span className={`text-xs font-bold uppercase tracking-wider ${current.color}`}>{current.label}</span>
                    </div>
                  );
                })()}
              </div>

              {/* Progress tracker */}
              <div className="relative">
                <div className="absolute top-5 left-5 right-5 h-0.5 bg-border/40 hidden md:block" />
                {currentStatusIndex >= 0 && (
                  <div
                    className="absolute top-5 left-5 h-0.5 bg-accent hidden md:block transition-all duration-700"
                    style={{ width: `${(currentStatusIndex / (ORDER_STATUSES.length - 1)) * (100 - (100 / ORDER_STATUSES.length))}%` }}
                  />
                )}
                <div className="flex justify-between relative z-10">
                  {ORDER_STATUSES.map((status, i) => {
                    const Icon = status.icon;
                    const isDone = i <= currentStatusIndex;
                    const isCurrent = i === currentStatusIndex;
                    return (
                      <div key={status.key} className="flex flex-col items-center gap-2 flex-1">
                        <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                          isDone
                            ? `border-accent bg-accent text-white shadow-md ${isCurrent ? 'ring-4 ring-accent/20' : ''}`
                            : 'border-border bg-card text-gray-400'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className={`text-[10px] font-semibold uppercase tracking-wide text-center leading-tight hidden md:block ${isDone ? 'text-accent' : 'text-gray-400'}`}>
                          {status.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Delivery info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card border border-border/30 rounded-3xl p-6 shadow-sm">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-4">Delivery Details</h3>
                <div className="space-y-3">
                  {result.estimatedDelivery && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 font-light">Estimated Delivery</span>
                      <span className="font-semibold text-foreground">
                        {new Date(result.estimatedDelivery).toLocaleDateString('en-PK', { dateStyle: 'long' })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 font-light">City</span>
                    <span className="font-semibold text-foreground">{result.city || '—'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 font-light">Courier</span>
                    <span className="font-semibold text-foreground">{result.courier}</span>
                  </div>
                  {result.trackingNumber && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 font-light">Tracking #</span>
                      <span className="font-mono font-semibold text-accent text-xs">{result.trackingNumber}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-card border border-border/30 rounded-3xl p-6 shadow-sm">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-4">Items in Order</h3>
                <div className="space-y-3">
                  {result.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm border-b border-border/20 pb-2 last:border-0 last:pb-0">
                      <span className="text-gray-700 font-light">
                        {item.name} <span className="text-gray-400">×{item.qty}</span>
                      </span>
                      <span className="font-semibold text-foreground">{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Help */}
            <div className="bg-[#FAF2E6] border border-[#0E2147]/10 rounded-3xl p-6 flex items-start gap-4">
              <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#0E2147] font-light">
                  <strong>Need help with this order?</strong> Contact our support team at{' '}
                  <a href="mailto:hello@crochetdwell.com" className="underline font-semibold">hello@crochetdwell.com</a>
                  {' '}or WhatsApp us at <strong>+92 300 1234567</strong>. Have your order number ready.
                </p>
              </div>
            </div>

            {/* Reset */}
            <button
              onClick={() => { setResult(null); setOrderNumber(''); setEmail(''); }}
              className="text-xs font-semibold text-gray-500 hover:text-primary transition-smooth uppercase tracking-wider"
            >
              ← Search Another Order
            </button>
          </div>
        )}

        {/* Help row */}
        {!result && !notFound && !errorMsg && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {[
              { title: 'Check your email', desc: 'Your order confirmation email contains your order number and a tracking link.' },
              { title: 'WhatsApp us', desc: 'Send us your name and order details on WhatsApp and we\'ll look it up for you instantly.' },
              { title: 'Allow 24–48 hours', desc: 'Tracking information becomes available after your order is dispatched, usually within 1–2 business days.' },
            ].map((tip, i) => (
              <div key={i} className="card-hover bg-card border border-border/30 rounded-2xl p-6 shadow-sm">
                <div className="text-2xl mb-3">{['📧', '💬', '⏰'][i]}</div>
                <h3 className="font-serif font-bold text-sm text-foreground mb-1">{tip.title}</h3>
                <p className="text-xs text-gray-600 font-light leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border/25">
          <Link href="/contact" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1E1B4B] text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth shadow-premium">
            Contact Support <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/shop" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#1E1B4B] text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth">
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}
