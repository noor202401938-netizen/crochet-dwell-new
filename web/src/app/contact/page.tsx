"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Send, CheckCircle2, Sparkles } from 'lucide-react';
import JsonLd from '@/components/JsonLd';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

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
          name,
          email,
          subject,
          message,
          category,
          _subject: `New Contact Submission: ${subject}`,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setCategory('general');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingNewsletter(true);

    try {
      const res = await fetch('https://formspree.io/f/xbdnveog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: newsletterEmail,
          _subject: 'Newsletter Subscription (Contact Page)',
        }),
      });

      if (res.ok) {
        setNewsletterSuccess(true);
        setNewsletterEmail('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "mainEntity": {
      "@type": "Organization",
      "name": "Crochet Dwell",
      "url": "https://crochetdwell.vercel.app",
      "logo": "https://crochetdwell.vercel.app/images/hero_crochet_collection.png",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+92-300-1234567",
        "contactType": "customer support",
        "areaServed": "PK",
        "availableLanguage": ["English", "Urdu"]
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <JsonLd data={contactSchema} />
      {/* Page Header */}
      <div className="mb-16 text-center lg:text-left">
        <h1 className="text-4xl md:text-5xl font-serif font-light text-[#0E2147] mb-2">Contact Us</h1>
        <div className="text-xs text-gray-500 font-light flex items-center justify-center lg:justify-start gap-2">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <span className="text-accent font-semibold">Contact</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Info Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-hover bg-card border border-border/30 rounded-3xl p-8 space-y-8 shadow-sm">
            <h2 className="text-lg font-serif font-bold text-[#0E2147] mb-6">Get in Touch</h2>
            
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs text-[#0E2147] uppercase tracking-wider">Email</h3>
                <p className="text-sm text-gray-700 font-medium mt-1">hello@knotandshine.com</p>
                <p className="text-[10px] text-gray-500 font-light mt-0.5">Response within 24 hours</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs text-[#0E2147] uppercase tracking-wider">Phone</h3>
                <p className="text-sm text-gray-700 font-medium mt-1">+92 300 1234567</p>
                <p className="text-[10px] text-gray-500 font-light mt-0.5">Mon-Sat, 9AM to 6PM</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/20">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs text-[#0E2147] uppercase tracking-wider">Location</h3>
                <p className="text-sm text-gray-700 font-medium mt-1">Faisalabad, Pakistan</p>
              </div>
            </div>
          </div>

          <div className="bg-[#FAF2E6] border border-[#0E2147]/5 rounded-3xl p-6 text-xs text-[#0E2147]">
            <h3 className="font-bold font-serif mb-2 text-sm">Looking for a custom design?</h3>
            <p className="leading-relaxed font-light text-gray-750">
              Select the <strong>"Custom Order Request"</strong> category in the form, specify your colors, dimensions, and styling needs, and we'll reach out with a quote!
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-8">
          <div className="bg-card border border-border/30 rounded-3xl p-8 shadow-sm">
            {success ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-[#9C7BA4] mx-auto mb-4" />
                <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Message Sent!</h2>
                <p className="text-sm text-gray-600 mb-6 max-w-sm mx-auto font-light">
                  We have received your message and will get back to you shortly. Thank you for supporting slow craft!
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="px-6 py-2.5 border border-border text-gray-700 hover:bg-gray-50 rounded-full text-xs font-semibold transition-smooth"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Your Name"
                      className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="Email Address"
                      className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Inquiry Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-xs focus:outline-none focus:border-primary text-gray-700 font-semibold input-focus"
                    >
                      <option value="general">General Feedback</option>
                      <option value="product_question">Product Question</option>
                      <option value="order_question">Order Question</option>
                      <option value="custom_order">Custom Order Request</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Subject *</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      placeholder="Subject"
                      className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Your Message *</label>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    placeholder="Your Message"
                    className="w-full bg-background border border-border/30 px-4 py-3 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-lift w-full bg-accent hover:bg-accent/90 text-primary-foreground rounded-full py-3.5 font-semibold transition-smooth disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm text-xs tracking-wider uppercase"
                >
                  <Send className="w-3.5 h-3.5" /> {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Stay Connected (Newsletter) Split Container */}
      <div className="bg-[#FAF2E6] border border-[#0E2147]/5 p-10 md:p-14 rounded-3xl shadow-sm mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5 space-y-4">
          <h2 className="text-2xl md:text-3xl font-serif font-light text-[#0E2147]">Stay Connected</h2>
          <p className="text-xs text-gray-650 font-light max-w-sm">
            Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
          </p>
          {newsletterSuccess ? (
            <div className="animate-slide-up bg-white border border-[#0E2147]/10 text-[#0E2147] rounded-3xl p-5 text-sm font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent shrink-0" />
              <span>Subscribed successfully! Thank you.</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex items-center bg-[#FFFFFF] rounded-full overflow-hidden border border-[#0E2147]/10 p-1 w-full max-w-md">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="px-4 py-2 bg-transparent text-[#0E2147] text-xs focus:outline-none flex-grow placeholder-gray-400"
                required
                disabled={submittingNewsletter}
              />
              <button
                type="submit"
                disabled={submittingNewsletter}
                className="btn-lift bg-[#0E2147] hover:bg-[#0E2147]/90 text-[#F9EADA] px-5 py-2.5 rounded-full text-xs font-bold transition-smooth uppercase tracking-wider shrink-0 disabled:opacity-50"
              >
                {submittingNewsletter ? (
                  <span className="w-3.5 h-3.5 border-2 border-[#F9EADA]/30 border-t-[#F9EADA] rounded-full animate-spin-slow" />
                ) : (
                  'Sign Up'
                )}
              </button>
            </form>
          )}
        </div>
        <div className="md:col-span-7 h-48 rounded-2xl overflow-hidden border border-[#0E2147]/10 relative shadow-sm">
          <img 
            src="/images/contact_yarn.png" 
            alt="Stay Connected Crochet Yarn" 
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
