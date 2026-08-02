"use client";

import Link from 'next/link';
import { Calendar, ArrowRight, Send } from 'lucide-react';

const BLOG_POSTS = [
  {
    id: '1',
    title: '5 Crochet Gifts Ideas for Every Occasion',
    excerpt: 'Finding the perfect gift can be tough, but handmade crochet items are always a hit. Here are five of our favorite gift ideas...',
    image: '/images/ref_blog1.png',
    date: 'May 10, 2026',
    slug: '5-crochet-gifts-ideas'
  },
  {
    id: '2',
    title: 'How to Care for Your Crochet Items',
    excerpt: 'Handmade crochet items require a little extra love to keep them looking their best. Learn how to wash, dry, and store your pieces...',
    image: '/images/ref_blog2.png',
    date: 'May 3, 2026',
    slug: 'how-to-care-for-crochet'
  },
  {
    id: '3',
    title: 'The Meaning Behind Our Jewelry Designs',
    excerpt: 'Every piece of jewelry we craft tells a story. From bead selection to final knots, discover the inspirations and meanings behind our collections...',
    image: '/images/ref_blog3.png',
    date: 'Apr 25, 2026',
    slug: 'meaning-behind-jewelry-designs'
  }
];

export default function Blog() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-16">
      {/* Page Header */}
      <div className="mb-10 text-center lg:text-left">
        <h1 className="text-4xl md:text-5xl font-serif font-light text-[#0E2147] mb-2">Our Blog</h1>
        <div className="text-xs text-gray-500 font-light flex items-center justify-center lg:justify-start gap-2">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <span className="text-accent font-semibold">Blog</span>
        </div>
      </div>

      {/* Blog Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {BLOG_POSTS.map((post) => (
          <article 
            key={post.id} 
            className="bg-card border border-border/30 rounded-3xl overflow-hidden shadow-sm group flex flex-col h-full hover:shadow-premium transition-smooth"
          >
            {/* Image Container */}
            <div className="h-60 overflow-hidden relative border-b border-border/20">
              <img 
                src={post.image} 
                alt={post.title} 
                loading="lazy"
                decoding="async"
                width={380}
                height={240}
                className="w-full h-full object-cover transition-smooth group-hover:scale-105"
              />
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow space-y-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-accent uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                <span>{post.date}</span>
              </div>

              <h2 className="font-serif font-bold text-lg text-foreground group-hover:text-primary transition-smooth line-clamp-2 leading-snug">
                {post.title}
              </h2>

              <p className="text-xs text-gray-755 leading-relaxed font-light line-clamp-3">
                {post.excerpt}
              </p>

              <div className="pt-2 mt-auto">
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-xs font-semibold text-[#0E2147] hover:text-[#9C7BA4] transition-smooth flex items-center gap-1"
                >
                  Read More <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Newsletter signup container */}
      <div className="bg-[#FAF2E6] border border-[#0E2147]/5 p-10 md:p-14 rounded-3xl shadow-sm mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5 space-y-4">
          <h2 className="text-2xl md:text-3xl font-serif font-light text-[#0E2147]">Subscribe to Our Newsletter</h2>
          <p className="text-xs text-gray-650 font-light max-w-sm">
            Get updates on new collections, blog posts, and special promotions.
          </p>
          <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed!'); }} className="flex items-center bg-[#FFFFFF] rounded-full overflow-hidden border border-[#0E2147]/10 p-1 w-full max-w-md">
            <input
              type="email"
              placeholder="Enter your email address"
              className="px-4 py-2 bg-transparent text-[#0E2147] text-xs focus:outline-none flex-grow placeholder-gray-450"
              required
              aria-label="Email address for newsletter"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="bg-[#0E2147] hover:bg-[#0E2147]/90 text-[#F9EADA] p-2.5 rounded-full transition-smooth flex items-center justify-center shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
        <div className="md:col-span-7 h-48 rounded-2xl overflow-hidden border border-[#0E2147]/10 relative shadow-sm">
          <img 
            src="/images/ref_blog_newsletter.png" 
            alt="Subscribe Crochet Yarn ball" 
            loading="lazy"
            decoding="async"
            width={700}
            height={200}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
