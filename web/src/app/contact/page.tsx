"use client";

import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          category,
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-4">Contact Us</h1>
        <p className="text-gray-600">Have a question or want to order a custom crochet piece? Send us a message!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Info Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-card border border-border/50 rounded-3xl p-8 space-y-6">
            <h2 className="text-xl font-serif font-bold text-gray-900 mb-4 pb-2 border-b border-border">Workshop Info</h2>
            
            <div className="flex gap-4 items-start">
              <Mail className="w-5 h-5 text-primary shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-sm text-gray-900">Email</h3>
                <p className="text-sm text-gray-600">hello@crochetdwell.pk</p>
                <p className="text-xs text-gray-400">Response within 24 hours</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <Phone className="w-5 h-5 text-primary shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-sm text-gray-900">Phone</h3>
                <p className="text-sm text-gray-600">+92-300-1234567</p>
                <p className="text-xs text-gray-400">Mon-Sat, 9AM to 6PM</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <MapPin className="w-5 h-5 text-primary shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-sm text-gray-900">Location</h3>
                <p className="text-sm text-gray-600">Model Town, Faisalabad, Pakistan</p>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/10 rounded-3xl p-6 text-sm text-primary">
            <h3 className="font-bold font-serif mb-2">Looking for a custom design?</h3>
            <p className="leading-relaxed">
              Select the <strong>"Custom Order"</strong> category in the form, specify your colors, dimensions, and styling needs, and we'll reach out with a quote!
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-150 rounded-3xl p-8 shadow-premium">
            {success ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Message Sent!</h2>
                <p className="text-gray-600 mb-6 max-w-sm mx-auto">
                  We have received your message and will get back to you shortly. Thank you for supporting local craft!
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="px-6 py-2 border border-border text-gray-700 hover:bg-gray-50 rounded-full text-sm font-semibold transition-smooth"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Jane Doe"
                      className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="jane@example.com"
                      className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Inquiry Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                    >
                      <option value="general">General Feedback</option>
                      <option value="product_question">Product Question</option>
                      <option value="order_question">Order Question</option>
                      <option value="custom_order">Custom Order Request</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Subject *</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      placeholder="Inquiry about blanket colors"
                      className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Message *</label>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    placeholder="Describe your request in detail..."
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gray-900 text-white rounded-full py-4 font-semibold hover:bg-primary transition-smooth disabled:opacity-50 flex items-center justify-center gap-2 shadow-premium"
                >
                  <Send className="w-4 h-4" /> {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* FAQ & Support Information */}
      <div className="mt-24 border-t border-border pt-16">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Help & Guidelines</h2>
          <p className="text-sm text-gray-500">Quick answers to common questions about orders, shipping, and custom designs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div id="faq" className="space-y-6 scroll-mt-24">
            <h3 className="text-lg font-serif font-bold text-gray-900 border-b border-border pb-3">FAQ</h3>
            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Do you take custom orders?</h4>
                <p className="font-light leading-relaxed">Yes! Select "Custom Order Request" in the form above. Provide specifications like dimensions, yarn colors, or bead types, and our team will get back to you.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">How do I care for my crochet pieces?</h4>
                <p className="font-light leading-relaxed">We recommend hand washing in cold water with mild detergent and laying flat to dry. Do not wring or use bleach to preserve stitch integrity.</p>
              </div>
            </div>
          </div>

          <div id="shipping" className="space-y-6 scroll-mt-24">
            <h3 className="text-lg font-serif font-bold text-gray-900 border-b border-border pb-3">Shipping Info</h3>
            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <h4 className="font-bold text-gray-900 mb-1">What are the delivery areas?</h4>
                <p className="font-light leading-relaxed">We deliver nationwide across Pakistan including Karachi, Lahore, Islamabad, Faisalabad, Peshawar, and Quetta.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">How long does shipping take?</h4>
                <p className="font-light leading-relaxed">Standard orders are dispatched within 24-48 hours and arrive in 3-5 business days. Custom orders take 10-14 days to craft and ship.</p>
              </div>
            </div>
          </div>

          <div id="returns" className="space-y-6 scroll-mt-24">
            <h3 className="text-lg font-serif font-bold text-gray-900 border-b border-border pb-3">Returns & Exchanges</h3>
            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <h4 className="font-bold text-gray-900 mb-1">What is your return policy?</h4>
                <p className="font-light leading-relaxed">We accept returns of unused, unworn items in their original packaging within 14 days of delivery. Returns are free and processed as store credit.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Are custom orders returnable?</h4>
                <p className="font-light leading-relaxed">Because custom orders are custom-tailored to your specifications, they are final sale and cannot be returned unless they arrive damaged.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
