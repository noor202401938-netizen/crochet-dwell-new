"use client";

import { useState } from 'react';
import ScrollReveal from '@/components/ScrollReveal';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <section className="py-24 bg-background relative">
      <ScrollReveal animation="fade-up" className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Join Our Community</h2>
        <div className="flex items-center justify-center gap-2 mb-6 text-accent">
          <div className="w-8 h-[1px] bg-current" />
          <span className="text-xs">♡</span>
          <div className="w-8 h-[1px] bg-current" />
        </div>
        <p className="text-gray-750 mb-8 max-w-xl mx-auto font-light text-sm">
          Get exclusive updates on new collections, behind-the-scenes content, and special discounts.
        </p>
        {subscribed ? (
          <div className="bg-[#FAF2E6] border border-accent/20 text-[#0E2147] p-4 rounded-full inline-block text-sm font-semibold tracking-wide">
            ✓ Thanks for joining! Check your email for a special 10% discount.
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="px-6 py-4 bg-card border border-border rounded-full focus:outline-none focus:border-primary flex-grow text-foreground text-sm placeholder-gray-500/70"
              required
            />
            <button
              type="submit"
              className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/90 transition-smooth text-sm shadow-premium"
            >
              Subscribe Now
            </button>
          </form>
        )}
      </ScrollReveal>
    </section>
  );
}
