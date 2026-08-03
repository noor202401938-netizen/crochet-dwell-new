"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { ShoppingBag, Heart, Menu, X, User } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<{ fullName: string; isAdmin: boolean } | null>(null);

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
  }, []);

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
        className={`w-full bg-[#1E1B4B] text-white py-2 text-center text-xs font-semibold tracking-wider flex items-center justify-center gap-1.5 select-none fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-in-out ${
          isScrolled ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <span className="text-[10px]">✦</span> Handmade with love. Just for you.
      </div>

      <nav
        className={`fixed left-0 right-0 w-full z-40 flex justify-center transition-all duration-500 ease-in-out ${
          isScrolled ? "top-0 py-3" : "top-9 py-0"
        }`}
      >
        <div
          className={`w-full transition-all duration-500 ease-in-out ${
            isScrolled
              ? "max-w-5xl rounded-full bg-card/75 backdrop-blur-md border border-border/60 shadow-premium px-6 h-14 mx-4"
              : "max-w-7xl rounded-none bg-transparent border-b border-transparent px-4 sm:px-6 lg:px-8 h-20 mx-0"
          }`}
        >
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-3 select-none group transition-transform duration-200 hover:scale-[1.03]">
                <Image
                  src="/logo.jpeg"
                  alt="Crochet Dwell Logo"
                  width={42}
                  height={42}
                  className="w-10 h-10 object-cover rounded-full border-2 border-primary/20 shadow-sm"
                />
                <span className="font-serif text-lg font-bold tracking-widest text-foreground uppercase">Crochet Dwell</span>
              </Link>
            </div>

            <div className="hidden md:flex space-x-8 items-center">
              <Link href="/" className="link-underline text-foreground/80 hover:text-primary transition-smooth font-medium text-sm tracking-wide">
                Home
              </Link>
              <Link href="/shop" className="link-underline text-foreground/80 hover:text-primary transition-smooth font-medium text-sm tracking-wide">
                Shop
              </Link>
              <Link href="/blog" className="link-underline text-foreground/80 hover:text-primary transition-smooth font-medium text-sm tracking-wide">
                Blog
              </Link>
              <Link href="/about" className="link-underline text-foreground/80 hover:text-primary transition-smooth font-medium text-sm tracking-wide">
                About Us
              </Link>
              <Link href="/contact" className="link-underline text-foreground/80 hover:text-primary transition-smooth font-medium text-sm tracking-wide">
                Contact
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/wishlist" className="relative text-foreground/80 hover:text-primary transition-smooth">
                <Heart className="w-5 h-5" />
                {wishlistItems.length > 0 && (
                  <span className="animate-badge-pop absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative text-foreground/80 hover:text-primary transition-smooth">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="animate-badge-pop absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="flex items-center gap-3">
                  {user.isAdmin && (
                    <Link href="/admin" className="text-xs font-semibold bg-accent/15 text-primary border border-accent/25 px-2.5 py-1 rounded-full transition-smooth hover:bg-accent hover:text-white">
                      Admin
                    </Link>
                  )}
                  <Link href="/profile" className="text-foreground/80 hover:text-primary transition-smooth flex items-center gap-1 text-xs font-semibold" title="My Profile">
                    <User className="w-4 h-4" /> {user.fullName.split(' ')[0]}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-xs font-semibold text-gray-500 hover:text-red-500 transition-smooth border-none bg-transparent cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link href="/login" className="text-foreground/80 hover:text-primary transition-smooth" title="Login">
                  <User className="w-5 h-5" />
                </Link>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-foreground/80 hover:text-primary"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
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
