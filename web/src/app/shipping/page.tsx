import Link from 'next/link';
import { Truck, MapPin, Clock, Package, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Shipping & Delivery — Crochet Dwell',
  description: 'We deliver handmade crochet and jewelry pieces all across Pakistan. Learn about our delivery zones, timelines, and shipping costs.',
};

const zones = [
  {
    city: 'Lahore',
    time: '1–2 Business Days',
    cost: 'Rs. 200',
    note: 'Same-day dispatch available',
  },
  {
    city: 'Karachi',
    time: '2–3 Business Days',
    cost: 'Rs. 250',
    note: 'Monday–Saturday',
  },
  {
    city: 'Islamabad / Rawalpindi',
    time: '2–3 Business Days',
    cost: 'Rs. 250',
    note: 'Monday–Saturday',
  },
  {
    city: 'Faisalabad',
    time: '1 Business Day',
    cost: 'Rs. 150',
    note: 'Local — fastest delivery',
  },
  {
    city: 'Multan / Hyderabad',
    time: '2–4 Business Days',
    cost: 'Rs. 300',
    note: 'Monday–Saturday',
  },
  {
    city: 'Peshawar / Quetta',
    time: '3–5 Business Days',
    cost: 'Rs. 350',
    note: 'Remote areas may take longer',
  },
  {
    city: 'All Other Cities',
    time: '3–5 Business Days',
    cost: 'Rs. 300',
    note: 'Nationwide coverage',
  },
];

const steps = [
  {
    icon: Package,
    title: 'Order Placed',
    desc: 'You receive an order confirmation email with your order number immediately after checkout.',
  },
  {
    icon: CheckCircle,
    title: 'Order Prepared',
    desc: 'We lovingly pack your handmade items within 1–2 business days. Custom orders may take longer.',
  },
  {
    icon: Truck,
    title: 'Dispatched',
    desc: 'Your order is handed to our courier partner. You'll receive a tracking number via email or WhatsApp.',
  },
  {
    icon: MapPin,
    title: 'Delivered',
    desc: 'Your package arrives at your doorstep. Please inspect it upon delivery and contact us if anything looks off.',
  },
];

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-[#1E1B4B] dark-section pt-32 pb-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-white transition-smooth">Home</Link>
            <span>/</span>
            <span className="text-accent font-semibold">Shipping & Delivery</span>
          </div>
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0 mt-1">
              <Truck className="w-7 h-7 text-accent" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent/80 mb-3 block">Delivery Information</span>
              <h1 className="text-4xl md:text-6xl font-serif font-light text-[#F9EADA] leading-tight mb-4">Shipping & Delivery</h1>
              <p className="text-white/65 font-light max-w-xl leading-relaxed text-sm md:text-base">
                We deliver your handmade pieces with care to every corner of Pakistan. Free shipping on orders above Rs. 5,000.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">

        {/* Free shipping banner */}
        <div className="bg-accent/10 border border-accent/25 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          <div className="w-16 h-16 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0">
            <Truck className="w-8 h-8 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-foreground mb-1">Free Shipping on Orders Over Rs. 5,000</h2>
            <p className="text-sm text-gray-700 font-light">
              Spend Rs. 5,000 or more on any order and enjoy free standard delivery anywhere in Pakistan — no discount code needed.
            </p>
          </div>
        </div>

        {/* Nationwide coverage */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <MapPin className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif font-bold text-[#0E2147]">We Deliver All Over Pakistan</h2>
          </div>
          <p className="text-sm text-gray-700 font-light leading-relaxed mb-8 max-w-2xl">
            From Karachi to Gilgit, from Lahore to Gwadar — Crochet Dwell delivers to every city, town, and village across Pakistan. We partner with reliable courier services to ensure your order arrives safely and on time.
          </p>

          <div className="overflow-hidden rounded-3xl border border-border/30 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#1E1B4B] text-[#F9EADA]">
                  <th className="px-6 py-4 text-left font-semibold text-xs uppercase tracking-wider">City / Region</th>
                  <th className="px-6 py-4 text-left font-semibold text-xs uppercase tracking-wider">Delivery Time</th>
                  <th className="px-6 py-4 text-left font-semibold text-xs uppercase tracking-wider">Standard Cost</th>
                  <th className="px-6 py-4 text-left font-semibold text-xs uppercase tracking-wider">Notes</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((zone, i) => (
                  <tr key={i} className={`border-b border-border/20 ${i % 2 === 0 ? 'bg-card' : 'bg-background'} transition-smooth hover:bg-accent/5`}>
                    <td className="px-6 py-4 font-semibold text-foreground">{zone.city}</td>
                    <td className="px-6 py-4 text-gray-700">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-accent shrink-0" />
                        {zone.time}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-accent">{zone.cost}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{zone.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-4 font-light">* Delivery times are estimates and may vary due to courier delays, public holidays, or remote locations.</p>
        </div>

        {/* How it works */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#0E2147] mb-10">How Your Order Gets to You</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="card-hover bg-card border border-border/30 rounded-3xl p-6 text-center shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <div className="text-[10px] font-bold text-accent/70 uppercase tracking-widest mb-2">Step {i + 1}</div>
                  <h3 className="font-serif font-bold text-sm text-foreground mb-2">{step.title}</h3>
                  <p className="text-xs text-gray-600 font-light leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Important notes */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#0E2147] mb-8">Important Notes</h2>
          <div className="space-y-4">
            {[
              'Orders placed before 12 PM (noon) on business days are typically dispatched the same day.',
              'Orders placed on weekends or public holidays will be dispatched the next business day.',
              'All items are carefully bubble-wrapped and packaged to prevent damage during transit.',
              'A tracking number will be shared via email or WhatsApp once your order is dispatched.',
              'Crochet Dwell is not responsible for delays caused by courier companies or factors outside our control.',
              'For remote or rural areas, delivery may take up to 7 business days.',
              'Cash on Delivery (COD) is available in select cities — contact us to confirm availability for your area.',
            ].map((note, i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-card border border-border/20 rounded-2xl">
                <AlertCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 font-light">{note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border/25">
          <Link href="/shop" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1E1B4B] text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth shadow-premium">
            Shop Now <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/contact" className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#1E1B4B] text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth">
            Contact Support
          </Link>
        </div>
      </section>
    </main>
  );
}
