"use client";

import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { Sparkles, ShoppingBag, Heart, Star, CheckCircle, Package, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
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

export default function Home() {
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const wishlistItems = useWishlistStore((state) => state.items);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => setProducts(data.slice(0, 3)))
      .catch((err) => console.error(err));
  }, []);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      triggerNotification('✓ Thanks for joining! Check your email for a special 10% discount.');
    }
  };

  return (
    <main className="relative min-h-screen">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background py-12 md:py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-16 items-center min-h-[75vh]">
          {/* Left Editorial Copy */}
          <ScrollReveal animation="fade-up" delay={150} className="w-full">
            <div className="flex flex-col items-start text-left max-w-xl md:-mt-24">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6 border border-primary/20 tracking-wider uppercase font-serif">
                <Sparkles className="w-3.5 h-3.5" /> Handmade with Love
              </div>
              <h1 className="text-5xl md:text-7xl font-serif font-light text-foreground leading-[1.1] tracking-tight mb-6">
                Artisan <br />
                <span className="font-normal italic">Crochet & Beaded</span> <br />
                Jewelry
              </h1>
              <p className="text-lg text-gray-800 mb-8 font-light leading-relaxed">
                Discover unique, timeless pieces handcrafted with love. Every creation tells a story of patience, passion, and traditional slow fashion.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link 
                  href="/shop" 
                  className="px-8 py-4 bg-primary text-primary-foreground hover:bg-[#734f33] rounded-full font-semibold tracking-wide text-sm transition-smooth shadow-premium flex items-center justify-center gap-2 group"
                >
                  Shop Collection <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  href="/contact?category=custom_order" 
                  className="px-8 py-4 bg-transparent text-foreground hover:bg-[#FAF5EF] hover:border-primary border border-border rounded-full font-semibold tracking-wide text-sm transition-smooth flex items-center justify-center"
                >
                  Request Custom Order
                </Link>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Showcase Image */}
          <ScrollReveal animation="fade-in" duration={900} delay={300} className="w-full">
            <div className="relative w-full max-w-md mx-auto md:max-w-none">
              <div className="absolute inset-0 bg-[#EBE5DC] rounded-3xl translate-x-4 translate-y-4 -z-10" />
              <img 
                src="/images/hero_crochet_collection.png" 
                alt="Handcrafted Crochet Collection" 
                className="w-full h-auto object-cover aspect-[4/5] rounded-3xl shadow-premium border border-border transition-smooth hover:scale-[1.01]"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Why Choose Crochet Dwell?</h2>
              <div className="w-12 h-[1px] bg-primary mx-auto mb-4" />
              <p className="text-gray-800 font-light">The difference lies in the hands that create.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <ScrollReveal animation="fade-up" delay={0}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-serif font-medium text-foreground mb-3">Handmade Quality</h3>
                <p className="text-sm text-gray-800 leading-relaxed font-light">
                  Every item is carefully crafted by hand, ensuring unique quality and attention to detail. No two pieces are exactly the same.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="fade-up" delay={100}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <Package className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-serif font-medium text-foreground mb-3">Finest Materials</h3>
                <p className="text-sm text-gray-800 leading-relaxed font-light">
                  We source high-quality yarns and materials to create pieces that last for years, not months. Your piece is an investment.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="fade-up" delay={200}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-serif font-medium text-foreground mb-3">Local Artistry</h3>
                <p className="text-sm text-gray-800 leading-relaxed font-light">
                  Based in Faisalabad, Pakistan, we are proud to support local craftsmanship and sustainable slow fashion.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="fade-up" delay={300}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-serif font-medium text-foreground mb-3">Real-Time Tracking</h3>
                <p className="text-sm text-gray-800 leading-relaxed font-light">
                  Track every step of your delivery. Standard delivery within 3-5 days across Pakistan.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Featured Products / New Arrivals */}
      <section className="py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">New Arrivals</h2>
              <div className="w-12 h-[1px] bg-primary mx-auto mb-4" />
              <p className="text-gray-600 font-light text-sm">Our latest handcrafted artisan creations.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {products.map((prod, index) => {
              const isWish = wishlistItems.some((w) => w.id === prod.id);
              return (
                <ScrollReveal key={prod.id} animation="fade-up" delay={index * 150}>
                  <div className="group flex flex-col items-center text-center">
                    <div className="w-full aspect-[4/5] bg-[#EBEBEB] rounded-2xl relative overflow-hidden mb-6 border border-border/20 transition-smooth group-hover:scale-[1.01]">
                      <img 
                        src={prod.image} 
                        alt={prod.name} 
                        className="w-full h-full object-cover"
                      />
                      <button 
                        onClick={() => {
                          addToWishlist(prod);
                          triggerNotification(`Added ${prod.name} to Wishlist!`);
                        }}
                        className={`absolute top-4 right-4 p-2.5 rounded-full shadow-premium border transition-smooth ${isWish ? 'bg-primary text-white border-primary' : 'bg-white/85 backdrop-blur-sm text-gray-500 hover:text-primary border-border/40 hover:bg-white'}`}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <span className="text-[11px] font-semibold text-primary uppercase tracking-[0.2em] font-serif mb-2">{prod.category}</span>
                    <h3 className="font-serif text-lg text-foreground mb-1 group-hover:text-primary transition-smooth">
                      <Link href={`/shop/${prod.slug}`}>
                        {prod.name}
                      </Link>
                    </h3>
                    <span className="text-sm font-medium text-gray-600">Rs. {prod.price.toLocaleString()}</span>
                    
                    <button 
                      onClick={() => {
                        addToCart({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, sku: prod.sku });
                        triggerNotification(`Added ${prod.name} to Cart!`);
                      }}
                      className="mt-4 px-6 py-2.5 border border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary rounded-full font-semibold text-xs tracking-wider uppercase transition-smooth flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                    </button>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category Section / Shop by Category */}
      <section className="py-24 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Shop by Category</h2>
              <div className="w-12 h-[1px] bg-primary mx-auto mb-4" />
              <p className="text-gray-700 font-light text-sm">Explore our collections of unique accessories.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Category: Bags */}
            <ScrollReveal animation="fade-up" delay={0}>
              <Link href="/shop?category=Bags" className="group flex flex-col items-center text-center">
                <div className="w-full aspect-[4/5] bg-[#EBEBEB] rounded-2xl overflow-hidden mb-6 border border-border/20 transition-smooth group-hover:scale-[1.01]">
                  <img 
                    src="/images/category_sacs.png" 
                    alt="Crochet Bags" 
                    className="w-full h-full object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-xl font-normal text-foreground group-hover:text-primary transition-smooth">
                  Bags
                </h3>
              </Link>
            </ScrollReveal>

            {/* Category: Scarves */}
            <ScrollReveal animation="fade-up" delay={150}>
              <Link href="/shop?category=Scarves" className="group flex flex-col items-center text-center">
                <div className="w-full aspect-[4/5] bg-[#EBEBEB] rounded-2xl overflow-hidden mb-6 border border-border/20 transition-smooth group-hover:scale-[1.01]">
                  <img 
                    src="/images/category_scarf.png" 
                    alt="Crochet Scarves" 
                    className="w-full h-full object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-xl font-normal text-foreground group-hover:text-primary transition-smooth">
                  Scarves
                </h3>
              </Link>
            </ScrollReveal>

            {/* Category: Accessories */}
            <ScrollReveal animation="fade-up" delay={300}>
              <Link href="/shop?category=Headbands" className="group flex flex-col items-center text-center">
                <div className="w-full aspect-[4/5] bg-[#EBEBEB] rounded-2xl overflow-hidden mb-6 border border-border/20 transition-smooth group-hover:scale-[1.01]">
                  <img 
                    src="/images/category_headband.png" 
                    alt="Crochet Headbands" 
                    className="w-full h-full object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-xl font-normal text-foreground group-hover:text-primary transition-smooth">
                  Headbands
                </h3>
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </section>      {/* Social Proof */}
      <section className="py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Loved by Our Community</h2>
              <div className="w-12 h-[1px] bg-primary mx-auto mb-4" />
              <p className="text-gray-600 font-light">Hear from our delighted customers across the country.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <ScrollReveal animation="fade-up" delay={0}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-primary text-primary" />)}
                </div>
                <p className="text-gray-700 italic mb-6 leading-relaxed font-light text-sm">
                  "I ordered a blanket for my daughter and it is absolutely stunning! The quality is amazing and it arrived so quickly. Highly recommend!"
                </p>
                <h4 className="font-serif font-medium text-foreground text-sm">— Amina K., Lahore</h4>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="fade-up" delay={150}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-primary text-primary" />)}
                </div>
                <p className="text-gray-700 italic mb-6 leading-relaxed font-light text-sm">
                  "As someone who appreciates handmade crafts, this is exactly what I was looking for. Every detail is perfect. Will definitely order again!"
                </p>
                <h4 className="font-serif font-medium text-foreground text-sm">— Fatima M., Karachi</h4>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="fade-up" delay={300}>
              <div className="p-8 bg-card rounded-2xl border border-border transition-smooth hover:scale-[1.01] hover:shadow-premium h-full">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-primary text-primary" />)}
                </div>
                <p className="text-gray-700 italic mb-6 leading-relaxed font-light text-sm">
                  "Perfect gift for my sister. She wore the crochet jewelry to work and got so many compliments. Thank you for the beautiful craftsmanship!"
                </p>
                <h4 className="font-serif font-medium text-foreground text-sm">— Saad A., Islamabad</h4>
              </div>
            </ScrollReveal>
          </div>
          <ScrollReveal animation="fade-in" duration={900}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center bg-card border border-border py-12 rounded-3xl px-6">
              <div>
                <span className="block text-4xl font-serif font-light text-primary mb-2">1,200+</span>
                <span className="text-xs text-gray-650 uppercase tracking-widest font-serif">Happy Customers</span>
              </div>
              <div>
                <span className="block text-4xl font-serif font-light text-primary mb-2">4,500+</span>
                <span className="text-xs text-gray-650 uppercase tracking-widest font-serif">5-Star Reviews</span>
              </div>
              <div>
                <span className="block text-4xl font-serif font-light text-primary mb-2">2,000+</span>
                <span className="text-xs text-gray-650 uppercase tracking-widest font-serif">Unique Pieces</span>
              </div>
              <div>
                <span className="block text-4xl font-serif font-light text-primary mb-2">15+</span>
                <span className="text-xs text-gray-650 uppercase tracking-widest font-serif">Countries Shipped</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Why Handmade Section */}
      <section className="py-24 bg-card overflow-hidden relative border-b border-border">
        <ScrollReveal animation="fade-up" className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-6">The magic of handmade</h2>
          <div className="w-12 h-[1px] bg-primary mx-auto mb-6" />
          <p className="text-base md:text-lg text-gray-700 leading-relaxed mb-8 max-w-3xl mx-auto font-light">
            In a world of fast fashion and mass production, handmade pieces stand apart. They carry the artisan's passion, patience, and skill. When you choose handmade, you're not just buying a product—you're supporting a craft that's been passed down through generations.
          </p>
          <div className="inline-block px-6 py-3 border border-primary text-primary font-medium rounded-full font-serif text-sm">
            Every piece from Crochet Dwell is a small masterpiece.
          </div>
        </ScrollReveal>
      </section>

      {/* Newsletter Signup */}
      <section className="py-24 bg-background relative">
        <ScrollReveal animation="fade-up" className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Join Our Community</h2>
          <div className="w-12 h-[1px] bg-primary mx-auto mb-6" />
          <p className="text-gray-700 mb-8 max-w-xl mx-auto font-light text-sm">
            Get exclusive updates on new collections, behind-the-scenes content, and special discounts.
          </p>
          {subscribed ? (
            <div className="bg-primary/10 border border-primary/20 text-primary p-4 rounded-xl inline-block text-sm">
              ✓ Thanks for joining! Check your email for a special 10% discount.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address" 
                className="px-6 py-4 bg-card border border-border rounded-full focus:outline-none focus:border-primary flex-grow text-foreground text-sm"
                required
              />
              <button 
                type="submit" 
                className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-[#734f33] transition-smooth text-sm"
              >
                Subscribe Now
              </button>
            </form>
          )}
        </ScrollReveal>
      </section>
    </main>
  );
}
