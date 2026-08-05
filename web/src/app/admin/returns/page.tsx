"use client";

import { useEffect, useState } from 'react';
import { Eye, RotateCcw, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

interface ReturnItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  reason: string;
  explanation?: string;
  status: string;
  refundAmount: number;
  adminComment?: string;
  items: ReturnItem[];
  createdAt: string;
}

export default function AdminReturns() {
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ReturnRequest | null>(null);
  
  // Resolution form state
  const [adminComment, setAdminComment] = useState('');
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = () => {
    setLoading(true);
    fetch('/api/admin/returns')
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : (data.data || []);
        setRequests(list);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  // Pre-fill refund amount when a request is selected
  useEffect(() => {
    if (selectedRequest) {
      const itemsSum = selectedRequest.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      setRefundAmount(itemsSum);
      setAdminComment(selectedRequest.adminComment || '');
      setError(null);
    }
  }, [selectedRequest]);

  const handleResolve = async (status: 'approved' | 'rejected') => {
    if (!selectedRequest) return;
    setResolving(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/returns/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          refundAmount: status === 'approved' ? refundAmount : 0,
          adminComment,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        const updated = data.returnRequest;
        // Merge customer details back since PATCH only returns updated ReturnRequest
        const fullyUpdated: ReturnRequest = {
          ...selectedRequest,
          status: updated.status,
          refundAmount: Number(updated.refundAmount),
          adminComment: updated.adminComment || undefined,
        };

        setRequests(
          requests.map((r) => (r.id === selectedRequest.id ? fullyUpdated : r))
        );
        setSelectedRequest(fullyUpdated);
        setAdminComment('');
      } else {
        setError(data.error || 'Failed to update return request');
      }
    } catch {
      setError('An error occurred while updating return request.');
    } finally {
      setResolving(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading return requests...</div>;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Returns & Refunds Management</h1>
        <p className="text-sm text-gray-500 font-medium">Review and resolve customer return requests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Returns List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200/80 shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-500 font-bold">
                  <th className="p-6">Order</th>
                  <th className="p-6">Customer</th>
                  <th className="p-6">Reason</th>
                  <th className="p-6">Date</th>
                  <th className="p-6">Status</th>
                  <th className="p-6 text-center">Detail</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-12 text-gray-500 italic">No return requests received yet.</td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id} className="border-b border-gray-100 last:border-none text-gray-700 hover:bg-gray-55/30">
                      <td className="p-6 font-bold text-gray-900 text-xs font-mono">{req.orderNumber}</td>
                      <td className="p-6">
                        <span className="font-semibold block text-gray-900">{req.customerName}</span>
                        <span className="text-xs text-gray-500">{req.customerPhone || 'N/A'}</span>
                      </td>
                      <td className="p-6 font-medium text-gray-900">{req.reason}</td>
                      <td className="p-6 text-xs">{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td className="p-6 font-medium">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                          req.status === 'approved' ? 'bg-emerald-50 text-emerald-700' :
                          req.status === 'rejected' ? 'bg-red-50 text-red-700' :
                          'bg-amber-50 text-amber-700'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="p-6 text-center">
                        <button
                          onClick={() => setSelectedRequest(req)}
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

        {/* Details and Resolve Panel */}
        <div className="lg:col-span-1">
          {selectedRequest ? (
            <div className="bg-white border border-gray-250 rounded-3xl p-6 shadow-premium space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div>
                  <h2 className="font-serif font-bold text-lg text-gray-900">Order {selectedRequest.orderNumber}</h2>
                  <span className="text-xs text-gray-500">Requested: {new Date(selectedRequest.createdAt).toLocaleString()}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                  selectedRequest.status === 'approved' ? 'bg-emerald-50 text-emerald-700' :
                  selectedRequest.status === 'rejected' ? 'bg-red-50 text-red-700' :
                  'bg-amber-50 text-amber-700'
                }`}>
                  {selectedRequest.status}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-2">Customer Details</h3>
                <p className="font-bold text-sm text-gray-900">{selectedRequest.customerName}</p>
                <p className="text-xs text-gray-600 mt-0.5">{selectedRequest.customerEmail}</p>
                <p className="text-xs text-gray-600">{selectedRequest.customerPhone || 'Phone not provided'}</p>
              </div>

              <div>
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-1">Return details</h3>
                <p className="text-sm font-semibold text-gray-900">Reason: <span className="font-normal text-gray-800">{selectedRequest.reason}</span></p>
                {selectedRequest.explanation && (
                  <p className="text-sm font-semibold text-gray-900 mt-1">Notes: <span className="font-normal text-gray-800">{selectedRequest.explanation}</span></p>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="font-bold text-xs text-gray-400 uppercase mb-3">Returned Items</h3>
                <div className="space-y-3">
                  {selectedRequest.items.map((item) => (
                    <div key={item.productId} className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-gray-900 block">{item.productName}</span>
                        <span className="text-gray-500">Qty: {item.quantity} × Rs. {item.unitPrice.toLocaleString()}</span>
                      </div>
                      <span className="font-semibold text-gray-900">Rs. {(item.unitPrice * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedRequest.status === 'pending' ? (
                <div className="border-t border-gray-100 pt-5 space-y-4">
                  <h3 className="font-bold text-xs text-gray-400 uppercase">Resolve Request</h3>
                  
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-150 text-red-800 rounded-xl text-xs flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Refund Amount (Rs.)</label>
                      <input
                        type="number"
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(Number(e.target.value))}
                        className="w-full bg-card border border-border px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:border-primary font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Admin Resolution Note</label>
                      <textarea
                        rows={3}
                        value={adminComment}
                        onChange={(e) => setAdminComment(e.target.value)}
                        placeholder="Add details about refund transaction, instructions, or rejection reasons..."
                        className="w-full bg-card border border-border p-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        onClick={() => handleResolve('rejected')}
                        disabled={resolving}
                        className="py-2.5 px-4 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 text-xs font-semibold rounded-xl transition-smooth flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" /> Reject Return
                      </button>
                      <button
                        onClick={() => handleResolve('approved')}
                        disabled={resolving}
                        className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-smooth flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve & Refund
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-t border-gray-100 pt-4 space-y-3.5 text-sm">
                  <h3 className="font-bold text-xs text-gray-400 uppercase">Resolution Details</h3>
                  {selectedRequest.status === 'approved' ? (
                    <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 space-y-2">
                      <p className="text-emerald-800 font-bold">Approved Refund: Rs. {selectedRequest.refundAmount.toLocaleString()}</p>
                      {selectedRequest.adminComment && (
                        <p className="text-gray-700 text-xs leading-relaxed">{selectedRequest.adminComment}</p>
                      )}
                    </div>
                  ) : (
                    <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 space-y-2">
                      <p className="text-red-800 font-bold">Rejected Return Request</p>
                      {selectedRequest.adminComment && (
                        <p className="text-gray-700 text-xs leading-relaxed">{selectedRequest.adminComment}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card border border-border border-dashed rounded-3xl p-10 text-center text-gray-500 italic">
              Select a return request from the list to view items and take resolution action.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
