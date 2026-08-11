import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, Heart, ShoppingBag, ArrowRight, Star } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import JsonLd from '@/components/JsonLd';
import NewArrivals from './NewArrivals';
import Newsletter from './Newsletter';
import { getStorefrontProducts } from '@/lib/prisma';

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://crochetdwell.vercel.app/#website",
      "url": "https://crochetdwell.vercel.app",
      "name": "Crochet Dwell",
      "description": "Best online crochet items and handmade jewelry shopping destination in Pakistan.",
      "publisher": {
        "@id": "https://crochetdwell.vercel.app/#organization"
      }
    },
    {
      "@type": "Organization",
      "@id": "https://crochetdwell.vercel.app/#organization",
      "name": "Crochet Dwell",
      "url": "https://crochetdwell.vercel.app",
      "logo": {
        "@type": "ImageObject",
        "url": "https://crochetdwell.vercel.app/images/hero_crochet_collection.png"
      },
      "description": "Best online shop for premium handmade crochet items and jewellery in Pakistan.",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+92-300-1234567",
        "contactType": "customer service"
      }
    }
  ]
};

export const revalidate = 60;

// Fetch the 4 newest products on the server so they ship in the initial HTML.
export default async function Home() {
  const products = (await getStorefrontProducts(4)).slice(0, 4);

  return (
    <div className="relative min-h-screen">
      <JsonLd data={homeSchema} />
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/30 bg-[#FAF7F2] pt-36 md:pt-24">
        {/* Soft Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgba(139,126,200,0.16),transparent_31%),radial-gradient(circle_at_86%_28%,rgba(208,209,230,0.22),transparent_34%)]" />

        {/* User's Yarn Image on the Right side spanning full height and merging towards center */}
        <div className="absolute right-0 top-0 bottom-0 w-full lg:w-[48%] pointer-events-none z-0">
          <Image
            src="/images/hero_yarn_user.jpg"
            alt="Artisan crochet colorful yarn balls and rose gold scissors background"
            fill
            priority={true}
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="object-cover opacity-35 filter blur-[1.5px] select-none"
            style={{
              maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)'
            }}
          />
        </div>

        <div className="relative z-10 mx-auto grid min-h-[620px] max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-16 sm:px-6 lg:grid-cols-[320px_1fr] lg:gap-16 lg:px-8">
          <ScrollReveal animation="fade-up" delay={150} className="order-2 mx-auto w-full max-w-[320px] lg:order-1 relative lg:mt-12">
            <Image
              src="/images/hero_crochet_collection.png"
              alt="Lavender crochet handbag with handmade jewelry"
              width={320}
              height={320}
              priority={true}
              fetchPriority="high"
              className="aspect-square w-full rounded-full object-cover shadow-[0_24px_60px_rgba(30,27,75,0.18)]"
            />
            {/* Circular spinning badge overlay */}
            <div className="absolute -bottom-6 -right-6 z-20 flex rounded-full bg-white/95 p-1.5 shadow-[0_20px_44px_rgba(30,27,75,0.18)]">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center sm:h-28 sm:w-28">
                <svg viewBox="0 0 100 100" className="h-full w-full animate-badge-spin">
                  <defs>
                    <path id="heroCirclePath" d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0" fill="none" />
                  </defs>
                  <text className="fill-foreground text-[7.5px] font-bold uppercase tracking-[0.16em]">
                    <textPath href="#heroCirclePath" startOffset="0%">
                      handmade with love - for you -
                    </textPath>
                  </text>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Heart className="h-6 w-6 fill-accent text-accent" />
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal animation="fade-up" delay={250} className="order-1 flex flex-col items-start text-left lg:order-2">
            <span className="block mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-accent sm:text-xs">
              Handmade. Heartmade.
            </span>
            <h1 className="max-w-[680px] text-4xl sm:text-5xl md:text-7xl font-serif font-light text-foreground leading-[1.1] tracking-tight mb-6">
              Crochet & Jewelry <br />
              Made with <span className="font-script text-accent font-normal normal-case text-6xl md:text-8xl inline-block align-middle ml-1">Love</span> <span className="text-accent font-light text-4xl md:text-6xl inline-block align-middle select-none">♡</span>
            </h1>
            <p className="mt-6 max-w-[560px] text-base md:text-lg text-gray-800 font-light leading-relaxed">
              Unique handmade crochet pieces and timeless jewelry, crafted to add beauty to your everyday. Every creation tells a story of patience, passion, and traditional slow fashion.
            </p>
            <Link
              href="/shop"
              className="btn-lift mt-8 flex items-center justify-center gap-3 rounded-full bg-primary px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_18px_40px_rgba(30,27,75,0.22)] transition-smooth hover:bg-primary/95"
            >
              Explore Our Collection <ArrowRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* Shop by Category Section */}
      <section className="py-24 bg-background border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Shop by Category</h2>
              <div className="flex items-center justify-center gap-2 mb-4 text-accent">
                <div className="w-8 h-[1px] bg-current" />
                <span className="text-xs">♡</span>
                <div className="w-8 h-[1px] bg-current" />
              </div>
              <p className="text-gray-750 font-light text-sm">Explore our collections of unique handmade accessories.</p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Category: Bags */}
            <ScrollReveal animation="fade-up" delay={0}>
              <div className="bg-[#FAF2E6] border border-[#0E2147]/5 rounded-3xl p-8 flex flex-col items-center group card-hover h-full cursor-pointer">
                <div className="w-36 h-36 rounded-full overflow-hidden mb-6 border border-[#0E2147]/10 relative shadow-inner">
                  <Image
                    src="/images/category_sacs.png"
                    alt="Crochet Bags"
                    fill
                    sizes="144px"
                    className="object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#0E2147] mb-2">
                  Bags & Purses
                </h3>
                <Link
                  href="/shop?category=Bags"
                  className="text-xs font-semibold uppercase tracking-wider text-[#0E2147]/70 hover:text-[#0E2147] hover:underline transition-smooth flex items-center gap-1 mt-auto"
                >
                  Explore &rarr;
                </Link>
              </div>
            </ScrollReveal>

            {/* Category: Toys */}
            <ScrollReveal animation="fade-up" delay={100}>
              <div className="bg-[#D0D1E6] border border-[#0E2147]/5 rounded-3xl p-8 flex flex-col items-center group card-hover h-full cursor-pointer">
                <div className="w-36 h-36 rounded-full overflow-hidden mb-6 border border-[#0E2147]/10 relative shadow-inner">
                  <Image
                    src="/images/category_toys.png"
                    alt="Crochet Toys & Decor"
                    fill
                    sizes="144px"
                    className="object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#0E2147] mb-2">
                  Toys & Decor
                </h3>
                <Link
                  href="/shop?category=Toys"
                  className="text-xs font-semibold uppercase tracking-wider text-[#0E2147]/70 hover:text-[#0E2147] hover:underline transition-smooth flex items-center gap-1 mt-auto"
                >
                  Explore &rarr;
                </Link>
              </div>
            </ScrollReveal>

            {/* Category: Necklaces */}
            <ScrollReveal animation="fade-up" delay={200}>
              <div className="bg-[#0E2147] border border-[#F9EADA]/10 rounded-3xl p-8 flex flex-col items-center group card-hover dark-section h-full cursor-pointer">
                <div className="w-36 h-36 rounded-full overflow-hidden mb-6 border border-[#F9EADA]/10 relative shadow-inner">
                  <Image
                    src="/images/category_necklaces.png"
                    alt="Beaded Necklaces"
                    fill
                    sizes="144px"
                    className="object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-foreground mb-2">
                  Necklaces
                </h3>
                <Link
                  href="/shop?category=Necklaces"
                  className="text-xs font-semibold uppercase tracking-wider text-foreground/75 hover:text-foreground hover:underline transition-smooth flex items-center gap-1 mt-auto"
                >
                  Explore &rarr;
                </Link>
              </div>
            </ScrollReveal>

            {/* Category: Earrings */}
            <ScrollReveal animation="fade-up" delay={300}>
              <div className="bg-[#FAF2E6] border border-[#0E2147]/5 rounded-3xl p-8 flex flex-col items-center group card-hover h-full cursor-pointer">
                <div className="w-36 h-36 rounded-full overflow-hidden mb-6 border border-[#0E2147]/10 relative shadow-inner">
                  <Image
                    src="/images/category_earrings.png"
                    alt="Artisan Earrings"
                    fill
                    sizes="144px"
                    className="object-cover transition-smooth group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#0E2147] mb-2">
                  Earrings
                </h3>
                <Link
                  href="/shop?category=Earrings"
                  className="text-xs font-semibold uppercase tracking-wider text-[#0E2147]/70 hover:text-[#0E2147] hover:underline transition-smooth flex items-center gap-1 mt-auto"
                >
                  Explore &rarr;
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* New Arrivals Section (interactive, server-fed products) */}
      <NewArrivals products={products} />

      {/* About Crochet Dwell Section (Split screen visual layout) */}
      <section className="py-24 bg-background border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden rounded-3xl shadow-premium border border-border/30">
            {/* Left Image Column */}
            <ScrollReveal animation="fade-right" className="lg:col-span-6 w-full relative min-h-[400px] lg:min-h-[520px]">
              <Image
                src="/images/about_handcrafted_crochet.png"
                alt="About Handmade Crochet Process"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </ScrollReveal>
            {/* Right dark navy column */}
            <ScrollReveal animation="fade-left" className="lg:col-span-6 bg-[#1E1B4B] text-white p-10 md:p-16 flex flex-col justify-center dark-section w-full">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">About Crochet Dwell</h2>
              <div className="w-12 h-[1px] bg-accent mb-6" />
              <p className="text-base text-foreground/85 leading-relaxed font-light mb-8 max-w-xl">
                At Crochet Dwell, every piece is handmade with passion and attention to detail. From cozy crochet creations to elegant jewelry, our collections are made to bring beauty, joy, and a personal touch to your life.
              </p>

              <Link
                href="/about"
                className="px-8 py-3.5 bg-accent hover:bg-accent/90 text-white rounded-full font-semibold text-xs tracking-wider uppercase transition-smooth w-fit"
              >
                Learn More About Crochet Dwell
              </Link>

              {/* Vertical Features list inside dark column */}
              <div className="mt-12 pt-8 border-t border-[#F9EADA]/10 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground">Unique Designs</h4>
                    <p className="text-[10px] text-foreground/70 font-light mt-0.5">One-of-a-kind pieces.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground">Made with Love</h4>
                    <p className="text-[10px] text-foreground/70 font-light mt-0.5">Crafted by hand.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground">Small Business</h4>
                    <p className="text-[10px] text-foreground/70 font-light mt-0.5">Supporting local.</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Loved by Our Community / Testimonials */}
      <section className="py-24 bg-card border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">Loved by Our Community</h2>
              <div className="flex items-center justify-center gap-2 mb-4 text-accent">
                <div className="w-8 h-[1px] bg-current" />
                <span className="text-xs">♡</span>
                <div className="w-8 h-[1px] bg-current" />
              </div>
              <p className="text-gray-750 font-light text-sm">Hear from our community of handmade lovers.</p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ScrollReveal animation="fade-up" delay={0}>
              <div className="bg-background border border-border/40 rounded-3xl p-8 card-hover h-full flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-750 font-light italic leading-relaxed mb-6">
                    &ldquo;The crochet handbag exceeded my expectations! Beautiful quality, sturdy yarn, and the custom color tone matched my outfit perfectly.&rdquo;
                  </p>
                </div>
                <div>
                  <span className="font-bold text-sm text-foreground block">Ayesha K.</span>
                  <span className="text-xs text-gray-500 font-light">Verified Buyer, Lahore</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={150}>
              <div className="bg-background border border-border/40 rounded-3xl p-8 card-hover h-full flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-750 font-light italic leading-relaxed mb-6">
                    &ldquo;The beaded necklace is so unique! People keep asking me where I bought it. Arrived beautifully packaged with a sweet note.&rdquo;
                  </p>
                </div>
                <div>
                  <span className="font-bold text-sm text-foreground block">Mariam R.</span>
                  <span className="text-xs text-gray-500 font-light">Verified Buyer, Karachi</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={300}>
              <div className="bg-background border border-border/40 rounded-3xl p-8 card-hover h-full flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-750 font-light italic leading-relaxed mb-6">
                    &ldquo;Finest crochet craftsmanship in Pakistan! The soft cotton headband is so comfortable and fits perfectly.&rdquo;
                  </p>
                </div>
                <div>
                  <span className="font-bold text-sm text-foreground block">Zainab S.</span>
                  <span className="text-xs text-gray-500 font-light">Verified Buyer, Islamabad</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* The magic of handmade (alternating dark section) */}
      <section className="py-24 bg-[#1E1B4B] text-white border-b border-[#F9EADA]/15 overflow-hidden relative dark-section">
        <ScrollReveal animation="fade-up" className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-serif font-light text-foreground mb-4">The magic of handmade</h2>
          <div className="flex items-center justify-center gap-2 mb-6 text-accent">
            <div className="w-8 h-[1px] bg-current" />
            <span className="text-xs">♡</span>
            <div className="w-8 h-[1px] bg-current" />
          </div>
          <p className="text-base md:text-lg text-foreground/80 leading-relaxed mb-8 max-w-3xl mx-auto font-light">
            In a world of fast fashion and mass production, handmade pieces stand apart. They carry the artisan&apos;s passion, patience, and skill. When you choose handmade, you&apos;re not just buying a product—you&apos;re supporting a craft that&apos;s been passed down through generations.
          </p>
          <div className="inline-block px-6 py-3 border border-accent text-accent font-medium rounded-full font-serif text-sm">
            Every piece from Crochet Dwell is a small masterpiece.
          </div>
        </ScrollReveal>
      </section>

      {/* Join Our Community (Newsletter) */}
      <Newsletter />
    </div>
  );
}
