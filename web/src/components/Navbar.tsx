"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { ShoppingBag, Heart, Menu, X, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<{ fullName: string; isAdmin: boolean } | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      window.location.href = '/';
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerWidth < 768) {
        setIsScrolled(false);
        return;
      }
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div
        className={`w-full bg-[#1E1B4B] text-white py-2 text-center text-xs font-semibold tracking-wider flex items-center justify-center gap-1.5 select-none absolute md:fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-in-out ${
          isScrolled ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <span className="text-[10px]">✦</span> Handmade with love. Just for you.
      </div>

      <nav
        className={`absolute md:fixed left-0 right-0 w-full z-40 flex justify-center transition-all duration-500 ease-in-out ${
          isScrolled ? "top-0 py-3" : "top-9 py-0"
        }`}
      >
        <div
          className={`w-full transition-all duration-500 ease-in-out ${
            isScrolled
              ? "max-w-4xl rounded-full bg-[#1E1B4B]/95 text-white backdrop-blur-md border border-white/20 shadow-2xl px-4 sm:px-8 h-16 mx-4"
              : "max-w-7xl rounded-none bg-transparent border-b border-transparent px-4 sm:px-6 lg:px-8 h-20 mx-0"
          }`}
        >
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2 sm:gap-3 select-none group transition-transform duration-200 hover:scale-[1.03]">
                <Image
                  src="/logo.jpeg"
                  alt="Crochet Dwell Logo"
                  width={48}
                  height={48}
                  className={`w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-full border-2 shadow-sm ${
                    isScrolled ? 'border-accent/40' : 'border-primary/20'
                  }`}
                />
                <span className={`font-serif text-[11px] xs:text-xs sm:text-base md:text-lg font-bold tracking-wider sm:tracking-widest uppercase transition-colors ${
                  isScrolled ? 'text-white' : 'text-foreground'
                }`}>Crochet Dwell</span>
              </Link>
            </div>

            <div className="hidden md:flex space-x-8 items-center">
              <Link href="/" className={`link-underline transition-smooth font-medium text-sm tracking-wide ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                Home
              </Link>
              <Link href="/shop" className={`link-underline transition-smooth font-medium text-sm tracking-wide ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                Shop
              </Link>
              <Link href="/blog" className={`link-underline transition-smooth font-medium text-sm tracking-wide ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                Blog
              </Link>
              <Link href="/about" className={`link-underline transition-smooth font-medium text-sm tracking-wide ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                About Us
              </Link>
              <Link href="/contact" className={`link-underline transition-smooth font-medium text-sm tracking-wide ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                Contact
              </Link>
            </div>

            <div className="flex items-center space-x-2.5 sm:space-x-4">
              <Link href="/wishlist" aria-label={`Wishlist, ${wishlistItems.length} items`} className={`relative transition-smooth ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                <Heart className="w-5 h-5" aria-hidden="true" />
                {wishlistItems.length > 0 && (
                  <span className="animate-badge-pop absolute -top-1.5 -right-1.5 bg-accent text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              <Link href="/cart" aria-label={`Cart, ${cartCount} items`} className={`relative transition-smooth ${
                isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
              }`}>
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="animate-badge-pop absolute -top-1.5 -right-1.5 bg-accent text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="flex items-center gap-1.5 sm:gap-3">
                  {user.isAdmin && (
                    <Link href="/admin" className={`text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full transition-smooth ${
                      isScrolled 
                        ? 'bg-white/20 text-white hover:bg-white hover:text-[#1E1B4B]'
                        : 'bg-accent/15 text-primary border border-accent/25 hover:bg-accent hover:text-white'
                    }`}>
                      Admin
                    </Link>
                  )}
                  <Link href="/profile" className={`transition-smooth flex items-center gap-1 text-[10px] sm:text-xs font-semibold ${
                    isScrolled ? 'text-white/90 hover:text-white' : 'text-foreground/80 hover:text-primary'
                  }`} title="My Profile">
                    <User className="w-4 h-4" /> <span className="hidden xs:inline">{user.fullName.split(' ')[0]}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className={`text-[10px] sm:text-xs font-semibold transition-smooth border-none bg-transparent cursor-pointer ${
                      isScrolled ? 'text-white/60 hover:text-red-400' : 'text-gray-500 hover:text-red-500'
                    }`}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={`btn-lift px-3 sm:px-5 py-1.5 sm:py-2 rounded-full font-medium text-[10px] sm:text-xs transition-smooth tracking-wider uppercase ${
                    isScrolled
                      ? 'bg-white text-[#1E1B4B] hover:bg-white/90 shadow-md'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  Sign In
                </Link>
              )}
              {/* Mobile Menu Toggle Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`md:hidden p-2 rounded-full transition-smooth cursor-pointer ${
                  isScrolled 
                    ? 'text-white hover:bg-white/10' 
                    : 'text-foreground hover:bg-black/5'
                }`}
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-full left-4 right-4 bg-background/95 border border-border/80 rounded-2xl mt-2 px-4 py-3 space-y-2 shadow-lg md:hidden">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary"
            >
              Shop
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary"
            >
              Blog
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary"
            >
              Contact
            </Link>
            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary flex items-center gap-2"
                >
                  <User className="w-4 h-4" /> My Profile
                </Link>
                {user.isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-500 hover:bg-red-50/50"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-foreground/80 hover:bg-primary/5 hover:text-primary flex items-center gap-1"
              >
                <User className="w-4 h-4" /> Login
              </Link>
            )}
          </div>
        )}
      </nav>
    </>
  );
}
