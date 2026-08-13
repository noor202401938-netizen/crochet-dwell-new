import Link from 'next/link';
import { RefreshCw, CheckCircle, XCircle, AlertCircle, Mail, Clock, Package, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Returns & Exchanges — Crochet Dwell',
  description: 'Learn about our 7-day return and exchange policy for handmade crochet and jewelry items at Crochet Dwell.',
};

const eligibleConditions = [
  'Item is unused, unworn, and in its original condition',
  'All original tags and packaging are intact',
  'Return or exchange is requested within 7 days of delivery',
  'Item is not a custom or personalised order',
  'Item is not from the sale or clearance section',
];

const notEligible = [
  'Items that have been worn, used, or washed',
  'Custom-made or personalised orders (made to your specifications)',
  'Items purchased on sale or during promotional events',
  'Items returned after the 7-day window',
  'Items damaged due to mishandling or improper care by the customer',
  'Earrings and other intimate accessories (for hygiene reasons)',
];

const steps = [
  {
    step: '01',
    title: 'Contact Us Within 7 Days',
    desc: 'Email us at crochetdwell@gmail.com or WhatsApp us at +92 300 1234567 within 7 days of receiving your order. Include your order number, a description of the issue, and clear photos of the item.',
  },
  {
    step: '02',
    title: 'Get Approval',
    desc: 'Our team will review your request within 1–2 business days and let you know if your return or exchange is approved. We may ask for additional information or photos.',
  },
  {
    step: '03',
    title: 'Ship the Item Back',
    desc: 'Once approved, pack the item securely in its original packaging and ship it back to us. Please use a trackable shipping method. The customer is responsible for return shipping costs unless the item arrived damaged or incorrect.',
  },
  {
    step: '04',
    title: 'Refund or Exchange Processed',
    desc: 'Once we receive and inspect the returned item, we will process your exchange or issue a refund (store credit or original payment method) within 3–5 business days.',
  },
];

export default function ReturnsPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-[#1E1B4B] dark-section pt-32 pb-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-white transition-smooth">Home</Link>
            <span>/</span>
            <span className="text-accent font-semibold">Returns & Exchanges</span>
          </div>
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0 mt-1">
              <RefreshCw className="w-7 h-7 text-accent" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent/80 mb-3 block">Our Policy</span>
              <h1 className="text-4xl md:text-6xl font-serif font-light text-[#F9EADA] leading-tight mb-4">Returns & Exchanges</h1>
              <p className="text-white/65 font-light max-w-xl leading-relaxed text-sm md:text-base">
                We want you to love every piece. If something isn&apos;t right, contact us within 7 days of delivery and we&apos;ll make it right.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">

        {/* 7-day highlight */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-hover bg-card border border-border/30 rounded-3xl p-6 text-center shadow-sm">
            <Clock className="w-8 h-8 text-accent mx-auto mb-3" />
            <div className="text-3xl font-serif font-light text-[#0E2147] mb-1">7 Days</div>
            <p className="text-xs text-gray-600 font-light">to request a return or exchange from delivery date</p>
          </div>
          <div className="card-hover bg-card border border-border/30 rounded-3xl p-6 text-center shadow-sm">
            <Package className="w-8 h-8 text-accent mx-auto mb-3" />
            <div className="text-3xl font-serif font-light text-[#0E2147] mb-1">Unused</div>
            <p className="text-xs text-gray-600 font-light">items must be in original, unworn condition with tags intact</p>
          </div>
          <div className="card-hover bg-card border border-border/30 rounded-3xl p-6 text-center shadow-sm">
            <Mail className="w-8 h-8 text-accent mx-auto mb-3" />
            <div className="text-3xl font-serif font-light text-[#0E2147] mb-1">Contact First</div>
            <p className="text-xs text-gray-600 font-light">always reach out before shipping anything back to us</p>
          </div>
        </div>

        {/* Eligibility */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-green-100 border border-green-200 flex items-center justify-center shrink-0">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <h2 className="text-xl font-serif font-bold text-[#0E2147]">Eligible for Return / Exchange</h2>
            </div>
            <div className="space-y-3">
              {eligibleConditions.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-green-50 border border-green-100 rounded-2xl">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700 font-light">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                <XCircle className="w-4 h-4 text-red-500" />
              </div>
              <h2 className="text-xl font-serif font-bold text-[#0E2147]">Not Eligible</h2>
            </div>
            <div className="space-y-3">
              {notEligible.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-red-50/60 border border-red-100 rounded-2xl">
                  <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700 font-light">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How to return */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#0E2147] mb-10">How to Return or Exchange</h2>
          <div className="space-y-6">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-6 p-6 bg-card border border-border/30 rounded-3xl shadow-sm">
                <div className="text-4xl font-serif font-light text-accent/30 shrink-0 leading-none">{step.step}</div>
                <div>
                  <h3 className="font-serif font-bold text-foreground mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-700 font-light leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Refund types */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#0E2147] mb-8">Refund Options</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#FAF2E6] border border-[#0E2147]/10 rounded-3xl p-6">
              <h3 className="font-serif font-bold text-[#0E2147] mb-2">Store Credit</h3>
              <p className="text-xs text-gray-700 font-light leading-relaxed">Receive the full refund amount as store credit — valid on any future purchase. Processed within 1–2 business days of us receiving your item.</p>
            </div>
            <div className="bg-[#FAF2E6] border border-[#0E2147]/10 rounded-3xl p-6">
              <h3 className="font-serif font-bold text-[#0E2147] mb-2">Exchange</h3>
              <p className="text-xs text-gray-700 font-light leading-relaxed">Swap for a different size, colour, or product of equal or higher value (difference to be paid). Subject to stock availability at the time of exchange.</p>
            </div>
            <div className="bg-[#FAF2E6] border border-[#0E2147]/10 rounded-3xl p-6">
              <h3 className="font-serif font-bold text-[#0E2147] mb-2">Original Payment Refund</h3>
              <p className="text-xs text-gray-700 font-light leading-relaxed">Available for items that arrived damaged or were incorrectly shipped. Refunded to your original payment method within 3–5 business days after inspection.</p>
            </div>
          </div>
        </div>

        {/* Damaged items */}
        <div className="bg-accent/5 border border-accent/20 rounded-3xl p-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-accent shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0E2147] mb-2">Received a Damaged or Wrong Item?</h2>
              <p className="text-sm text-gray-700 font-light leading-relaxed">
                If your order arrived damaged, defective, or is not what you ordered, please contact us within <strong>48 hours of delivery</strong> with clear photos. We will arrange a full replacement or refund at no additional cost to you — including return shipping.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border/25">
          <Link href="/contact" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1E1B4B] text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth shadow-premium">
            Start a Return <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/faqs" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#1E1B4B] text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth">
            Read FAQs
          </Link>
        </div>
      </section>
    </main>
  );
}
