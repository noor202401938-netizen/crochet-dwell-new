"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, Package, ShoppingCart, MessageSquare, Star, ArrowLeft, LogOut, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

interface UserSession {
  id: string;
  email: string;
  fullName: string;
  isAdmin: boolean;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!data.user || !data.user.isAdmin) {
          // Middleware should have already redirected, but double-check client-side
          router.push('/login?callbackUrl=/admin');
        } else {
          setUser(data.user);
        }
      })
      .catch(() => {
        router.push('/login?callbackUrl=/admin');
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const links = [
    { name: 'Dashboard', href: '/admin', icon: BarChart3 },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { name: 'Returns', href: '/admin/returns', icon: RotateCcw },
    { name: 'Inquiries', href: '/admin/inquiries', icon: MessageSquare },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
  ];

  return (
    <div className="admin-layout-container min-h-screen flex flex-col md:flex-row bg-gray-50 text-gray-800">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-gray-900 text-white shrink-0 flex flex-col p-6">
        <div className="mb-10">
          <Link href="/admin" className="flex items-center gap-3 group">
            <Image
              src="/logo.jpeg"
              alt="Crochet Dwell Logo"
              width={36}
              height={36}
              className="w-9 h-9 object-cover rounded-full border border-white/20 shadow-sm"
            />
            <div>
              <span className="text-xl font-serif font-bold text-primary tracking-wide block">Admin Panel</span>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{user ? user.fullName : 'Admin'}</p>
            </div>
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

        <div className="pt-6 border-t border-gray-800 space-y-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-smooth"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Shop
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-smooth w-full"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Admin Area */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
