import Link from 'next/link';
import { Shield, Eye, Lock, Share2, Cookie, Mail, RefreshCw } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — Crochet Dwell',
  description: 'Learn how Crochet Dwell collects, uses, and protects your personal information when you shop with us.',
};

const sections = [
  {
    icon: Eye,
    id: 'information-we-collect',
    title: '1. Information We Collect',
    content: [
      {
        subtitle: 'Information You Provide',
        body: 'When you place an order, create an account, or contact us, we collect information such as your name, email address, shipping address, phone number, and payment information. We may also collect messages or feedback you send us through our contact form.',
      },
      {
        subtitle: 'Information Collected Automatically',
        body: 'When you visit our website, we automatically collect certain information about your device and browsing activity, including your IP address, browser type, operating system, referring URLs, and pages visited. This helps us understand how visitors use our site and improve your experience.',
      },
      {
        subtitle: 'Cookies & Local Storage',
        body: 'We use cookies and browser local storage to maintain your shopping cart, wishlist, and recently viewed products between sessions. You can control cookies through your browser settings, but disabling them may affect certain features of our site.',
      },
    ],
  },
  {
    icon: Shield,
    id: 'how-we-use-information',
    title: '2. How We Use Your Information',
    content: [
      {
        subtitle: 'Order Fulfillment',
        body: 'We use your personal information to process and fulfill your orders, send order confirmations and shipping updates, and handle returns or exchanges.',
      },
      {
        subtitle: 'Customer Support',
        body: 'Your contact information allows us to respond to your inquiries, resolve disputes, and provide assistance with your purchases.',
      },
      {
        subtitle: 'Marketing & Communications',
        body: 'With your consent, we may send you newsletters, promotional offers, and updates about new arrivals. You can opt out at any time by clicking the "unsubscribe" link in any email or contacting us directly.',
      },
      {
        subtitle: 'Site Improvement',
        body: 'We analyse aggregated, anonymised usage data to improve our website, product offerings, and overall customer experience.',
      },
    ],
  },
  {
    icon: Share2,
    id: 'sharing-your-information',
    title: '3. Sharing Your Information',
    content: [
      {
        subtitle: 'We Do Not Sell Your Data',
        body: 'Crochet Dwell does not sell, rent, or trade your personal information to third parties for their marketing purposes.',
      },
      {
        subtitle: 'Service Providers',
        body: 'We share information with trusted third-party service providers who assist us in operating our website and fulfilling orders — such as payment processors (Stripe, JazzCash, Easypaisa), shipping carriers, and email delivery services. These providers are contractually obligated to keep your information confidential and use it only to provide services on our behalf.',
      },
      {
        subtitle: 'Legal Requirements',
        body: 'We may disclose your information if required to do so by law, regulation, legal process, or governmental request, or to protect the rights, property, or safety of Crochet Dwell, our customers, or others.',
      },
    ],
  },
  {
    icon: Lock,
    id: 'data-security',
    title: '4. Data Security',
    content: [
      {
        subtitle: 'How We Protect Your Data',
        body: 'We implement industry-standard security measures to protect your personal information, including SSL/TLS encryption for data transmitted through our website, secure storage of payment information through PCI-compliant payment processors, and restricted access to personal data within our organisation.',
      },
      {
        subtitle: 'Limitations',
        body: 'While we take reasonable steps to secure your data, no method of transmission over the Internet or method of electronic storage is 100% secure. We cannot guarantee absolute security, but we are committed to promptly addressing any breaches that may occur.',
      },
    ],
  },
  {
    icon: Cookie,
    id: 'cookies',
    title: '5. Cookies & Tracking',
    content: [
      {
        subtitle: 'Types of Cookies We Use',
        body: 'Essential Cookies: Required for the website to function properly (e.g., shopping cart, wishlist). These cannot be disabled.\n\nAnalytics Cookies: Help us understand how visitors interact with our website (e.g., page views, session duration). These are anonymised and aggregated.\n\nPreference Cookies: Remember your choices such as recently viewed products to improve your experience.',
      },
      {
        subtitle: 'Managing Cookies',
        body: 'You can control and delete cookies through your browser settings. Please note that removing essential cookies may prevent certain parts of our website from working correctly.',
      },
    ],
  },
  {
    icon: RefreshCw,
    id: 'your-rights',
    title: '6. Your Rights',
    content: [
      {
        subtitle: 'Access & Correction',
        body: 'You have the right to access the personal information we hold about you and to request corrections if it is inaccurate or incomplete.',
      },
      {
        subtitle: 'Deletion',
        body: 'You may request that we delete your personal information. We will honour such requests unless we are required to retain certain data by law or for legitimate business purposes (e.g., pending orders or unresolved disputes).',
      },
      {
        subtitle: 'Opt-Out of Marketing',
        body: 'You can opt out of receiving marketing emails at any time by clicking "Unsubscribe" in any email, or by emailing us at hello@crochetdwell.com.',
      },
      {
        subtitle: 'Data Portability',
        body: 'You may request a copy of your personal data in a structured, machine-readable format.',
      },
    ],
  },
  {
    icon: Mail,
    id: 'contact-us',
    title: '7. Contact Us',
    content: [
      {
        subtitle: 'Questions or Concerns?',
        body: 'If you have any questions, concerns, or requests regarding this Privacy Policy or how we handle your data, please contact us:\n\nEmail: hello@crochetdwell.com\nPhone: +92 300 1234567\nAddress: Faisalabad, Pakistan\n\nWe aim to respond to all privacy-related inquiries within 5 business days.',
      },
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Hero Header */}
      <section className="bg-[#1E1B4B] dark-section pt-32 pb-20 relative overflow-hidden">
        {/* Decorative orb */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-white transition-smooth">Home</Link>
            <span>/</span>
            <span className="text-accent font-semibold">Privacy Policy</span>
          </div>

          <div className="flex items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0 mt-1">
              <Shield className="w-7 h-7 text-accent" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent/80 mb-3 block">
                Legal · Data Protection
              </span>
              <h1 className="text-4xl md:text-6xl font-serif font-light text-[#F9EADA] leading-tight mb-4">
                Privacy Policy
              </h1>
              <p className="text-white/65 font-light max-w-xl leading-relaxed text-sm md:text-base">
                At Crochet Dwell, your privacy is important to us. This policy explains what data we collect, how we use it, and the choices you have.
              </p>
              <p className="text-white/40 text-xs mt-6 font-mono">
                Last updated: 2 August 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Table of Contents + Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

          {/* Sticky Table of Contents */}
          <aside className="lg:col-span-3 lg:sticky lg:top-28">
            <div className="bg-card border border-border/30 rounded-3xl p-6 shadow-sm">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-accent mb-5">
                Contents
              </h2>
              <nav className="space-y-2">
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="link-underline block text-xs font-medium text-foreground/70 hover:text-accent transition-smooth py-1 leading-snug"
                  >
                    {s.title}
                  </a>
                ))}
              </nav>
            </div>

            {/* Quick contact card */}
            <div className="mt-6 bg-[#FAF2E6] border border-[#0E2147]/10 rounded-3xl p-6 text-xs text-[#0E2147]">
              <Shield className="w-5 h-5 text-accent mb-3" />
              <h3 className="font-bold font-serif text-sm mb-1">Have a Question?</h3>
              <p className="font-light text-gray-700 leading-relaxed mb-3">
                Reach out to us anytime about your data or this policy.
              </p>
              <Link
                href="/contact"
                className="btn-lift inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E1B4B] text-[#F9EADA] rounded-full text-[10px] font-bold uppercase tracking-wider transition-smooth"
              >
                Contact Us →
              </Link>
            </div>
          </aside>

          {/* Policy Content */}
          <div className="lg:col-span-9 space-y-14">
            {/* Intro paragraph */}
            <div className="bg-accent/5 border border-accent/20 rounded-3xl p-8">
              <p className="text-sm text-foreground/80 leading-relaxed font-light">
                This Privacy Policy applies to the Crochet Dwell website (<strong>crochetdwell.com</strong>) and all related services. By using our website, you agree to the practices described in this policy. We encourage you to read it carefully. If you do not agree with any part of this policy, please discontinue use of our website.
              </p>
            </div>

            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28"
                >
                  {/* Section heading */}
                  <div className="flex items-center gap-3 mb-8 pb-4 border-b border-border/30">
                    <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-accent" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0E2147]">
                      {section.title}
                    </h2>
                  </div>

                  {/* Sub-sections */}
                  <div className="space-y-7">
                    {section.content.map((item, i) => (
                      <div key={i} className="pl-4 border-l-2 border-accent/20">
                        <h3 className="text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                          {item.subtitle}
                        </h3>
                        <div className="space-y-2">
                          {item.body.split('\n\n').map((paragraph, j) => (
                            <p key={j} className="text-sm text-gray-700 font-light leading-relaxed">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Policy Updates Notice */}
            <div className="bg-card border border-border/30 rounded-3xl p-8 shadow-sm">
              <h2 className="text-lg font-serif font-bold text-[#0E2147] mb-3">
                Policy Updates
              </h2>
              <p className="text-sm text-gray-700 font-light leading-relaxed">
                We may update this Privacy Policy from time to time to reflect changes in our practices, legal requirements, or for other operational reasons. When we make significant changes, we will notify you by updating the &ldquo;Last updated&rdquo; date at the top of this page. We encourage you to review this page periodically to stay informed about how we protect your information.
              </p>
            </div>

            {/* Bottom CTA */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="/contact"
                className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1E1B4B] text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth shadow-premium"
              >
                Contact Us About Privacy
              </Link>
              <Link
                href="/shop"
                className="btn-lift inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#1E1B4B] text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-[#F9EADA] rounded-full font-semibold text-sm transition-smooth"
              >
                Back to Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
