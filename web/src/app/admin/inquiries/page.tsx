"use client";

import { useEffect, useState } from 'react';
import { Mail, MessageSquare, Send, Check } from 'lucide-react';

interface Inquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  adminResponse?: string;
  createdAt: string;
}

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = () => {
    setLoading(true);
    fetch('/api/inquiries')
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : (data.data || []);
        setInquiries(list);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  };

  const handleSendResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry || !adminResponse) return;
    setReplying(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedInquiry.id,
          adminResponse,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setInquiries(
          inquiries.map((i) => (i.id === selectedInquiry.id ? updated : i))
        );
        setSelectedInquiry(updated);
        setAdminResponse('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReplying(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading inquiries...</div>;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Customer Inquiries Inbox</h1>
        <p className="text-sm text-gray-500">Read and respond to support or custom order requests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Inquiries List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200/80 shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-500 font-bold">
                  <th className="p-6">Customer</th>
                  <th className="p-6">Subject</th>
                  <th className="p-6">Category</th>
                  <th className="p-6">Date</th>
                  <th className="p-6">Status</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-12 text-gray-500 italic">No inquiries received yet.</td>
                  </tr>
                ) : (
                  inquiries.map((inq) => (
                    <tr
                      key={inq.id}
                      onClick={() => setSelectedInquiry(inq)}
                      className={`border-b border-gray-100 last:border-none text-gray-700 hover:bg-gray-55/30 cursor-pointer ${selectedInquiry?.id === inq.id ? 'bg-primary/5' : ''}`}
                    >
                      <td className="p-6">
                        <span className="font-semibold block text-gray-900">{inq.name}</span>
                        <span className="text-xs text-gray-500">{inq.email}</span>
                      </td>
                      <td className="p-6 font-medium text-gray-900">{inq.subject}</td>
                      <td className="p-6 text-xs uppercase tracking-wider font-semibold text-accent">{inq.category.replace('_', ' ')}</td>
                      <td className="p-6 text-xs">{new Date(inq.createdAt).toLocaleDateString()}</td>
                      <td className="p-6">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${inq.status === 'open' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'}`}>
                          {inq.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reply Panel */}
        <div className="lg:col-span-1">
          {selectedInquiry ? (
            <div className="bg-white border border-gray-250 rounded-3xl p-6 shadow-premium space-y-6">
              <div className="pb-4 border-b border-gray-100">
                <span className="text-xs font-bold text-accent uppercase tracking-wider block mb-1">
                  {selectedInquiry.category.replace('_', ' ')} Request
                </span>
                <h2 className="font-serif font-bold text-lg text-gray-900">{selectedInquiry.subject}</h2>
                <span className="text-xs text-gray-500">From {selectedInquiry.name} ({selectedInquiry.email})</span>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                {selectedInquiry.message}
              </div>

              {selectedInquiry.adminResponse ? (
                <div className="space-y-2">
                  <h3 className="font-bold text-xs text-gray-400 uppercase">Your Response</h3>
                  <div className="bg-green-50/50 p-4 rounded-2xl border border-green-100 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {selectedInquiry.adminResponse}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSendResponse} className="space-y-4">
                  <h3 className="font-bold text-xs text-gray-400 uppercase">Draft Response</h3>
                  <textarea
                    rows={4}
                    value={adminResponse}
                    onChange={(e) => setAdminResponse(e.target.value)}
                    required
                    placeholder="Type canned response or custom support message..."
                    className="w-full bg-card border border-border p-3 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={replying}
                    className="w-full py-3 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-premium text-sm"
                  >
                    <Send className="w-4 h-4" /> {replying ? 'Sending Reply...' : 'Send Response'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="bg-card border border-border border-dashed rounded-3xl p-10 text-center text-gray-500 italic">
              Select an inquiry message to read full details and draft replies here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
