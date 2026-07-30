"use client";

import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Eye, TrendingUp, MessageSquare, AlertCircle } from 'lucide-react';

interface KPIs {
  totalRevenue: number;
  ordersCount: number;
  avgOrderValue: number;
  pendingOrders: number;
  completedOrders: number;
  openInquiries: number;
}

interface Analytics {
  kpis: KPIs;
  charts: {
    revenueTrend: { date: string; revenue: number }[];
    categoriesBreakdown: { name: string; value: number }[];
  };
  topProducts: { id: string; name: string; price: number; sales: number }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20">Loading dashboard analytics...</div>;
  if (!data) return <div className="text-center py-20">No analytics data available.</div>;

  const { kpis, charts, topProducts } = data;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-sm text-gray-500">Business overview and critical performance metrics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-premium flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 uppercase">Total Revenue</span>
            <span className="text-2xl font-bold text-gray-900 mt-1">Rs. {kpis.totalRevenue.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-premium flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 uppercase">Total Orders</span>
            <span className="text-2xl font-bold text-gray-900 mt-1">{kpis.ordersCount}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-premium flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 uppercase">Avg Order Value</span>
            <span className="text-2xl font-bold text-gray-900 mt-1">Rs. {kpis.avgOrderValue.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-premium flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 uppercase">Open Inquiries</span>
            <span className="text-2xl font-bold text-gray-900 mt-1">{kpis.openInquiries}</span>
          </div>
        </div>
      </div>

      {/* Visual Chart Sections (CSS bar / SVG charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Trend */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-200/80 shadow-premium">
          <h2 className="text-lg font-bold text-gray-900 font-serif mb-6">Revenue Trend (Past 7 Days)</h2>
          
          <div className="h-64 flex items-end gap-6 pt-4 relative">
            {/* Grid Lines */}
            <div className="absolute inset-x-0 top-0 h-px bg-gray-100" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-gray-100" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-gray-100" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gray-200" />

            {charts.revenueTrend.map((t) => {
              const maxVal = Math.max(...charts.revenueTrend.map((rt) => rt.revenue), 1000);
              const heightPct = (t.revenue / maxVal) * 100;
              return (
                <div key={t.date} className="flex-grow flex flex-col items-center gap-2 z-10">
                  <span className="text-[10px] font-bold text-gray-500">Rs. {t.revenue}</span>
                  <div 
                    className="w-full bg-primary rounded-t-lg transition-smooth hover:bg-primary/80 cursor-pointer"
                    style={{ height: `${Math.max(10, heightPct)}%` }}
                  />
                  <span className="text-xs text-gray-600 font-medium">{t.date}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="lg:col-span-1 bg-white p-8 rounded-3xl border border-gray-200/80 shadow-premium">
          <h2 className="text-lg font-bold text-gray-900 font-serif mb-6">Category Distribution</h2>
          <div className="space-y-6 pt-4">
            {charts.categoriesBreakdown.length === 0 ? (
              <p className="text-gray-500 text-sm">No sales category data available.</p>
            ) : (
              charts.categoriesBreakdown.map((cat) => {
                const totalCats = charts.categoriesBreakdown.reduce((s, c) => s + c.value, 0);
                const pct = totalCats > 0 ? (cat.value / totalCats) * 100 : 0;
                return (
                  <div key={cat.name} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-gray-700">
                      <span>{cat.name}</span>
                      <span>{pct.toFixed(0)}% (Rs. {cat.value.toLocaleString()})</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white p-8 rounded-3xl border border-gray-200/80 shadow-premium">
        <h2 className="text-lg font-bold text-gray-900 font-serif mb-6">Top Performing Products</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 font-bold">
                <th className="pb-3">Product Name</th>
                <th className="pb-3 text-right">Price</th>
                <th className="pb-3 text-right">Sales Count</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p.id} className="border-b border-gray-100 last:border-none text-gray-700">
                  <td className="py-4 font-semibold text-gray-900">{p.name}</td>
                  <td className="py-4 text-right">Rs. {p.price.toLocaleString()}</td>
                  <td className="py-4 text-right font-bold text-primary">{p.sales} sold</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
