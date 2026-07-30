"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Package, ShoppingCart, MessageSquare, Star, ArrowLeft } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { name: 'Dashboard', href: '/admin', icon: BarChart3 },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { name: 'Inquiries', href: '/admin/inquiries', icon: MessageSquare },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 text-gray-800">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-gray-900 text-white shrink-0 flex flex-col p-6">
        <div className="mb-10 flex items-center justify-between">
          <Link href="/admin" className="text-2xl font-serif font-bold text-primary tracking-wide">
            Admin Panel
          </Link>
        </div>

        <nav className="space-y-2 flex-grow">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-smooth ${
                  active ? 'bg-primary text-white shadow-premium' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-gray-800">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-smooth"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Shop
          </Link>
        </div>
      </aside>

      {/* Main Admin Area */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
