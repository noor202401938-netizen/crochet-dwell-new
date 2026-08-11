"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, Package, ShoppingCart, MessageSquare, Star, ArrowLeft, LogOut, RotateCcw, Menu, X } from 'lucide-react';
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auto-close sidebar on mobile after route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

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
      {/* Mobile Top Header */}
      <header className="md:hidden w-full bg-gray-900 text-white px-6 py-4 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.jpeg"
            alt="Crochet Dwell Logo"
            width={32}
            height={32}
            className="w-8 h-8 object-cover rounded-full border border-white/20"
          />
          <div>
            <span className="text-base font-serif font-bold text-white tracking-wide block">Admin Panel</span>
            <p className="text-[10px] text-gray-400 mt-0.5 truncate">{user ? user.fullName : 'Admin'}</p>
          </div>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 -mr-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-smooth cursor-pointer"
          aria-label="Toggle Navigation Menu"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Backdrop overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 md:hidden animate-fadeIn"
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white shrink-0 flex flex-col p-6 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="mb-10 flex items-center justify-between md:block">
          <Link href="/admin" className="flex items-center gap-3 group">
            <Image
              src="/logo.jpeg"
              alt="Crochet Dwell Logo"
              width={36}
              height={36}
              className="w-9 h-9 object-cover rounded-full border border-white/20 shadow-sm"
            />
            <div>
              <span className="text-xl font-serif font-bold text-white tracking-wide block">Admin Panel</span>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{user ? user.fullName : 'Admin'}</p>
            </div>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-1 text-gray-400 hover:text-white transition-smooth cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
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
