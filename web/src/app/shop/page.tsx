"use client";

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { Star, ShoppingBag, Heart, Search, SlidersHorizontal, Sparkles } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewsCount: number;
  sku: string;
}

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const wishlistItems = useWishlistStore((state) => state.items);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'default');
  const [notification, setNotification] = useState<string | null>(null);

  const categories = ['All', 'Bags', 'Scarves', 'Headbands', 'Jewelry', 'Accessories'];

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'All') query.set('category', selectedCategory);
    if (search) query.set('search', search);
    if (sortBy !== 'default') query.set('sort', sortBy);

    fetch(`/api/products?${query.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedCategory, search, sortBy]);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-2">Our Collection</h1>
        <p className="text-gray-600">Explore handcrafted crochet creations and artisan beaded jewelry.</p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center mb-10 pb-6 border-b border-gray-200">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items..."
            className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-2xl focus:outline-none focus:border-primary text-sm transition-smooth"
          />
        </div>

        {/* Sorting */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <SlidersHorizontal className="w-5 h-5 text-gray-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-card border border-border px-4 py-3 rounded-2xl text-sm focus:outline-none focus:border-primary transition-smooth w-full md:w-auto"
          >
            <option value="default">Default Sorting</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Category Sidebar */}
        <div className="w-full lg:w-64 shrink-0">
          <h2 className="text-lg font-bold text-gray-900 mb-4 font-serif">Categories</h2>
          <div className="flex flex-wrap lg:flex-col gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-3 rounded-xl text-sm font-medium text-left transition-smooth ${
                  selectedCategory === cat
                    ? 'bg-primary text-white shadow-premium'
                    : 'bg-card text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-grow">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse bg-card h-96 rounded-3xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
              <p className="text-gray-500 text-lg mb-4">No products found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setSortBy('default');
                }}
                className="px-6 py-2 bg-gray-950 text-white rounded-full font-semibold hover:bg-primary transition-smooth text-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {products.map((prod) => {
                const isWish = wishlistItems.some((w) => w.id === prod.id);
                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-premium group transition-smooth hover:-translate-y-1"
                  >
                    <div className="h-64 bg-[#EBEBEB] relative flex items-center justify-center overflow-hidden cursor-pointer" onClick={() => router.push(`/shop/${prod.slug}`)}>
                      <img 
                        src={prod.image} 
                        alt={prod.name} 
                        className="w-full h-full object-cover transition-smooth group-hover:scale-105"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToWishlist(prod);
                          triggerNotification(`Added ${prod.name} to Wishlist!`);
                        }}
                        className={`absolute top-4 right-4 p-2.5 rounded-full shadow-premium border transition-smooth ${
                          isWish
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white/80 backdrop-blur-sm text-gray-500 hover:text-primary border-border/40 hover:bg-white'
                        }`}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <div className="p-6">
                      <span className="text-xs font-semibold text-primary uppercase tracking-widest">
                        {prod.category}
                      </span>
                      <h3
                        onClick={() => router.push(`/shop/${prod.slug}`)}
                        className="font-serif font-bold text-lg text-gray-900 mt-2 mb-1 cursor-pointer hover:text-primary transition-smooth"
                      >
                        {prod.name}
                      </h3>
                      <div className="flex items-center gap-1 mb-4">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-bold text-gray-900">{prod.rating}</span>
                        <span className="text-xs text-gray-500">({prod.reviewsCount} reviews)</span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                        <span className="text-xl font-bold text-gray-900">Rs. {prod.price.toLocaleString()}</span>
                        <button
                          onClick={() => {
                            addToCart({
                              id: prod.id,
                              name: prod.name,
                              price: prod.price,
                              image: prod.image,
                              sku: prod.sku,
                            });
                            triggerNotification(`Added ${prod.name} to Cart!`);
                          }}
                          className="p-2.5 bg-gray-900 text-white rounded-full hover:bg-primary transition-smooth"
                        >
                          <ShoppingBag className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Shop() {
  return (
    <Suspense fallback={<div className="text-center py-20">Loading Shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
