'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/lib/authContext';
import { ShieldAlert, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { admin, login, loading: authLoading } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // If already logged in as admin, redirect to admin dashboard
  useEffect(() => {
    if (admin) {
      router.push('/admin');
    }
  }, [admin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await login(email, password);
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Login failed. Access denied.');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm text-muted mt-2">Checking session...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-6 bg-card border border-border p-8 rounded-lg shadow-md my-12">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-red-500/10 text-red-500 rounded-full">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Admin Portal</h2>
        <p className="text-xs text-muted">Protected terminal interface. Authorized roles only.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-muted tracking-wider">Admin Email</label>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@probability.com"
            required
            className="w-full px-3 py-2 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary text-foreground font-medium"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-muted tracking-wider">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full px-3 py-2 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary text-foreground font-medium"
          />
        </div>

        {error && (
          <div className="p-3 border border-red-500/20 bg-red-500/10 rounded text-red-500 text-xs font-semibold">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center h-10 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {isLoading ? 'Authorizing...' : 'Log In'}
        </button>
      </form>
    </div>
  );
}
