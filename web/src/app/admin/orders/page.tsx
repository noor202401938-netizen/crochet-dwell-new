"use client";

import { useEffect, useState } from 'react';
import { ShoppingCart, Edit, Info, Eye, Check, Download, Star, Mail, CheckCircle2 } from 'lucide-react';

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
  reviewRequested: boolean;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [requestingReview, setRequestingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const handleDownloadInvoice = (order: Order) => {
    // Check if an iframe for this order print already exists, remove it
    const existingIframe = document.getElementById('invoice-print-iframe');
    if (existingIframe) {
      existingIframe.remove();
    }

    // Create a hidden iframe
    const iframe = document.createElement('iframe');
    iframe.id = 'invoice-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.left = '0';
    iframe.style.top = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.opacity = '0';
    iframe.style.border = '0';
    
    // Set source to the order page with print=true query param
    iframe.src = `/orders/${order.id}?print=true`;
    
    document.body.appendChild(iframe);
  };

  const handleRequestReview = async (orderId: string) => {
    setRequestingReview(true);
    setReviewMessage(null);
    try {
      const res = await fetch('/api/admin/request-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (res.ok) {
        setReviewMessage('Review request added to customer dashboard successfully!');
        setOrders(
          orders.map((o) => (o.id === orderId ? { ...o, reviewRequested: true } : o))
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder({ ...selectedOrder, reviewRequested: true });
        }
      } else {
        alert(data.error || 'Failed to send review request');
      }
    } catch {
      alert('Error requesting review');
    } finally {
      setRequestingReview(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'INVOICE_PRINT_DONE') {
        const iframe = document.getElementById('invoice-print-iframe');
        if (iframe) {
          iframe.remove();
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : (data.data || []);
        setOrders(list);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const isShipped = newStatus.toLowerCase() === 'shipped';
        setOrders(
          orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: newStatus,
                  ...(isShipped && { reviewRequested: true }),
                }
              : o
          )
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder({
            ...selectedOrder,
            status: newStatus,
            ...(isShipped && { reviewRequested: true }),
          });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-20">Loading orders...</div>;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Order Management</h1>
        <p className="text-sm text-gray-500">Track and fulfill customer purchases.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Orders List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200/80 shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-500 font-bold">
                  <th className="p-6">Order</th>
                  <th className="p-6">Customer</th>
                  <th className="p-6">Date</th>
                  <th className="p-6 text-right">Total</th>
                  <th className="p-6">Status</th>
                  <th className="p-6 text-center">Detail</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-12 text-gray-500 italic">No orders received yet.</td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 last:border-none text-gray-700 hover:bg-gray-55/30">
                      <td className="p-6 font-bold text-gray-900 text-xs font-mono">{order.orderNumber}</td>
                      <td className="p-6">
                        <span className="font-semibold block text-gray-900">{order.customerName}</span>
                        <span className="text-xs text-gray-500">{order.customerPhone}</span>
                      </td>
                      <td className="p-6 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="p-6 text-right font-semibold">Rs. {order.totalAmount.toLocaleString()}</td>
                      <td className="p-6">
                        <select
                          value={order.status.toLowerCase()}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="bg-card border border-border px-3 py-1.5 rounded-xl text-xs focus:outline-none focus:border-primary capitalize font-medium text-gray-800"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                      <td className="p-6 text-center">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 bg-gray-50 hover:bg-primary/10 text-gray-600 hover:text-primary rounded-xl transition-smooth"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Details Panel */}
        <div className="lg:col-span-1">
          {selectedOrder ? (
            <div className="bg-white border border-gray-250 rounded-3xl p-6 shadow-premium space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div>
                  <h2 className="font-serif font-bold text-lg text-gray-900">{selectedOrder.orderNumber}</h2>
                  <span className="text-xs text-gray-500">{new Date(selectedOrder.createdAt).toLocaleString()}</span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary capitalize">
                  {selectedOrder.status}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-2">Customer Details</h3>
                <p className="font-bold text-sm text-gray-900">{selectedOrder.customerName}</p>
                <p className="text-xs text-gray-600 mt-0.5">{selectedOrder.customerEmail}</p>
                <p className="text-xs text-gray-600">{selectedOrder.customerPhone}</p>
              </div>

              <div>
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-2">Shipping Address</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{selectedOrder.street}</p>
                <p className="text-sm text-gray-700">{selectedOrder.city}, {selectedOrder.postalCode}</p>
              </div>

              <div>
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-2">Payment Info</h3>
                <p className="text-sm text-gray-700 capitalize font-medium">{selectedOrder.paymentMethod} wallet</p>
                <p className="text-xs font-semibold text-green-600 mt-1 capitalize">{selectedOrder.paymentStatus} status</p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-4">Cart Items</h3>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.productId} className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-gray-900 block">{item.name}</span>
                        <span className="text-gray-500">Qty: {item.quantity}</span>
                      </div>
                      <span className="font-semibold text-gray-900">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">Rs. {selectedOrder.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold text-gray-900">Rs. {selectedOrder.shippingCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-3">
                  <span>Grand Total</span>
                  <span className="font-serif">Rs. {selectedOrder.totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Admin Actions: Invoice & Review Request */}
              <div className="border-t border-gray-100 pt-5 space-y-3">
                {reviewMessage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-1.5 animate-slide-up">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{reviewMessage}</span>
                  </div>
                )}

                <button
                  onClick={() => handleDownloadInvoice(selectedOrder)}
                  className="w-full py-2.5 px-4 bg-gray-900 hover:bg-primary text-white text-xs font-semibold rounded-xl transition-smooth flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4" /> Download / Print Invoice
                </button>

                <button
                  onClick={() => handleRequestReview(selectedOrder.id)}
                  disabled={requestingReview || selectedOrder.reviewRequested}
                  className={`w-full py-2.5 px-4 text-xs font-semibold rounded-xl transition-smooth flex items-center justify-center gap-2 disabled:opacity-50 ${
                    selectedOrder.reviewRequested
                      ? 'bg-green-50 text-green-800 border border-green-200 cursor-not-allowed'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {selectedOrder.reviewRequested ? (
                    <>
                      <Check className="w-4 h-4 text-green-600" />
                      Review Requested
                    </>
                  ) : (
                    <>
                      <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
                      {requestingReview ? 'Sending Request...' : 'Request Customer Review'}
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border border-dashed rounded-3xl p-10 text-center text-gray-500 italic">
              Select an order to view full receipts and details here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
