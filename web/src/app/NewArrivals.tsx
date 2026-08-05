"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { Sparkles, ShoppingBag, Heart, Star, ArrowRight } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewsCount: number;
  sku: string;
}

export default function NewArrivals({ products }: { products: Product[] }) {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const wishlistItems = useWishlistStore((state) => state.items);
  const [notification, setNotification] = useState<string | null>(null);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <section className="py-24 bg-background border-b border-border/50">
      {/* Toast Notification */}
      {notification && (
        <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-55 bg-foreground text-background px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-border/20 animate-slide-up">
          <Sparkles className="w-5 h-5 text-accent" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-wide">{notification}</span>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal animation="fade-up">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.25em] text-accent bg-accent/10 px-4 py-1.5 rounded-full mb-4 border border-accent/20">
              ✦ Just Arrived
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">New Arrivals</h2>
            <div className="flex items-center justify-center gap-2 mb-4 text-accent">
              <div className="w-8 h-[1px] bg-current" />
              <span className="text-xs">♡</span>
              <div className="w-8 h-[1px] bg-current" />
            </div>
            <p className="text-gray-750 font-light text-sm">Fresh handcrafted pieces — straight from the maker&apos;s hands to yours.</p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((prod, index) => {
            const isWish = wishlistItems.some((w) => w.id === prod.id);
            return (
              <ScrollReveal key={prod.id} animation="fade-up" delay={index * 100}>
                <div className="group flex flex-col">
                  <div className="w-full aspect-[4/5] bg-card rounded-2xl relative overflow-hidden mb-4 border border-border/30 shadow-sm transition-smooth group-hover:scale-[1.01] hover:shadow-premium">
                    <Image
                      src={prod.image}
                      alt={prod.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover cursor-pointer transition-smooth group-hover:scale-105"
                      onClick={() => router.push(`/shop/${prod.slug}`)}
                    />
                    {/* NEW badge */}
                    <span className="absolute top-3 left-3 bg-accent text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
                      NEW
                    </span>
                    <button
                      aria-label={`Add ${prod.name} to wishlist`}
                      onClick={() => {
                        addToWishlist(prod);
                        triggerNotification(`Added ${prod.name} to Wishlist!`);
                      }}
                      className={`absolute top-3 right-3 z-10 p-2.5 rounded-full shadow-md transition-smooth border-none ${
                        isWish ? 'bg-accent text-white' : 'bg-white text-gray-400 hover:text-accent hover:scale-105'
                      }`}
                    >
                      <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="text-[11px] font-semibold text-accent uppercase tracking-[0.2em] font-serif mb-1">{prod.category}</span>
                  <h3 className="font-serif text-base font-bold text-foreground mb-1 group-hover:text-primary transition-smooth">
                    <Link href={`/shop/${prod.slug}`}>{prod.name}</Link>
                  </h3>
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < Math.round(prod.rating) ? 'fill-accent text-accent' : 'text-gray-200'}`} />
                    ))}
                    <span className="text-[10px] text-gray-500 ml-1">({prod.reviewsCount})</span>
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-sm font-semibold text-foreground/80">Rs. {prod.price.toLocaleString()}</span>
                    <button
                      onClick={() => {
                        addToCart({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, sku: prod.sku });
                        triggerNotification(`Added ${prod.name} to Cart!`);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-full font-semibold text-xs tracking-wider uppercase transition-smooth shadow-sm"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* View All CTA */}
        <ScrollReveal animation="fade-up" delay={200}>
          <div className="text-center mt-14">
            <Link
              href="/shop"
              className="btn-lift inline-flex items-center gap-2 px-10 py-4 border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-full font-semibold text-sm tracking-wide transition-smooth group"
            >
              View All New Arrivals <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
