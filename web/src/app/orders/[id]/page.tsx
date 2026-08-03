"use client";

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Download, Package, Truck, Smile, Calendar, ArrowRight, Star, MessageSquareQuote } from 'lucide-react';

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  street: string;
  city: string;
  postalCode: string;
  shippingMethod: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export default function OrderSuccess({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center py-20">Loading order status...</div>;
  if (!order) return <div className="text-center py-20">Order not found.</div>;

  // Status mapping
  const statuses = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStatusIndex = statuses.indexOf(order.status.toLowerCase());

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Thank you card */}
      <div className="bg-card border border-border/50 rounded-3xl p-8 text-center mb-10 shadow-premium">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Thank you, {order.customerName}!</h1>
        <p className="text-gray-600 mb-4">Your order has been placed successfully and is confirmed.</p>
        <div className="inline-block bg-white border border-border px-4 py-2 rounded-xl text-sm font-semibold text-gray-900">
          Order Number: {order.orderNumber}
        </div>
      </div>

      {/* Package Tracking Visualizer */}
      <div className="bg-white border border-gray-150 rounded-3xl p-8 mb-10 shadow-premium">
        <h2 className="text-xl font-serif font-bold text-gray-900 mb-8 flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary" /> Delivery Status Tracking
        </h2>
        
        <div className="relative flex flex-col md:flex-row justify-between items-center gap-8 md:gap-4">
          {/* Progress Line */}
          <div className="absolute left-4 md:left-[10%] md:right-[10%] top-6 bottom-6 md:bottom-auto md:h-1 bg-gray-100 z-0 w-1 md:w-auto" />
          <div 
            className="absolute left-4 md:left-[10%] top-6 bottom-6 md:bottom-auto md:h-1 bg-primary z-0 w-1 md:w-auto transition-smooth"
            style={{ 
              height: typeof window !== 'undefined' && window.innerWidth < 768 ? `${(currentStatusIndex / 3) * 100}%` : 'auto',
              width: typeof window !== 'undefined' && window.innerWidth >= 768 ? `${(currentStatusIndex / 3) * 80}%` : 'auto'
            }}
          />

          {/* Steps */}
          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 0 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 1</span>
              <span className="block font-medium text-sm text-gray-600">Order Placed</span>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 1 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <Package className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 2</span>
              <span className="block font-medium text-sm text-gray-600">Crafting & Packing</span>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 2 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <Truck className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 3</span>
              <span className="block font-medium text-sm text-gray-600">Shipped</span>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 3 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <Smile className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 4</span>
              <span className="block font-medium text-sm text-gray-600">Delivered</span>
            </div>
          </div>
        </div>
      </div>

      {/* Delivered Order - Leave a Review Section */}
      {order.status.toLowerCase() === 'delivered' && (
        <OrderReviewSection items={order.items} />
      )}

      {/* Invoice Details */}
      <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-premium">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
          <h2 className="text-2xl font-serif font-bold text-gray-900">Order Details & Receipt</h2>
          <button onClick={() => window.print()} className="px-4 py-2 border border-border bg-white text-gray-700 rounded-xl hover:bg-gray-55 text-xs font-semibold flex items-center gap-1">
            <Download className="w-4 h-4" /> Print Invoice
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm mb-8">
          <div>
            <h3 className="font-bold text-gray-500 uppercase text-xs mb-2">Shipping Information</h3>
            <p className="font-semibold text-gray-900">{order.customerName}</p>
            <p className="text-gray-700 mt-1">{order.street}</p>
            <p className="text-gray-700">{order.city}, {order.postalCode}</p>
            <p className="text-gray-600 mt-1">Phone: {order.customerPhone}</p>
          </div>
          <div>
            <h3 className="font-bold text-gray-500 uppercase text-xs mb-2">Payment Details</h3>
            <p className="text-gray-700">Method: <span className="font-semibold capitalize">{order.paymentMethod}</span></p>
            <p className="text-gray-700">Status: <span className="font-semibold capitalize text-green-600">{order.paymentStatus}</span></p>
            <p className="text-gray-600 mt-1">Placed: {new Date(order.createdAt).toLocaleString()}</p>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="border-t border-border pt-6 mb-6">
          <h3 className="font-bold text-gray-500 uppercase text-xs mb-4">Items Summary</h3>
          <div className="space-y-4">
            {order.items.map((i) => (
              <div key={i.productId} className="flex justify-between items-center text-sm">
                <div>
                  <span className="font-bold text-gray-900 block">{i.name}</span>
                  <span className="text-xs text-gray-500">Qty: {i.quantity} @ Rs. {i.price.toLocaleString()}</span>
                </div>
                <span className="font-semibold text-gray-900">Rs. {(i.price * i.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="border-t border-border pt-4 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-semibold text-gray-900">Rs. {order.subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Shipping</span>
            <span className="font-semibold text-gray-900">Rs. {order.shippingCost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-base font-bold border-t border-border pt-4">
            <span className="text-gray-900">Paid Total</span>
            <span className="text-xl text-gray-950 font-serif">Rs. {order.totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="text-center mt-10">
        <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth text-sm">
          Return to Shop <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

function OrderReviewSection({ items }: { items: OrderItem[] }) {
  const [selectedProductId, setSelectedProductId] = useState(items[0]?.productId || '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!selectedProductId || !title) {
      setError('Please select a product and write a review title.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProductId,
          rating,
          title,
          content,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        setError(data.error || 'Failed to submit review');
      }
    } catch {
      setError('An error occurred while submitting your review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-card border border-primary/20 rounded-3xl p-8 mb-10 shadow-premium">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-200">
          <Star className="w-5 h-5 fill-current" />
        </div>
        <div>
          <h2 className="text-xl font-serif font-bold text-gray-900">Your Order has been Delivered!</h2>
          <p className="text-xs text-gray-500">Share your experience with other handmade crochet enthusiasts.</p>
        </div>
      </div>

      {submitted ? (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center animate-slide-up">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <h3 className="font-bold text-base mb-1">Thank you for your feedback!</h3>
          <p className="text-xs text-emerald-700">Your review is published and synced live across the site.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmitReview} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Select Item to Review</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-background border border-border px-4 py-3 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:border-primary"
            >
              {items.map((i) => (
                <option key={i.productId} value={i.productId}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1.5 focus:outline-none transition-transform hover:scale-110"
                >
                  <Star className={`w-6 h-6 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Review Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Absolutely loved the quality and craftsmanship!"
              className="w-full bg-background border border-border px-4 py-3 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Review Details (Optional)</label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tell us what you liked about this item..."
              className="w-full bg-background border border-border px-4 py-3 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-lift bg-primary text-white text-xs font-semibold px-6 py-3 rounded-xl transition-smooth disabled:opacity-50"
          >
            {submitting ? 'Submitting Review...' : 'Submit Verified Review'}
          </button>
        </form>
      )}
    </div>
  );
}
