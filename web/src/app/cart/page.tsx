"use client";

import { useCartStore } from '@/store/cartStore';
import { ShoppingBag, Trash2, ArrowRight, Minus, Plus, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Cart() {
  const router = useRouter();
  const { items, updateQuantity, removeFromCart, clearCart } = useCartStore();

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const freeShippingThreshold = 5000;
  const shippingCost = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 300;
  const total = subtotal + shippingCost;

  const handleCheckout = () => {
    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center mx-auto mb-6 border border-border">
          <ShoppingCart className="w-10 h-10 text-gray-400" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-4">Your Cart is Empty</h1>
        <p className="text-gray-600 mb-8 max-w-sm mx-auto">
          Time to add something special? Browse our collection and find your perfect handmade piece.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth shadow-premium"
        >
          Start Shopping <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Page Breadcrumb */}
      <div className="mb-10 text-center lg:text-left">
        <h1 className="text-4xl md:text-5xl font-serif font-light text-[#0E2147] mb-2">Your Cart</h1>
        <div className="text-xs text-gray-500 font-light flex items-center justify-center lg:justify-start gap-2">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <span className="text-accent font-semibold">Cart</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-card border border-border/30 rounded-3xl gap-6 shadow-sm"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-[#FAF2E6] rounded-xl border border-border/20 overflow-hidden flex items-center justify-center shrink-0 shadow-inner">
                  {item.image ? (
                    <img src={item.image} alt={item.name} loading="lazy" decoding="async" width={80} height={80} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-gray-400 font-serif">Knit</span>
                  )}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-[#0E2147] hover:text-[#9C7BA4] transition-smooth cursor-pointer text-base">
                    {item.name}
                  </h3>
                  <span className="text-[10px] text-gray-500 block mt-1">SKU: {item.sku}</span>
                  <span className="text-sm font-bold text-foreground block mt-1">
                    Rs. {item.price.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Quantity Selector & Delete */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                <div className="flex items-center border border-border/30 rounded-full bg-background px-3 py-1.5 shadow-inner">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="btn-qty text-gray-550 font-bold px-1 hover:text-foreground transition-smooth"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-4 font-semibold text-xs text-foreground">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="btn-qty text-gray-550 font-bold px-1 hover:text-foreground transition-smooth"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-base font-bold text-foreground block">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-[10px] font-semibold text-red-500 hover:text-red-700 mt-1 inline-flex items-center gap-0.5 transition-smooth uppercase tracking-wider hover:scale-105 active:scale-95"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center pt-4 border-t border-border/20">
            <button
              onClick={clearCart}
              className="text-xs font-bold text-gray-500 hover:text-red-500 transition-smooth uppercase tracking-wider"
            >
              — Clear Shopping Cart
            </button>
            <Link
              href="/shop"
              className="text-xs font-bold text-primary hover:underline transition-smooth uppercase tracking-wider"
            >
              Continue Shopping →
            </Link>
          </div>
        </div>

        {/* Cart Summary */}
        <div className="lg:col-span-4">
          <div className="bg-card border border-border/30 rounded-3xl p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-serif font-bold text-[#0E2147] pb-4 border-b border-border/25">
              Order Summary
            </h2>
            
            {/* Free shipping check */}
            {subtotal < freeShippingThreshold && (
              <div className="bg-[#FAF2E6] border border-accent/20 text-[#0E2147] rounded-2xl p-4 text-[10px] font-bold uppercase tracking-wider">
                Spend Rs. {(freeShippingThreshold - subtotal).toLocaleString()} more for FREE shipping!
              </div>
            )}

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-foreground">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span className="font-semibold text-[#0E2147] font-serif uppercase tracking-wider">
                  {shippingCost === 0 ? 'FREE' : `Rs. ${shippingCost.toLocaleString()}`}
                </span>
              </div>
            </div>

            {/* Voucher Coupon code input */}
            <div className="border-t border-border/20 pt-6">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2.5">Have a coupon?</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  className="flex-grow bg-background border border-border/30 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-primary placeholder-gray-500/50 input-focus"
                />
                <button
                  type="button"
                  className="bg-primary/10 hover:bg-primary/20 text-[#0E2147] border border-border/30 px-4 py-2.5 rounded-xl text-xs font-semibold transition-smooth"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center text-base font-bold border-t border-border/25 pt-4">
              <span className="text-foreground">Total</span>
              <span className="text-xl text-foreground font-serif">Rs. {total.toLocaleString()}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="btn-lift btn-ripple w-full bg-accent hover:bg-accent/90 text-primary-foreground rounded-full py-3.5 font-semibold transition-smooth flex items-center justify-center gap-2 shadow-sm text-xs tracking-wider uppercase"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Trust Row */}
      <div className="mt-24 pt-10 border-t border-border/30 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card-hover bg-card border border-border/20 rounded-2xl p-6 flex items-center gap-4 shadow-sm cursor-default">
          <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/10">
            <span className="text-[10px]">✦</span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Secure Payment</h4>
            <p className="text-[10px] text-gray-500 font-light mt-0.5">100% secure SSL checkout protection</p>
          </div>
        </div>
        <div className="card-hover bg-card border border-border/20 rounded-2xl p-6 flex items-center gap-4 shadow-sm cursor-default">
          <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/10">
            <span className="text-[10px]">✦</span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Easy Returns</h4>
            <p className="text-[10px] text-gray-500 font-light mt-0.5">Hassle-free 7-day exchange policies</p>
          </div>
        </div>
        <div className="card-hover bg-card border border-border/20 rounded-2xl p-6 flex items-center gap-4 shadow-sm cursor-default">
          <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/10">
            <span className="text-[10px]">✦</span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Worldwide Shipping</h4>
            <p className="text-[10px] text-gray-500 font-light mt-0.5">Carefully packaged &amp; hand-delivered fast</p>
          </div>
        </div>
      </div>
    </div>
  );
}
