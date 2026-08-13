import { Sparkles, Heart, Star, ShieldCheck, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-24">
      {/* Hero Header Section (Split screen) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left text editorial */}
        <div className="lg:col-span-7 space-y-6">
          <div className="text-xs text-gray-500 font-light flex items-center gap-2">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-accent font-semibold">About Us</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-serif font-light text-[#0E2147] mb-6 leading-tight">
            Made with Love,<br />
            Made for You <span className="text-accent font-light">♡</span>
          </h1>
          
          <p className="text-base text-gray-800 leading-relaxed font-light max-w-xl">
            At Crochet Dwell, we believe that handmade items carry warmth, love, and memories. Every piece we create is a reflection of our passion for crochet and jewelry. We slow down the fashion process to craft items that are truly unique and special.
          </p>
        </div>

        {/* Right close-up image */}
        <div className="lg:col-span-5 w-full aspect-[4/3] rounded-3xl overflow-hidden border border-border/30 shadow-premium relative">
          <img 
            src="/images/about_us_process.png" 
            alt="Artisans Crafting Process" 
            loading="eager"
            decoding="async"
            width={500}
            height={375}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Narrative Section & Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 py-12 border-y border-border/20">
        {/* Story details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <h2 id="our-story" className="text-2xl font-serif font-bold text-[#0E2147] scroll-mt-24">Our Story</h2>
            <p className="text-sm text-gray-700 leading-relaxed font-light">
              Crochet Dwell began with a simple love for creating beautiful things by hand. What started as a hobby soon grew into a dream of sharing handmade pieces that bring joy to others. Today, every item in our shop is handcrafted with care, using high-quality materials and thoughtful designs.
            </p>
          </div>

          {/* Inline circular trust indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center border border-accent/15">
                <Heart className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0E2147]">Handmade with Care</span>
            </div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center border border-accent/15">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0E2147]">Quality Materials</span>
            </div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center border border-accent/15">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0E2147]">Unique Designs</span>
            </div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center border border-accent/15">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0E2147]">Made with Love</span>
            </div>
          </div>
        </div>
        
        {/* Right metrics container */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-8 bg-[#FAF2E6] border border-[#0E2147]/5 p-8 rounded-3xl">
          <div className="text-center pb-6 border-b border-[#0E2147]/10">
            <span className="block text-4xl font-serif font-light text-[#0E2147] mb-1.5">500+</span>
            <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Happy Customers</span>
          </div>
          <div className="text-center pb-6 border-b border-[#0E2147]/10">
            <span className="block text-4xl font-serif font-light text-[#0E2147] mb-1.5">1000+</span>
            <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Pieces Handmade</span>
          </div>
          <div className="text-center">
            <span className="block text-4xl font-serif font-light text-[#0E2147] mb-1.5 flex items-center justify-center gap-1">
              5 <Star className="w-6 h-6 fill-accent text-accent mt-1" />
            </span>
            <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Customer Rating</span>
          </div>
        </div>
      </div>

      {/* Thank you supporting callout banner */}
      <div className="bg-[#D0D1E6]/40 text-[#0E2147] rounded-3xl py-12 px-6 text-center border border-[#0E2147]/5">
        <p className="font-serif italic text-lg md:text-xl tracking-wide max-w-2xl mx-auto leading-relaxed">
          Thank you for supporting our small business and being a part of our journey. <span className="text-accent not-italic font-light">♡</span>
        </p>
        <div className="mt-8 flex gap-4 justify-center">
          <Link
            href="/shop"
            className="px-8 py-3.5 bg-primary text-[#F9EADA] hover:bg-primary/95 rounded-full font-semibold transition-smooth text-xs tracking-wider uppercase shadow-sm"
          >
            Explore Our Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
