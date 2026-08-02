"use client";

import { useEffect, useState, use } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { Star, ShoppingBag, Heart, Check, RefreshCw, Truck, ArrowLeft, MessageSquare, Clock, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import JsonLd from '@/components/JsonLd';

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

interface MiniProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  sku: string;
}

const RECENTLY_VIEWED_KEY = 'crochet_dwell_recently_viewed';

function saveToRecentlyViewed(product: MiniProduct) {
  try {
    const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const existing: MiniProduct[] = stored ? JSON.parse(stored) : [];
    const filtered = existing.filter((p) => p.slug !== product.slug);
    const updated = [product, ...filtered].slice(0, 8);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  } catch {}
}

function getRecentlyViewed(excludeSlug: string): MiniProduct[] {
  try {
    const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const existing: MiniProduct[] = stored ? JSON.parse(stored) : [];
    return existing.filter((p) => p.slug !== excludeSlug).slice(0, 4);
  } catch {
    return [];
  }
}

export default function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const wishlistItems = useWishlistStore((state) => state.items);

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similarProducts, setSimilarProducts] = useState<MiniProduct[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<MiniProduct[]>([]);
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
    setLoading(true);
    fetch(`/api/products/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        const p = data.product;
        setProduct(p);
        setReviews(data.reviews);
        setLoading(false);

        // Save to recently viewed
        if (p) {
          saveToRecentlyViewed({
            id: p.id, name: p.name, slug: p.slug,
            price: p.price, image: p.image, category: p.category,
            rating: p.rating, sku: p.sku,
          });
          setRecentlyViewed(getRecentlyViewed(p.slug));
        }

        // Fetch similar products
        if (p?.category) {
          fetch(`/api/products/similar?category=${encodeURIComponent(p.category)}&exclude=${p.slug}&limit=4`)
            .then((r) => r.json())
            .then((sim) => setSimilarProducts(Array.isArray(sim) ? sim : []))
            .catch(() => {});
        }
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

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.image.startsWith('http') ? [product.image] : [`https://crochetdwell.vercel.app${product.image}`],
    "description": product.description,
    "sku": product.sku,
    "brand": {
      "@type": "Brand",
      "name": "Crochet Dwell"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://crochetdwell.vercel.app/shop/${product.slug}`,
      "priceCurrency": "PKR",
      "price": product.price,
      "priceValidUntil": "2027-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": product.stockQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": product.price >= 5000 ? 0 : 300,
          "currency": "PKR"
        },
        "shippingDestination": {
          "@type": "DefinedRegion",
          "addressCountry": "PK"
        }
      }
    },
    "aggregateRating": product.reviewsCount > 0 ? {
      "@type": "AggregateRating",
      "ratingValue": product.rating,
      "reviewCount": product.reviewsCount
    } : undefined
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <JsonLd data={productSchema} />
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-55 bg-foreground text-background px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-border/20 animate-slide-up">
          <Check className="w-5 h-5 text-accent" />
          <span className="text-sm font-semibold tracking-wide">{notification}</span>
        </div>
      )}

      <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-primary mb-8 transition-smooth">
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* Product Images */}
        <div className="bg-card rounded-3xl h-[450px] md:h-[550px] flex items-center justify-center border border-border/30 relative overflow-hidden shadow-sm">
          <img 
            src={product.image} 
            alt={product.name} 
            loading="eager"
            fetchPriority="high"
            decoding="async"
            width={600}
            height={550}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-center">
          <span className="text-[10px] font-semibold text-accent uppercase tracking-widest mb-2 font-serif">{product.category}</span>
          <h1 className="text-3xl md:text-5xl font-serif font-light text-[#0E2147] mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(product.rating) ? 'fill-accent text-accent' : 'text-gray-200'}`} />
              ))}
            </div>
            <span className="text-xs font-bold text-gray-800">{product.rating}</span>
            <span className="text-[10px] text-gray-500 font-light">({product.reviewsCount} reviews)</span>
          </div>

          <div className="text-2xl font-bold text-foreground mb-6">Rs. {product.price.toLocaleString()}</div>

          <p className="text-gray-800 font-light leading-relaxed mb-8 text-sm">{product.description}</p>

          {/* Quantity and Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex items-center border border-border/30 rounded-full bg-card px-4 py-2 w-fit">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="btn-qty text-gray-500 font-bold px-2 hover:text-gray-900">-</button>
              <span className="px-4 font-semibold text-gray-800">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="btn-qty text-gray-500 font-bold px-2 hover:text-gray-900">+</button>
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
              className="btn-lift btn-ripple flex-grow bg-primary text-primary-foreground rounded-full py-3.5 px-8 font-semibold hover:bg-primary/95 transition-smooth flex items-center justify-center gap-2 shadow-sm text-sm"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>

            <button
              onClick={() => {
                addToWishlist(product);
                triggerNotification(`Added ${product.name} to Wishlist!`);
              }}
              className={`p-3 rounded-full border border-border/30 transition-smooth ${
                isWish
                  ? 'bg-accent text-white border-accent animate-heartbeat'
                  : 'bg-white text-gray-400 hover:text-accent hover:scale-105'
              }`}
            >
              <Heart className="w-5 h-5 fill-current" />
            </button>
          </div>

          {/* Delivery & Security Badges */}
          <div className="border-t border-border/25 pt-6 space-y-3">
            <div className="flex items-center gap-3 text-xs text-gray-600">
              <Truck className="w-4 h-4 text-accent shrink-0" />
              <span>Standard delivery Rs. 300 (3-5 days across Pakistan). Free above Rs. 5,000.</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-600">
              <RefreshCw className="w-4 h-4 text-accent shrink-0" />
              <span>Secure Checkout via Stripe, JazzCash, or Easypaisa.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Craft Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 py-12 border-y border-border/25">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#0E2147] mb-6">Product Specifications</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <dt className="text-gray-500 font-bold uppercase tracking-wider">Material</dt>
              <dd className="text-gray-800 font-medium mt-1">{product.material}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-bold uppercase tracking-wider">Dimensions</dt>
              <dd className="text-gray-800 font-medium mt-1">{product.dimensions}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-bold uppercase tracking-wider">Care Instructions</dt>
              <dd className="text-gray-800 font-medium mt-1">{product.careInstructions}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-bold uppercase tracking-wider">SKU</dt>
              <dd className="text-gray-800 font-medium mt-1">{product.sku}</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2 className="text-xl font-serif font-bold text-[#0E2147] mb-6">The Magic of Handmade</h2>
          <p className="text-gray-850 leading-relaxed font-light text-sm">
            {product.longDescription}
          </p>
        </div>
      </div>

      {/* Review Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Side: Summary and Form */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-serif font-bold text-[#0E2147] mb-6">Customer Reviews</h2>
          
          <div className="bg-card p-6 rounded-3xl border border-border/30 mb-8 text-center">
            <div className="text-5xl font-bold text-foreground mb-2">{product.rating}</div>
            <div className="flex justify-center gap-0.5 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-accent text-accent' : 'text-gray-200'}`} />
              ))}
            </div>
            <div className="text-xs text-gray-500">Based on {reviews.length} reviews</div>
          </div>

          {/* Write a review */}
          <div className="bg-card p-6 rounded-3xl border border-border/30">
            <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-accent" /> Leave a Review
            </h3>
            
            {reviewSuccess ? (
              <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl text-xs font-semibold">
                ✓ Review submitted successfully! Thank you for your feedback.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    required
                    placeholder="Jane Doe"
                    className="w-full bg-background border border-border/30 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setReviewerRating(val)}
                        className="text-gray-300 hover:text-accent focus:outline-none transition-transform hover:scale-125 active:scale-110"
                      >
                        <Star className={`w-5 h-5 ${val <= reviewRating ? 'fill-accent text-accent' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Review Title</label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    required
                    placeholder="Amazing Quality!"
                    className="w-full bg-background border border-border/30 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Feedback</label>
                  <textarea
                    rows={3}
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    placeholder="Tell us what you love..."
                    className="w-full bg-background border border-border/30 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-lift w-full bg-primary hover:bg-primary/95 text-primary-foreground rounded-full py-3 text-xs font-semibold transition-smooth disabled:opacity-50 tracking-wider uppercase"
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
            <div className="text-center py-12 text-gray-500 bg-card rounded-3xl border border-dashed border-border/30 text-xs font-light">
              No reviews yet for this product. Be the first to review!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="p-6 bg-card border border-border/30 rounded-3xl shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-serif font-bold text-foreground text-base">{rev.title}</h4>
                    <span className="text-[10px] text-gray-500 font-light">By {rev.authorName} on {new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-accent text-accent' : 'text-gray-200'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-750 leading-relaxed font-light mt-2">{rev.content}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <div className="mt-24 pt-12 border-t border-border/25">
          <div className="flex items-center gap-3 mb-10">
            <Sparkles className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif font-bold text-[#0E2147]">You Might Also Like</h2>
            <div className="flex-grow h-[1px] bg-border/30 ml-2" />
            <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="text-xs font-semibold text-accent hover:underline uppercase tracking-wider shrink-0">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similarProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => router.push(`/shop/${prod.slug}`)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="w-full aspect-square bg-card rounded-2xl overflow-hidden border border-border/30 mb-3 shadow-sm transition-smooth group-hover:shadow-premium group-hover:scale-[1.02] relative">
                  <img src={prod.image} alt={prod.name} loading="lazy" decoding="async" width={280} height={280} className="w-full h-full object-cover transition-smooth group-hover:scale-105" />
                </div>
                <span className="text-[10px] font-semibold text-accent uppercase tracking-widest mb-1">{prod.category}</span>
                <h4 className="font-serif font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-smooth leading-snug">{prod.name}</h4>
                <div className="flex items-center justify-between mt-auto pt-2">
                  <span className="text-sm font-semibold text-foreground/80">Rs. {prod.price.toLocaleString()}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, sku: prod.sku });
                      triggerNotification(`Added ${prod.name} to Cart!`);
                    }}
                    className="p-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="mt-16 pt-12 border-t border-border/25">
          <div className="flex items-center gap-3 mb-10">
            <Clock className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif font-bold text-[#0E2147]">Recently Viewed</h2>
            <div className="flex-grow h-[1px] bg-border/30 ml-2" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recentlyViewed.map((prod) => (
              <div
                key={prod.id}
                onClick={() => router.push(`/shop/${prod.slug}`)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="w-full aspect-square bg-card rounded-2xl overflow-hidden border border-border/30 mb-3 shadow-sm transition-smooth group-hover:shadow-premium group-hover:scale-[1.02]">
                  <img src={prod.image} alt={prod.name} loading="lazy" decoding="async" width={280} height={280} className="w-full h-full object-cover transition-smooth group-hover:scale-105" />
                </div>
                <span className="text-[10px] font-semibold text-accent uppercase tracking-widest mb-1">{prod.category}</span>
                <h4 className="font-serif font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-smooth leading-snug">{prod.name}</h4>
                <span className="text-sm font-semibold text-foreground/80">Rs. {prod.price.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
