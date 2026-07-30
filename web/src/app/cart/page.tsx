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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-serif font-bold text-gray-900 mb-10">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-card border border-border/50 rounded-3xl gap-6"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-white rounded-xl border border-border flex items-center justify-center shrink-0">
                  <span className="text-xs text-gray-400 font-serif">Knit</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 hover:text-primary transition-smooth cursor-pointer">
                    {item.name}
                  </h3>
                  <span className="text-xs text-gray-500 block mt-1">SKU: {item.sku}</span>
                  <span className="text-sm font-bold text-gray-950 block mt-1">
                    Rs. {item.price.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Quantity Selector & Delete */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                <div className="flex items-center border border-border rounded-full bg-white px-3 py-1">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="text-gray-500 font-bold px-1 hover:text-gray-900"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-3 font-semibold text-sm text-gray-900">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="text-gray-500 font-bold px-1 hover:text-gray-900"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-base font-bold text-gray-900 block">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-xs font-semibold text-red-500 hover:text-red-700 mt-1 inline-flex items-center gap-0.5 transition-smooth"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center pt-4">
            <button
              onClick={clearCart}
              className="text-sm font-semibold text-gray-500 hover:text-red-500 transition-smooth"
            >
              Clear Shopping Cart
            </button>
            <Link
              href="/shop"
              className="text-sm font-semibold text-primary hover:underline transition-smooth"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Cart Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-premium">
            <h2 className="text-xl font-serif font-bold text-gray-900 mb-6 pb-4 border-b border-border">
              Order Summary
            </h2>
            
            {/* Free shipping check */}
            {subtotal < freeShippingThreshold && (
              <div className="bg-primary/10 border border-primary/20 text-primary rounded-2xl p-4 text-xs font-semibold mb-6">
                Spend Rs. {(freeShippingThreshold - subtotal).toLocaleString()} more for FREE shipping!
              </div>
            )}

            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-900">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold text-gray-900">
                  {shippingCost === 0 ? 'FREE' : `Rs. ${shippingCost.toLocaleString()}`}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center text-lg font-bold border-t border-border pt-4 mb-8">
              <span className="text-gray-900">Total</span>
              <span className="text-2xl text-gray-950 font-serif">Rs. {total.toLocaleString()}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-gray-900 text-white rounded-full py-4 font-semibold hover:bg-primary transition-smooth flex items-center justify-center gap-2 shadow-premium"
            >
              Proceed to Checkout <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
