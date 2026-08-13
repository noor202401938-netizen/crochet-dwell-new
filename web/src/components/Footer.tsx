"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('https://formspree.io/f/xbdnveog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email,
          _subject: 'Newsletter Subscription (Footer)',
        }),
      });
      if (res.ok) {
        setSuccess(true);
        setEmail('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1E1B4B] text-[#FAF6F0] mt-auto">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Col 1: Branding & Socials */}
        <div className="flex flex-col space-y-6">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.jpeg"
              alt="Crochet Dwell Logo"
              width={48}
              height={48}
              className="w-12 h-12 object-cover rounded-full border-2 border-white/20 shadow-md"
            />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-2xl font-bold tracking-widest text-[#FAF6F0] uppercase">Crochet Dwell</span>
              <span className="font-serif text-[9px] tracking-[0.25em] uppercase text-white/60 font-semibold mt-1.5">Handmade with Love</span>
            </div>
          </div>
          <p className="text-sm text-white/70 font-light leading-relaxed">
            Thank you for supporting handmade and small business. Every piece is crafted with patience and love to bring joy and beauty to your everyday.
          </p>
          <div className="flex space-x-4">
            <a href="https://www.instagram.com/crochet_dwell?utm_source=qr&igsh=MmlzYjU3c2FmbzB4" target="_blank" rel="noreferrer" aria-label="Follow us on Instagram" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-smooth border border-white/20">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
            </a>
            <a href="mailto:crochetdwell@gmail.com" aria-label="Email us" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-smooth border border-white/20">
              <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </a>
            <a 
              href="https://wa.me/923290201244" 
              target="_blank" 
              rel="noreferrer" 
              aria-label="Chat with us on WhatsApp" 
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-smooth border border-white/20"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.012 2c-5.506 0-9.988 4.482-9.988 9.988 0 1.761.46 3.473 1.332 4.978L2 22l5.233-1.372c1.447.789 3.076 1.205 4.773 1.205h.005c5.505 0 9.988-4.482 9.988-9.988 0-2.67-1.039-5.18-2.925-7.067C17.189 3.039 14.682 2 12.012 2zm5.727 14.18c-.246.69-1.2 1.27-1.654 1.34-.413.06-.953.08-1.547-.11-.366-.12-.83-.29-1.393-.53-2.39-1.01-3.92-3.44-4.04-3.6-.12-.16-.97-1.29-.97-2.47 0-1.18.62-1.76.84-2.01.23-.25.5-.31.66-.31h.47c.15 0 .36.01.52.39.17.39.59 1.43.64 1.54.05.11.08.24 0 .4-.08.16-.12.26-.24.4-.12.14-.26.31-.37.42-.12.12-.25.26-.11.51.14.25.64 1.05 1.38 1.71.95.84 1.74 1.11 1.99 1.23.25.12.39.1.53-.06.14-.16.62-.72.78-.97.16-.25.32-.21.54-.13.22.08 1.41.67 1.65.79.24.12.39.18.45.28.06.1.06.57-.18 1.26z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h3 className="text-[#FAF6F0] font-serif font-bold text-base mb-6">Quick Links</h3>
          <ul className="space-y-3 text-sm font-light text-white/70">
            <li><Link href="/" className="hover:text-white transition-smooth">Home</Link></li>
            <li><Link href="/shop" className="hover:text-white transition-smooth">Shop</Link></li>
            <li><Link href="/blog" className="hover:text-white transition-smooth">Blog</Link></li>
            <li><Link href="/about" className="hover:text-white transition-smooth">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-smooth">Contact</Link></li>
          </ul>
        </div>

        {/* Col 3: Customer Care */}
        <div>
          <h3 className="text-[#FAF6F0] font-serif font-bold text-base mb-6">Customer Care</h3>
          <ul className="space-y-3 text-sm font-light text-white/70">
            <li><Link href="/shipping" className="hover:text-white transition-smooth">Shipping &amp; Delivery</Link></li>
            <li><Link href="/returns" className="hover:text-white transition-smooth">Returns &amp; Exchanges</Link></li>
            <li><Link href="/faqs" className="hover:text-white transition-smooth">FAQs</Link></li>
            <li><Link href="/track-order" className="hover:text-white transition-smooth">Track Your Order</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white transition-smooth">Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Col 4: Newsletter */}
        <div className="flex flex-col space-y-4">
          <h3 className="text-[#FAF6F0] font-serif font-bold text-base mb-2">Newsletter</h3>
          <p className="text-sm text-white/70 font-light">
            Stay updated with our latest collections and offers.
          </p>
          {success ? (
            <div className="animate-slide-up bg-white/10 border border-white/20 text-[#FAF6F0] rounded-2xl p-4 text-xs font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent shrink-0" />
              <span>Subscribed successfully!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center bg-[#FAF6F0] rounded-full overflow-hidden border border-white/10 p-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="px-4 py-2 bg-transparent text-[#1E1B4B] text-xs focus:outline-none flex-grow placeholder-[#1E1B4B]/50"
                required
                aria-label="Email address for newsletter"
                disabled={submitting}
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="btn-lift bg-[#1E1B4B] hover:bg-[#2a265e] text-[#FAF6F0] p-2.5 rounded-full transition-smooth flex items-center justify-center disabled:opacity-50"
              >
                {submitting ? (
                  <span className="w-3.5 h-3.5 border-2 border-[#FAF6F0]/30 border-t-[#FAF6F0] rounded-full animate-spin-slow" />
                ) : (
                  <svg className="w-3.5 h-3.5 fill-none stroke-current stroke-2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Sub-Footer Bar */}
      <div className="bg-[#120F30] text-[#FAF6F0]/50 text-xs py-4 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col md:flex-row items-center gap-1.5 md:gap-4">
            <p>© 2026 Crochet Dwell. All rights reserved.</p>
            <span className="hidden md:inline text-[#FAF6F0]/20">|</span>
            <p>
              Developed by{' '}
              <a 
                href="https://sixtyhours.tech" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-[#FAF6F0] transition-smooth underline underline-offset-2"
              >
                Sixty Hours
              </a>
            </p>
          </div>
          <p className="font-serif italic text-[#FAF6F0]/70 flex items-center gap-1">
            Handmade with <span className="text-[#8B7EC8]">♥</span> all over the world.
          </p>
        </div>
      </div>
    </footer>
  );
}
