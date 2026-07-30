"use client";

import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';
import { Trash2, ShoppingBag, Heart, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlistStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const [notification, setNotification] = useState<string | null>(null);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleMoveToCart = (item: any) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      sku: item.sku,
    });
    removeFromWishlist(item.id);
    triggerNotification(`Moved ${item.name} to Cart!`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center mx-auto mb-6 border border-border">
          <Heart className="w-10 h-10 text-gray-400" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-4">Your Wishlist is Empty</h1>
        <p className="text-gray-600 mb-8 max-w-sm mx-auto">
          Save items you love here to easily purchase or view them later.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth shadow-premium"
        >
          Explore Shop <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2">
          <span>{notification}</span>
        </div>
      )}

      <h1 className="text-4xl font-serif font-bold text-gray-900 mb-10">Your Wishlist</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-premium group transition-smooth hover:-translate-y-1"
          >
            <div className="h-64 bg-gray-50 relative flex items-center justify-center">
              <span className="text-xs text-gray-400 font-serif">Knitwear Details</span>
              <button
                onClick={() => removeFromWishlist(item.id)}
                className="absolute top-4 right-4 p-3 rounded-full bg-white text-red-500 hover:bg-red-50 transition-smooth shadow-premium border border-gray-100"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <h3 className="font-serif font-bold text-xl text-gray-900 mt-2 mb-2">
                {item.name}
              </h3>
              <div className="text-2xl font-bold text-gray-900 mb-6">
                Rs. {item.price.toLocaleString()}
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleMoveToCart(item)}
                  className="flex-grow bg-gray-900 text-white rounded-full py-3 font-semibold hover:bg-primary transition-smooth flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingBag className="w-4 h-4" /> Move to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
