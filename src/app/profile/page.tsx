'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { authApi } from '@/lib/api';
import PageContainer from '@/components/layout/PageContainer';
import { User, Lock, Loader2, ArrowLeft, LogOut, CreditCard } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await authApi.changePassword(currentPassword, newPassword);
      setSuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to change password. Verify your current password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  if (authLoading || !user) {
    return (
      <PageContainer className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm text-muted mt-2">Loading profile...</span>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-md space-y-6">
      {/* Back button */}
      <div>
        <Link href="/analysis/new" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-foreground font-medium transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Workspace
        </Link>
      </div>

      <div className="border border-border bg-card text-card-foreground rounded-lg shadow-sm overflow-hidden">
        {/* User Card Header */}
        <div className="px-6 py-6 border-b border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 text-primary rounded-full">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-foreground">{user.email}</h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary uppercase mt-0.5">
                Standard Member
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-md hover:bg-red-500/10 text-muted hover:text-red-500 transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Change Password Area */}
        <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted tracking-wider pb-2 border-b border-border/20">
            <Lock className="w-3.5 h-3.5" /> Update Security Credentials
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3 py-2 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary text-foreground font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
              className="w-full px-3 py-2 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary text-foreground font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              className="w-full px-3 py-2 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary text-foreground font-medium"
            />
          </div>

          {error && (
            <div className="p-3 border border-red-500/20 bg-red-500/10 rounded text-red-500 text-xs font-semibold">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 border border-emerald-500/20 bg-emerald-500/10 rounded text-emerald-500 text-xs font-semibold">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center h-10 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {isLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        {/* Pricing Plan Link Section */}
        <div className="p-6 border-t border-border/40 bg-accent/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Manage Plan & Billing</span>
          </div>
          <Link
            href="/pricing"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Upgrade Plan &rarr;
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
