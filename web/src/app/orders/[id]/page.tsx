"use client";

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Download, Package, Truck, Smile, Calendar, ArrowRight, Star, MessageSquareQuote, X } from 'lucide-react';

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  street: string;
  city: string;
  postalCode: string;
  shippingMethod: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export default function OrderSuccess({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [returnRequest, setReturnRequest] = useState<any>(null);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('Defective/Damaged');
  const [returnExplanation, setReturnExplanation] = useState('');
  const [returnQuantities, setReturnQuantities] = useState<Record<string, number>>({});
  const [returnSelected, setReturnSelected] = useState<Record<string, boolean>>({});
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [returnError, setReturnError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setOrder(null);
        } else {
          setOrder(data);
          if (data?.items) {
            const initialQuantities: Record<string, number> = {};
            const initialSelected: Record<string, boolean> = {};
            data.items.forEach((item: any) => {
              initialQuantities[item.productId] = 1;
              initialSelected[item.productId] = false;
            });
            setReturnQuantities(initialQuantities);
            setReturnSelected(initialSelected);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setOrder(null);
        setLoading(false);
      });

    // Check if current user is admin
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.isAdmin) {
          setIsAdmin(true);
        }
      })
      .catch((err) => {
        console.error('Auth check error:', err);
      });

    // Fetch active return request
    fetch(`/api/orders/${id}/returns`)
      .then((res) => res.json())
      .then((data) => {
        if (data.returnRequest) {
          setReturnRequest(data.returnRequest);
        }
      })
      .catch((err) => console.error('Fetch return request error:', err));
  }, [id]);

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReturn(true);
    setReturnError(null);

    const itemsToReturn = order?.items
      .filter((item) => returnSelected[item.productId])
      .map((item) => ({
        productId: item.productId,
        quantity: returnQuantities[item.productId] || 1,
      }));

    if (!itemsToReturn || itemsToReturn.length === 0) {
      setReturnError('Please select at least one item to return.');
      setSubmittingReturn(false);
      return;
    }

    try {
      const res = await fetch(`/api/orders/${id}/returns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: returnReason,
          explanation: returnExplanation,
          items: itemsToReturn,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setReturnRequest(data.returnRequest);
        setIsReturnModalOpen(false);
      } else {
        setReturnError(data.error || 'Failed to submit return request');
      }
    } catch {
      setReturnError('An error occurred. Please try again.');
    } finally {
      setSubmittingReturn(false);
    }
  };

  useEffect(() => {
    if (!loading && order && typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get('print') === 'true') {
        const handleAfterPrint = () => {
          if (window.parent) {
            window.parent.postMessage({ type: 'INVOICE_PRINT_DONE' }, '*');
          }
        };
        window.addEventListener('afterprint', handleAfterPrint);

        const timer = setTimeout(() => {
          window.print();
        }, 1000);

        return () => {
          clearTimeout(timer);
          window.removeEventListener('afterprint', handleAfterPrint);
        };
      }
    }
  }, [loading, order]);

  if (loading) return <div className="text-center py-20">Loading order status...</div>;
  if (!order) return <div className="text-center py-20">Order not found.</div>;

  // Status mapping
  const statuses = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStatusIndex = statuses.indexOf(order.status.toLowerCase());

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Thank you card */}
      <div className="bg-card border border-border/50 rounded-3xl p-8 text-center mb-10 shadow-premium no-print">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Thank you, {order.customerName}!</h1>
        <p className="text-gray-600 mb-4">Your order has been placed successfully and is confirmed.</p>
        <div className="inline-block bg-white border border-border px-4 py-2 rounded-xl text-sm font-semibold text-gray-900">
          Order Number: {order.orderNumber}
        </div>
      </div>

      {/* Package Tracking Visualizer */}
      <div className="bg-white border border-gray-150 rounded-3xl p-8 mb-10 shadow-premium no-print">
        <h2 className="text-xl font-serif font-bold text-gray-900 mb-8 flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary" /> Delivery Status Tracking
        </h2>
        
        <div className="relative flex flex-col md:flex-row justify-between items-center gap-8 md:gap-4">
          {/* Progress Line */}
          <div className="absolute left-4 md:left-[10%] md:right-[10%] top-6 bottom-6 md:bottom-auto md:h-1 bg-gray-100 z-0 w-1 md:w-auto" />
          <div 
            className="absolute left-4 md:left-[10%] top-6 bottom-6 md:bottom-auto md:h-1 bg-primary z-0 w-1 md:w-auto transition-smooth"
            style={{ 
              height: typeof window !== 'undefined' && window.innerWidth < 768 ? `${(currentStatusIndex / 3) * 100}%` : 'auto',
              width: typeof window !== 'undefined' && window.innerWidth >= 768 ? `${(currentStatusIndex / 3) * 80}%` : 'auto'
            }}
          />

          {/* Steps */}
          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 0 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 1</span>
              <span className="block font-medium text-sm text-gray-600">Order Placed</span>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 1 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <Package className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 2</span>
              <span className="block font-medium text-sm text-gray-600">Crafting & Packing</span>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 2 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <Truck className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 3</span>
              <span className="block font-medium text-sm text-gray-600">Shipped</span>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-4 z-10 w-full md:w-auto relative">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${currentStatusIndex >= 3 ? 'bg-primary text-white' : 'bg-gray-150 text-gray-500'}`}>
              <Smile className="w-5 h-5" />
            </span>
            <div className="text-left md:text-center mt-2">
              <span className="block font-bold text-xs text-gray-900 uppercase">Step 4</span>
              <span className="block font-medium text-sm text-gray-600">Delivered</span>
            </div>
          </div>
        </div>
      </div>

      {/* Delivered Order - Leave a Review Section */}
      {order.status.toLowerCase() === 'delivered' && (
        <OrderReviewSection items={order.items} />
      )}

      {/* Returns & Refunds Section */}
      {order.status.toLowerCase() === 'delivered' && (
        <div className="bg-card border border-border/50 rounded-3xl p-8 mb-10 shadow-premium animate-fade-in no-print">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-gray-900 mb-1">Returns & Refunds</h2>
              <p className="text-sm text-gray-500">You can request a return or refund for this order within 7 days of delivery.</p>
            </div>
            {!returnRequest ? (
              <button
                onClick={() => setIsReturnModalOpen(true)}
                className="px-6 py-2.5 bg-[#1E1B4B] text-white rounded-full text-xs font-semibold hover:bg-primary transition-smooth shrink-0 shadow-sm btn-lift"
              >
                Request Return / Refund
              </button>
            ) : (
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize ${
                returnRequest.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                returnRequest.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                Return Request: {returnRequest.status}
              </span>
            )}
          </div>

          {returnRequest && (
            <div className="mt-6 border-t border-border pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h4 className="font-bold text-gray-700 text-xs uppercase mb-1">Return Details</h4>
                  <p className="text-gray-900 font-medium">Reason: <span className="text-gray-800 font-normal">{returnRequest.reason}</span></p>
                  {returnRequest.explanation && (
                    <p className="text-gray-900 font-medium mt-1">Explanation: <span className="text-gray-800 font-normal">{returnRequest.explanation}</span></p>
                  )}
                  <p className="text-gray-500 text-xs mt-2">Requested on: {new Date(returnRequest.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-700 text-xs uppercase mb-1 font-semibold">Status Update</h4>
                  {returnRequest.status === 'pending' && (
                    <p className="text-gray-600">Your request is currently under review by our operations team.</p>
                  )}
                  {returnRequest.status === 'approved' && (
                    <div className="space-y-3">
                      <p className="text-emerald-700 font-bold">Approved refund: Rs. {Number(returnRequest.refundAmount).toLocaleString()}</p>
                      {returnRequest.adminComment && (
                        <p className="text-gray-800 text-xs bg-gray-50 p-2.5 rounded-xl border border-gray-100">{returnRequest.adminComment}</p>
                      )}
                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-xs text-emerald-800 flex flex-col gap-3">
                        <div className="flex items-start gap-2.5">
                          <svg className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.012 2c-5.506 0-9.988 4.482-9.988 9.988 0 1.761.46 3.473 1.332 4.978L2 22l5.233-1.372c1.447.789 3.076 1.205 4.773 1.205h.005c5.505 0 9.988-4.482 9.988-9.988 0-2.67-1.039-5.18-2.925-7.067C17.189 3.039 14.682 2 12.012 2zm5.727 14.18c-.246.69-1.2 1.27-1.654 1.34-.413.06-.953.08-1.547-.11-.366-.12-.83-.29-1.393-.53-2.39-1.01-3.92-3.44-4.04-3.6-.12-.16-.97-1.29-.97-2.47 0-1.18.62-1.76.84-2.01.23-.25.5-.31.66-.31h.47c.15 0 .36.01.52.39.17.39.59 1.43.64 1.54.05.11.08.24 0 .4-.08.16-.12.26-.24.4-.12.14-.26.31-.37.42-.12.12-.25.26-.11.51.14.25.64 1.05 1.38 1.71.95.84 1.74 1.11 1.99 1.23.25.12.39.1.53-.06.14-.16.62-.72.78-.97.16-.25.32-.21.54-.13.22.08 1.41.67 1.65.79.24.12.39.18.45.28.06.1.06.57-.18 1.26z"/>
                          </svg>
                          <div>
                            <span className="font-bold block mb-0.5 text-emerald-950">Important Logistics Note:</span>
                            We will contact you on WhatsApp at **03290201244** shortly to coordinate the item pickup and complete your refund process. Please follow the instructions provided there.
                          </div>
                        </div>
                        <div className="pl-7 no-print">
                          <a 
                            href={`https://wa.me/923290201244?text=Hi%2C%2520I%27m%2520inquiring%2520about%2520my%2520return%2520for%2520order%2520%23${order.orderNumber}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-emerald-950 rounded-xl text-[11px] font-bold transition-smooth shadow-sm"
                          >
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                              <path d="M12.012 2c-5.506 0-9.988 4.482-9.988 9.988 0 1.761.46 3.473 1.332 4.978L2 22l5.233-1.372c1.447.789 3.076 1.205 4.773 1.205h.005c5.505 0 9.988-4.482 9.988-9.988 0-2.67-1.039-5.18-2.925-7.067C17.189 3.039 14.682 2 12.012 2zm5.727 14.18c-.246.69-1.2 1.27-1.654 1.34-.413.06-.953.08-1.547-.11-.366-.12-.83-.29-1.393-.53-2.39-1.01-3.92-3.44-4.04-3.6-.12-.16-.97-1.29-.97-2.47 0-1.18.62-1.76.84-2.01.23-.25.5-.31.66-.31h.47c.15 0 .36.01.52.39.17.39.59 1.43.64 1.54.05.11.08.24 0 .4-.08.16-.12.26-.24.4-.12.14-.26.31-.37.42-.12.12-.25.26-.11.51.14.25.64 1.05 1.38 1.71.95.84 1.74 1.11 1.99 1.23.25.12.39.1.53-.06.14-.16.62-.72.78-.97.16-.25.32-.21.54-.13.22.08 1.41.67 1.65.79.24.12.39.18.45.28.06.1.06.57-.18 1.26z"/>
                            </svg>
                            Chat with Support on WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                  {returnRequest.status === 'rejected' && (
                    <div>
                      <p className="text-red-700 font-semibold font-bold">This return request has been rejected.</p>
                      {returnRequest.adminComment && (
                        <p className="text-gray-800 text-xs mt-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100">{returnRequest.adminComment}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Return Request Modal */}
      {isReturnModalOpen && order && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-border/50 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-serif font-bold text-gray-900">Request Return & Refund</h3>
              <button onClick={() => setIsReturnModalOpen(false)} className="p-1 hover:bg-gray-100 rounded-full transition-smooth">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="space-y-6">
              {returnError && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">
                  {returnError}
                </div>
              )}

              {/* Items Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-3">Select Items to Return</label>
                <div className="space-y-3.5">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between gap-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={!!returnSelected[item.productId]}
                          onChange={(e) => setReturnSelected({
                            ...returnSelected,
                            [item.productId]: e.target.checked
                          })}
                          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                        />
                        <div>
                          <span className="font-semibold text-sm text-gray-900 block">{item.name}</span>
                          <span className="text-xs text-gray-500">Rs. {item.price.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      {returnSelected[item.productId] && (
                        <div className="flex items-center gap-2">
                          <label className="text-[10px] text-gray-400 uppercase font-bold">Qty:</label>
                          <select
                            value={returnQuantities[item.productId] || 1}
                            onChange={(e) => setReturnQuantities({
                              ...returnQuantities,
                              [item.productId]: parseInt(e.target.value)
                            })}
                            className="bg-white border border-border px-2 py-1 rounded-lg text-xs"
                          >
                            {Array.from({ length: item.quantity }, (_, idx) => idx + 1).map((qty) => (
                              <option key={qty} value={qty}>{qty}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Reason for Return</label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full bg-card border border-border p-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="Defective/Damaged">Defective/Damaged Item</option>
                  <option value="Incorrect Product">Incorrect Product Received</option>
                  <option value="Quality Issues">Quality Not as Expected</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Explanation */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Detailed Explanation (Optional)</label>
                <textarea
                  rows={3}
                  value={returnExplanation}
                  onChange={(e) => setReturnExplanation(e.target.value)}
                  placeholder="Provide details about why you want to return these items..."
                  className="w-full bg-card border border-border p-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-3 justify-end pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsReturnModalOpen(false)}
                  className="px-5 py-2.5 border border-border rounded-full text-xs font-semibold text-gray-700 hover:bg-gray-55 transition-smooth"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="px-6 py-2.5 bg-gray-900 text-white rounded-full text-xs font-semibold hover:bg-primary transition-smooth disabled:opacity-50"
                >
                  {submittingReturn ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delivered Order - Leave a Review Section */}
      {order.status.toLowerCase() === 'delivered' && (
        <OrderReviewSection items={order.items} />
      )}

      {/* Invoice Details */}
      <div id="invoice-print-area" className="bg-card border border-border/50 rounded-3xl p-8 shadow-premium">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
          <h2 className="text-2xl font-serif font-bold text-gray-900">Order Details & Receipt</h2>
          {isAdmin && (
            <button
              id="print-invoice-btn"
              onClick={() => window.print()}
              className="px-4 py-2 border border-border bg-white text-gray-700 rounded-xl hover:bg-gray-55 text-xs font-semibold flex items-center gap-1"
            >
              <Download className="w-4 h-4" /> Print Invoice
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm mb-8">
          <div>
            <h3 className="font-bold text-gray-500 uppercase text-xs mb-2">Shipping Information</h3>
            <p className="font-semibold text-gray-900">{order.customerName}</p>
            <p className="text-gray-700 mt-1">{order.street}</p>
            <p className="text-gray-700">{order.city}, {order.postalCode}</p>
            <p className="text-gray-600 mt-1">Phone: {order.customerPhone}</p>
          </div>
          <div>
            <h3 className="font-bold text-gray-500 uppercase text-xs mb-2">Payment Details</h3>
            <p className="text-gray-700">Method: <span className="font-semibold capitalize">{order.paymentMethod}</span></p>
            <p className="text-gray-700">Status: <span className="font-semibold capitalize text-green-600">{order.paymentStatus}</span></p>
            <p className="text-gray-600 mt-1">Placed: {new Date(order.createdAt).toLocaleString()}</p>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="border-t border-border pt-6 mb-6">
          <h3 className="font-bold text-gray-500 uppercase text-xs mb-4">Items Summary</h3>
          <div className="space-y-4">
            {order.items.map((i) => (
              <div key={i.productId} className="flex justify-between items-center text-sm">
                <div>
                  <span className="font-bold text-gray-900 block">{i.name}</span>
                  <span className="text-xs text-gray-500">Qty: {i.quantity} @ Rs. {i.price.toLocaleString()}</span>
                </div>
                <span className="font-semibold text-gray-900">Rs. {(i.price * i.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="border-t border-border pt-4 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-semibold text-gray-900">Rs. {order.subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Shipping</span>
            <span className="font-semibold text-gray-900">Rs. {order.shippingCost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-base font-bold border-t border-border pt-4">
            <span className="text-gray-900">Paid Total</span>
            <span className="text-xl text-gray-950 font-serif">Rs. {order.totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="text-center mt-10 no-print">
        <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth text-sm">
          Return to Shop <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Print CSS Rules */}
      <style>{`
        @media print {
          /* Hide Navbar, Footer, and non-print layout cards */
          header, footer, nav, .no-print, #print-invoice-btn {
            display: none !important;
          }
          
          body {
            background: white !important;
            color: black !important;
          }

          #invoice-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }

          /* Page size and layout margin overrides */
          @page {
            size: auto;
            margin: 15mm 10mm 15mm 10mm;
          }
        }
      `}</style>
    </div>
  );
}

function OrderReviewSection({ items }: { items: OrderItem[] }) {
  const [selectedProductId, setSelectedProductId] = useState(items[0]?.productId || '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!selectedProductId || !title) {
      setError('Please select a product and write a review title.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProductId,
          rating,
          title,
          content,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        setError(data.error || 'Failed to submit review');
      }
    } catch {
      setError('An error occurred while submitting your review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-card border border-primary/20 rounded-3xl p-8 mb-10 shadow-premium no-print">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-200">
          <Star className="w-5 h-5 fill-current" />
        </div>
        <div>
          <h2 className="text-xl font-serif font-bold text-gray-900">Your Order has been Delivered!</h2>
          <p className="text-xs text-gray-500">Share your experience with other handmade crochet enthusiasts.</p>
        </div>
      </div>

      {submitted ? (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center animate-slide-up">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <h3 className="font-bold text-base mb-1">Thank you for your feedback!</h3>
          <p className="text-xs text-emerald-700">Your review is published and synced live across the site.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmitReview} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Select Item to Review</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-background border border-border px-4 py-3 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:border-primary"
            >
              {items.map((i) => (
                <option key={i.productId} value={i.productId}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1.5 focus:outline-none transition-transform hover:scale-110"
                >
                  <Star className={`w-6 h-6 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Review Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Absolutely loved the quality and craftsmanship!"
              className="w-full bg-background border border-border px-4 py-3 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Review Details (Optional)</label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tell us what you liked about this item..."
              className="w-full bg-background border border-border px-4 py-3 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-lift bg-primary text-white text-xs font-semibold px-6 py-3 rounded-xl transition-smooth disabled:opacity-50"
          >
            {submitting ? 'Submitting Review...' : 'Submit Verified Review'}
          </button>
        </form>
      )}
    </div>
  );
}
