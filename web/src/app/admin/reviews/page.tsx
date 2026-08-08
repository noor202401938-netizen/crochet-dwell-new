"use client";

import { useEffect, useState } from 'react';
import { Star, CheckCircle, XCircle, Trash2, ShoppingBag } from 'lucide-react';

interface Review {
  id: string;
  productId: string;
  productName: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  title: string;
  content: string;
  isApproved: boolean;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  useEffect(() => {
    fetch('/api/admin/reviews')
      .then((res) => res.json())
      .then((data) => {
        setReviews(data.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleApprove = async (id: string, approve: boolean) => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isApproved: approve }),
    });
    if (res.ok) {
      setReviews(reviews.map((r) => (r.id === id ? { ...r, isApproved: approve } : r)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review? This cannot be undone.')) return;
    const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setReviews(reviews.filter((r) => r.id !== id));
    }
  };

  const filtered = reviews.filter((r) => {
    if (filter === 'pending') return !r.isApproved;
    if (filter === 'approved') return r.isApproved;
    return true;
  });

  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  if (loading) return <div className="text-center py-20">Loading reviews...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-1">Reviews Moderation</h1>
          <p className="text-sm text-gray-500">Approve, reject, or delete customer product feedback.</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 bg-gray-100 rounded-xl p-1">
          {(['all', 'pending', 'approved'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-smooth ${
                filter === f ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {f}
              {f === 'pending' && pendingCount > 0 && (
                <span className="ml-1.5 bg-amber-400 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-3xl">
          <Star className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-gray-500">No reviews found.</p>
          <p className="text-xs text-gray-400 mt-1">
            {filter === 'pending' ? 'No pending reviews to approve.' : 'No reviews submitted yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className={`bg-white border rounded-2xl p-6 shadow-sm transition-smooth ${
                rev.isApproved ? 'border-gray-200' : 'border-amber-200 bg-amber-50/30'
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                {/* Left: Review Content */}
                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {/* Stars */}
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        rev.isApproved
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {rev.isApproved ? '✓ Published' : '⏳ Pending Approval'}
                    </span>
                    {rev.isVerifiedPurchase && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        ✓ Verified Purchase
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-gray-900 text-base mb-1">{rev.title}</h3>
                  {rev.content && (
                    <p className="text-sm text-gray-600 leading-relaxed mb-3">{rev.content}</p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                    <span className="font-semibold text-gray-700">{rev.authorName}</span>
                    <span>{rev.authorEmail}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <ShoppingBag className="w-3 h-3" /> {rev.productName}
                    </span>
                    <span>·</span>
                    <span>{new Date(rev.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>

                {/* Right: Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  {rev.isApproved ? (
                    <button
                      onClick={() => handleApprove(rev.id, false)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-smooth"
                      title="Unpublish review"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Unpublish
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApprove(rev.id, true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold transition-smooth"
                      title="Approve and publish review"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(rev.id)}
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-smooth"
                    title="Delete review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
