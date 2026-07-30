"use client";

import { useCartStore } from '@/store/cartStore';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ShieldCheck, CreditCard, Wallet, AlertCircle } from 'lucide-react';

export default function Checkout() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const [shippingCost, setShippingCost] = useState(300);
  const total = subtotal + shippingCost;

  // Checkout Steps: 1 = Shipping, 2 = Payment, 3 = Review
  const [step, setStep] = useState(1);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  
  // Payment Details (Mock)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [walletPhone, setWalletPhone] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!name || !email || !phone || !street || !city || !postalCode) {
        setError('Please fill in all shipping fields');
        return;
      }
      setError(null);
      setStep(2);
    }
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    setError(null);

    const orderPayload = {
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      street,
      city,
      postalCode,
      shippingMethod: shippingMethod === 'standard' ? 'Standard Delivery' : 'Express Delivery',
      paymentMethod,
      subtotal,
      shippingCost,
      totalAmount: total,
      items: items.map((i) => ({
        productId: i.id,
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        image: i.image,
      })),
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) throw new Error('Order creation failed');
      const order = await res.json();
      
      clearCart();
      router.push(`/orders/${order.id}`);
    } catch (err) {
      setError('Could not process transaction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">No items to checkout</h1>
        <button onClick={() => router.push('/shop')} className="px-6 py-2 bg-gray-900 text-white rounded-full font-semibold">Start Shopping</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-serif font-bold text-gray-900 mb-10">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-8 flex items-center gap-2 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Steps Indicator */}
      <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-150">
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 1 ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}>1</span>
          <span className="font-semibold text-sm text-gray-900">Shipping</span>
        </div>
        <div className="h-px bg-gray-200 w-12" />
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 2 ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}>2</span>
          <span className="font-semibold text-sm text-gray-900">Payment & Review</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Step Content */}
        <div className="lg:col-span-2">
          {step === 1 && (
            <form onSubmit={handleNextStep} className="space-y-6">
              <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">Delivery Address</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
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
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+923000000000"
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Street Address *</label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    required
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">City *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    placeholder="Faisalabad"
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Postal Code *</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                    placeholder="38000"
                    className="w-full bg-card border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <h2 className="text-2xl font-serif font-bold text-gray-900 pt-6 mb-6">Delivery Speed</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`p-5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-smooth ${shippingMethod === 'standard' ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'standard'}
                    onChange={() => {
                      setShippingMethod('standard');
                      setShippingCost(subtotal >= 5000 ? 0 : 300);
                    }}
                    className="sr-only"
                  />
                  <div>
                    <span className="block font-bold text-gray-950">Standard Delivery</span>
                    <span className="block text-xs text-gray-500 mt-1">3-5 business days</span>
                  </div>
                  <span className="block text-base font-bold text-gray-900 mt-4">
                    {subtotal >= 5000 ? 'FREE' : 'Rs. 300'}
                  </span>
                </label>

                <label className={`p-5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-smooth ${shippingMethod === 'express' ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'express'}
                    onChange={() => {
                      setShippingMethod('express');
                      setShippingCost(700);
                    }}
                    className="sr-only"
                  />
                  <div>
                    <span className="block font-bold text-gray-950">Express Delivery</span>
                    <span className="block text-xs text-gray-500 mt-1">1-2 business days</span>
                  </div>
                  <span className="block text-base font-bold text-gray-900 mt-4">Rs. 700</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth shadow-premium"
              >
                Continue to Payment
              </button>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">Select Payment Method</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  onClick={() => setPaymentMethod('stripe')}
                  className={`p-5 rounded-2xl border flex flex-col items-center gap-3 transition-smooth ${paymentMethod === 'stripe' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-gray-100'}`}
                >
                  <CreditCard className="w-8 h-8 text-primary" />
                  <span className="font-bold text-sm text-gray-900">Credit/Debit Card</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('jazzCash')}
                  className={`p-5 rounded-2xl border flex flex-col items-center gap-3 transition-smooth ${paymentMethod === 'jazzCash' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-gray-100'}`}
                >
                  <Wallet className="w-8 h-8 text-primary" />
                  <span className="font-bold text-sm text-gray-900">JazzCash Wallet</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('easypaisa')}
                  className={`p-5 rounded-2xl border flex flex-col items-center gap-3 transition-smooth ${paymentMethod === 'easypaisa' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-gray-100'}`}
                >
                  <Wallet className="w-8 h-8 text-primary" />
                  <span className="font-bold text-sm text-gray-900">Easypaisa Wallet</span>
                </button>
              </div>

              {/* Simulated Fields */}
              <div className="p-6 bg-card border border-border rounded-2xl space-y-4">
                {paymentMethod === 'stripe' ? (
                  <>
                    <h3 className="font-bold text-gray-900">Card Payment Details</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          className="w-full bg-white border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12/28"
                            className="w-full bg-white border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 mb-1">CVC</label>
                          <input
                            type="text"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="123"
                            className="w-full bg-white border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="font-bold text-gray-900">Mobile Wallet Details ({paymentMethod === 'jazzCash' ? 'JazzCash' : 'Easypaisa'})</h3>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Account Mobile Number</label>
                      <input
                        type="tel"
                        value={walletPhone}
                        onChange={(e) => setWalletPhone(e.target.value)}
                        placeholder="03001234567"
                        className="w-full bg-white border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 border border-border bg-white text-gray-700 rounded-full hover:bg-gray-50 font-semibold transition-smooth"
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                  className="flex-grow py-3.5 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth disabled:opacity-50 flex items-center justify-center gap-1 shadow-premium"
                >
                  {submitting ? 'Processing Payment...' : 'Confirm and Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Details Panel */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-premium">
            <h2 className="text-xl font-serif font-bold text-gray-900 mb-6 pb-4 border-b border-border">Order Review</h2>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6">
              {items.map((i) => (
                <div key={i.id} className="flex justify-between items-center gap-4 text-sm">
                  <div className="flex-grow">
                    <span className="font-bold text-gray-900 block">{i.name}</span>
                    <span className="text-xs text-gray-500">Qty: {i.quantity}</span>
                  </div>
                  <span className="font-semibold text-gray-900">Rs. {(i.price * i.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="space-y-4 text-sm pt-4 border-t border-border mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-900">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold text-gray-900">Rs. {shippingCost.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-lg font-bold border-t border-border pt-4">
              <span className="text-gray-900">Total</span>
              <span className="text-xl text-gray-950 font-serif">Rs. {total.toLocaleString()}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-6 bg-white p-3 rounded-xl border border-border/80">
              <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
              <span>Checkout is secured and encrypted. Payment details are fully sandbox simulated.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
