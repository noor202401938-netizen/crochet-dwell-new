"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, Sparkles } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Simulated login bypass for credentials
    setTimeout(() => {
      setLoading(false);
      // If admin credentials are used
      if (email.includes('admin') || password === 'admin123') {
        localStorage.setItem('crochet-user', JSON.stringify({ email, isAdmin: true, name: 'Admin Shop Manager' }));
        router.push('/admin');
      } else {
        localStorage.setItem('crochet-user', JSON.stringify({ email, isAdmin: false, name: 'Amina Khan' }));
        router.push('/');
      }
    }, 1000);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-24">
      <div className="bg-white border border-gray-150 rounded-3xl p-8 shadow-premium space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-serif font-bold text-gray-900">Welcome Back</h1>
          <p className="text-sm text-gray-500">Sign in to your Crochet Dwell account.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="jane@example.com"
                className="w-full bg-card border border-border pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-card border border-border pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth disabled:opacity-50 text-sm shadow-premium"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-gray-500 space-y-3">
          <p>
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary font-semibold hover:underline">
              Create one
            </Link>
          </p>
          <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 text-primary">
            <span className="font-bold block">💡 Admin Bypass Hint:</span>
            <span>Use "admin" in email to log in as administrator.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
