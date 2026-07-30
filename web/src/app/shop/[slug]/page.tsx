"use client";

import { useEffect, useState, use } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { Star, ShoppingBag, Heart, Check, RefreshCw, Truck, ArrowLeft, MessageSquare } from 'lucide-react';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  price: number;
  stockQuantity: number;
  sku: string;
  image: string;
  category: string;
  rating: number;
  reviewsCount: number;
  material: string;
  dimensions: string;
  careInstructions: string;
}

interface Review {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
}

export default function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const wishlistItems = useWishlistStore((state) => state.items);

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review Form
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewerRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setProduct(data.product);
        setReviews(data.reviews);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [slug]);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          authorName: reviewerName,
          rating: reviewRating,
          title: reviewTitle,
          content: reviewContent,
        }),
      });

      if (res.ok) {
        const newRev = await res.json();
        setReviews([newRev, ...reviews]);
        setReviewSuccess(true);
        setReviewerName('');
        setReviewTitle('');
        setReviewContent('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading product details...</div>;
  if (!product) return <div className="text-center py-20">Product not found. <Link href="/shop" className="text-primary hover:underline">Go Back</Link></div>;

  const isWish = wishlistItems.some((w) => w.id === product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <Check className="w-5 h-5 text-green-400" />
          <span>{notification}</span>
        </div>
      )}

      <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-900 mb-8 transition-smooth">
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* Product Images */}
        <div className="bg-[#EBEBEB] rounded-3xl h-[450px] md:h-[550px] flex items-center justify-center border border-border/50 relative overflow-hidden">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-center">
          <span className="text-xs font-bold text-primary uppercase tracking-widest mb-2">{product.category}</span>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-gray-900 mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
              ))}
            </div>
            <span className="text-sm font-bold text-gray-900">{product.rating}</span>
            <span className="text-xs text-gray-500">({product.reviewsCount} reviews)</span>
          </div>

          <div className="text-3xl font-bold text-gray-900 mb-6">Rs. {product.price.toLocaleString()}</div>

          <p className="text-gray-700 leading-relaxed mb-8">{product.description}</p>

          {/* Quantity and Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex items-center border border-border rounded-full bg-card px-4 py-2 w-fit">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-gray-500 font-bold px-2 hover:text-gray-900">-</button>
              <span className="px-4 font-semibold text-gray-900">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="text-gray-500 font-bold px-2 hover:text-gray-900">+</button>
            </div>
            
            <button
              onClick={() => {
                addToCart({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  image: product.image,
                  sku: product.sku
                });
                triggerNotification(`Added ${product.name} to Cart!`);
              }}
              className="flex-grow bg-gray-900 text-white rounded-full py-3.5 px-8 font-semibold hover:bg-primary transition-smooth flex items-center justify-center gap-2 shadow-premium"
            >
              <ShoppingBag className="w-5 h-5" /> Add to Cart
            </button>

            <button
              onClick={() => {
                addToWishlist(product);
                triggerNotification(`Added ${product.name} to Wishlist!`);
              }}
              className={`p-3.5 rounded-full border border-border transition-smooth ${isWish ? 'bg-primary text-white' : 'bg-white text-gray-400 hover:text-primary'}`}
            >
              <Heart className="w-6 h-6 fill-current" />
            </button>
          </div>

          {/* Delivery & Security Badges */}
          <div className="border-t border-gray-150 pt-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Truck className="w-5 h-5 text-gray-400" />
              <span>Standard delivery Rs. 300 (3-5 days across Pakistan). Free above Rs. 5,000.</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <RefreshCw className="w-5 h-5 text-gray-400" />
              <span>Secure Checkout via Stripe, JazzCash, or Easypaisa.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Craft Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 py-12 border-y border-gray-200">
        <div>
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">Product Specifications</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-500 font-medium">Material</dt>
              <dd className="text-gray-900 font-semibold mt-1">{product.material}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Dimensions</dt>
              <dd className="text-gray-900 font-semibold mt-1">{product.dimensions}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Care Instructions</dt>
              <dd className="text-gray-900 font-semibold mt-1">{product.careInstructions}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">SKU</dt>
              <dd className="text-gray-900 font-semibold mt-1">{product.sku}</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">The Magic of Handmade</h2>
          <p className="text-gray-700 leading-relaxed">
            {product.longDescription}
          </p>
        </div>
      </div>

      {/* Review Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Side: Summary and Form */}
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">Customer Reviews</h2>
          
          <div className="bg-card p-6 rounded-3xl border border-border/50 mb-8 text-center">
            <div className="text-5xl font-bold text-gray-900 mb-2">{product.rating}</div>
            <div className="flex justify-center gap-0.5 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-5 h-5 ${i < Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
              ))}
            </div>
            <div className="text-xs text-gray-500">Based on {reviews.length} reviews</div>
          </div>

          {/* Write a review */}
          <div className="bg-white p-6 rounded-3xl border border-gray-150">
            <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-1">
              <MessageSquare className="w-5 h-5 text-primary" /> Leave a Review
            </h3>
            
            {reviewSuccess ? (
              <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl text-sm">
                ✓ Review submitted successfully! Thank you for your feedback.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    required
                    placeholder="Jane Doe"
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setReviewerRating(val)}
                        className="text-gray-300 hover:text-yellow-400 focus:outline-none"
                      >
                        <Star className={`w-6 h-6 ${val <= reviewRating ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Review Title</label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    required
                    placeholder="Amazing Quality!"
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Feedback</label>
                  <textarea
                    rows={3}
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    placeholder="Tell us what you love..."
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-gray-900 text-white rounded-full py-3 text-sm font-semibold hover:bg-primary transition-smooth disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Side: Reviews list */}
        <div className="lg:col-span-2 space-y-6">
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-gray-500 bg-card rounded-3xl border border-dashed border-border">
              No reviews yet for this product. Be the first to review!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="p-6 bg-card border border-border/30 rounded-3xl">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">{rev.title}</h4>
                    <span className="text-xs text-gray-500">By {rev.authorName} on {new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mt-2">{rev.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
