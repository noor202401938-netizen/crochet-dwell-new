"use client";

import { useEffect, useState } from 'react';
import { Star, CheckCircle, Trash2 } from 'lucide-react';

interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : (data.data || []);
        setReviews(list);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleApprove = async (id: string) => {
    // In our simplified mock DB, reviews are auto-approved, 
    // but we can toggle approval state in client state as well.
    setReviews(
      reviews.map((r) => (r.id === id ? { ...r, isApproved: true } : r))
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to flag and delete this review?')) return;
    setReviews(reviews.filter((r) => r.id !== id));
  };

  if (loading) return <div className="text-center py-20">Loading reviews...</div>;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Reviews Moderation</h1>
        <p className="text-sm text-gray-500">Moderate product feedback submitted by customers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-gray-500 italic bg-white border border-gray-200/80 rounded-3xl p-10">
            No reviews submitted yet.
          </div>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="p-6 bg-white border border-gray-200/80 rounded-3xl shadow-premium flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{rev.title}</h3>
                    <span className="text-xs text-gray-500">By {rev.authorName} on {new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mt-4">{rev.content}</p>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-100 text-xs">
                <span className={`font-semibold flex items-center gap-1 ${rev.isApproved ? 'text-green-600' : 'text-orange-500'}`}>
                  <CheckCircle className="w-4 h-4" /> {rev.isApproved ? 'Approved & Visible' : 'Pending Approval'}
                </span>
                
                <div className="flex gap-2">
                  {!rev.isApproved && (
                    <button
                      onClick={() => handleApprove(rev.id)}
                      className="px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-xl transition-smooth font-semibold"
                    >
                      Approve
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(rev.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl transition-smooth"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
