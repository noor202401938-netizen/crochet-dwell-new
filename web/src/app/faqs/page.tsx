"use client";

import Link from 'next/link';
import { HelpCircle, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useState } from 'react';
import JsonLd from '@/components/JsonLd';

const faqCategories = [
  {
    category: 'Orders & Shopping',
    icon: '🛍️',
    faqs: [
      {
        q: 'How do I place an order?',
        a: 'Browse our shop, click on a product you love, select your quantity, and click "Add to Cart". When you\'re ready, go to your cart and click "Proceed to Checkout" to complete your purchase.',
      },
      {
        q: 'Can I modify or cancel my order after placing it?',
        a: 'Orders can be modified or cancelled within 12 hours of placement by contacting us immediately via email or WhatsApp. Once your order has been dispatched, we are unable to make changes.',
      },
      {
        q: 'Do you accept custom orders?',
        a: 'Yes! We love creating custom pieces. Contact us via our Contact page with your requirements — preferred colours, dimensions, and design preferences — and we\'ll get back to you with a quote and timeline.',
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We accept payments via JazzCash, Easypaisa, bank transfer, and Credit/Debit cards through our secure Stripe gateway. Cash on Delivery (COD) is available in select cities — contact us to confirm availability.',
      },
      {
        q: 'Is it safe to pay on your website?',
        a: 'Absolutely. Our website uses SSL encryption to protect all data. Card payments are processed through Stripe, a PCI-DSS compliant payment processor. We never store your payment details on our servers.',
      },
    ],
  },
  {
    category: 'Shipping & Delivery',
    icon: '📦',
    faqs: [
      {
        q: 'Do you deliver all over Pakistan?',
        a: 'Yes! We deliver to every city, town, and village across Pakistan — from Karachi to Gilgit, Lahore to Quetta. Check our Shipping & Delivery page for estimated delivery times by region.',
      },
      {
        q: 'How long does delivery take?',
        a: 'Delivery typically takes 1–5 business days depending on your location. Major cities like Lahore, Karachi, and Islamabad usually receive orders within 2–3 business days. Remote areas may take up to 5–7 days.',
      },
      {
        q: 'How much does shipping cost?',
        a: 'Standard shipping costs Rs. 200–350 depending on your city. Orders above Rs. 5,000 qualify for FREE shipping across Pakistan — no coupon code needed.',
      },
      {
        q: 'How can I track my order?',
        a: 'Once your order is dispatched, you\'ll receive a tracking number via email or WhatsApp. Visit our Track Your Order page and enter your order number and email to see live updates.',
      },
      {
        q: 'What happens if I\'m not home during delivery?',
        a: 'Our courier partner will typically attempt delivery 2–3 times. If unsuccessful, they may leave a delivery note. Contact us or the courier directly to reschedule — we\'ll do our best to help.',
      },
    ],
  },
  {
    category: 'Products & Quality',
    icon: '🧶',
    faqs: [
      {
        q: 'Are all your products handmade?',
        a: 'Yes — every single piece at Crochet Dwell is 100% handmade by skilled artisans. Each item is unique, crafted with care and attention to detail. Slight variations in colour or texture are a natural part of the handmade process.',
      },
      {
        q: 'What materials do you use?',
        a: 'We use high-quality materials including 100% organic cotton yarn, premium acrylic yarn, mercerized cotton, brass fittings, gemstones, freshwater pearls, and stainless steel components for our jewelry. Material details are listed on each product page.',
      },
      {
        q: 'How should I care for my crochet items?',
        a: 'Most of our crochet pieces should be hand washed in cold water with a mild detergent. Lay flat to dry. Avoid machine washing, tumble drying, or ironing. Specific care instructions are included on each product page and inside the packaging.',
      },
      {
        q: 'Do the colours look exactly like in the photos?',
        a: 'We work hard to represent our products as accurately as possible. However, colours may vary slightly due to different screen settings and lighting conditions during photography. If you have colour concerns, please contact us before ordering.',
      },
      {
        q: 'Are your jewelry pieces hypoallergenic?',
        a: 'Our jewelry uses stainless steel, brass, and natural stone components. We avoid nickel in most pieces. However, if you have specific metal sensitivities, please contact us and we\'ll advise on the best options for you.',
      },
    ],
  },
  {
    category: 'Returns & Exchanges',
    icon: '🔄',
    faqs: [
      {
        q: 'What is your return policy?',
        a: 'We offer a 7-day return and exchange policy from the date of delivery. Items must be unused, unworn, and in their original packaging with tags attached. Custom and sale items are not eligible.',
      },
      {
        q: 'How do I start a return?',
        a: 'Contact us within 7 days of receiving your order via email at hello@crochetdwell.com or WhatsApp us at +92 300 1234567. Include your order number and photos of the item. Please do not ship anything back without getting our approval first.',
      },
      {
        q: 'Do you offer refunds?',
        a: 'Yes. Once we receive and inspect the returned item, we\'ll process either an exchange, store credit, or a refund to your original payment method (for damaged/incorrect items). Refunds are processed within 3–5 business days.',
      },
      {
        q: 'What if my item arrived damaged?',
        a: 'We\'re so sorry! Please contact us within 48 hours of delivery with clear photos of the damaged item and packaging. We will arrange a full replacement or refund and cover the return shipping cost.',
      },
    ],
  },
  {
    category: 'Account & Other',
    icon: '👤',
    faqs: [
      {
        q: 'Do I need an account to shop?',
        a: 'No, you can checkout as a guest. However, creating an account lets you track orders, save your wishlist, and makes future checkouts faster.',
      },
      {
        q: 'How do I contact customer support?',
        a: 'You can reach us via our Contact page, email us at hello@crochetdwell.com, or WhatsApp us at +92 300 1234567. We respond within 24 hours on business days (Monday to Saturday, 9AM–6PM).',
      },
      {
        q: 'Do you offer gift wrapping?',
        a: 'Yes! We offer beautiful gift wrapping with a handwritten note for a small additional fee. Select the "Gift Wrap" option at checkout or mention it in the order notes.',
      },
      {
        q: 'Do you ship internationally?',
        a: 'Currently, we ship within Pakistan only. We are working on expanding internationally soon! Subscribe to our newsletter to be the first to know when we launch international shipping.',
      },
    ],
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`border border-border/30 rounded-2xl overflow-hidden transition-all duration-300 ${open ? 'bg-accent/5 border-accent/30' : 'bg-card'}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
      >
        <span className="font-semibold text-sm text-foreground leading-snug">{q}</span>
        <span className="shrink-0 text-accent">
          {open ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </span>
      </button>
      {open && (
        <div className="px-6 pb-5 border-t border-border/20">
          <p className="text-sm text-gray-700 font-light leading-relaxed pt-4">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function FaqsPage() {
  const [search, setSearch] = useState('');

  const filtered = faqCategories.map((cat) => ({
    ...cat,
    faqs: cat.faqs.filter(
      (f) =>
        f.q.toLowerCase().includes(search.toLowerCase()) ||
        f.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.faqs.length > 0);

  const allFaqs = faqCategories.flatMap((cat) => cat.faqs);
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": allFaqs.map((faq) => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a
      }
    }))
  };

  return (
    <main className="min-h-screen bg-background">
      <JsonLd data={faqSchema} />
      {/* Hero */}
      <section className="bg-[#1E1B4B] dark-section pt-32 pb-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-white transition-smooth">Home</Link>
            <span>/</span>
            <span className="text-accent font-semibold">FAQs</span>
          </div>
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0 mt-1">
              <HelpCircle className="w-7 h-7 text-accent" />
            </div>
            <div className="flex-grow">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent/80 mb-3 block">Help Centre</span>
              <h1 className="text-4xl md:text-6xl font-serif font-light text-[#F9EADA] leading-tight mb-4">
                Frequently Asked Questions
              </h1>
              <p className="text-white/65 font-light max-w-xl leading-relaxed text-sm md:text-base mb-8">
                Can&apos;t find your answer? Our team is always happy to help — just reach out!
              </p>

              {/* Search */}
              <div className="relative max-w-xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions..."
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-full px-5 py-3 pl-11 text-sm focus:outline-none focus:border-accent focus:bg-white/15 transition-smooth"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-16">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-foreground mb-2">No results found</h3>
            <p className="text-sm text-gray-500 font-light mb-6">Try a different search term, or contact us directly.</p>
            <Link href="/contact" className="btn-lift inline-flex items-center gap-2 px-8 py-4 bg-[#1E1B4B] text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth">
              Contact Us
            </Link>
          </div>
        ) : (
          filtered.map((cat) => (
            <div key={cat.category}>
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/30">
                <span className="text-2xl">{cat.icon}</span>
                <h2 className="text-xl font-serif font-bold text-[#0E2147]">{cat.category}</h2>
              </div>
              <div className="space-y-3">
                {cat.faqs.map((faq, i) => (
                  <FaqItem key={i} q={faq.q} a={faq.a} />
                ))}
              </div>
            </div>
          ))
        )}

        {/* Still have questions */}
        <div className="bg-[#1E1B4B] dark-section rounded-3xl p-10 text-center">
          <h2 className="text-2xl font-serif font-light text-[#F9EADA] mb-3">Still have a question?</h2>
          <p className="text-white/65 text-sm font-light mb-8 max-w-md mx-auto">
            Our customer support team is available Monday to Saturday, 9AM–6PM. We usually respond within a few hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent text-white rounded-full font-semibold text-sm transition-smooth">
              Send Us a Message
            </Link>
            <a href="https://wa.me/923001234567" target="_blank" rel="noreferrer" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 border border-white/25 text-white/80 hover:text-white hover:border-white/50 rounded-full font-semibold text-sm transition-smooth">
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
