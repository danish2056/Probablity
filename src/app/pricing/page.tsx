'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/authContext';
import { subscriptionsApi } from '@/lib/api';
import PageContainer from '@/components/layout/PageContainer';
import { Loader2, ArrowLeft, CreditCard } from 'lucide-react';
import Link from 'next/link';

export default function PricingPage() {
  const { user } = useAuth();
  const [currentPlan, setCurrentPlan] = useState<string>('FREE');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function loadSubscription() {
      try {
        if (user) {
          const subData = await subscriptionsApi.getMe();
          if (subData?.subscriptions?.length > 0) {
            setCurrentPlan(subData.subscriptions[0].plan);
          }
        }
      } catch (e) {
        console.error('Failed to load subscription:', e);
      } finally {
        setLoading(false);
      }
    }
    loadSubscription();
  }, [user]);

  const handleStartTrial = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setActionLoading(true);
    setMessage(null);
    try {
      // PRO is the target paid tier seeded in db
      await subscriptionsApi.checkout('PRO');
      setCurrentPlan('PRO');
      setMessage({ type: 'success', text: 'Thank you! Your $1/month free trial has started successfully.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to start trial. Please try again.' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm text-muted mt-2">Loading plan details...</span>
      </PageContainer>
    );
  }

  const isPro = currentPlan === 'PRO';

  return (
    <PageContainer className="max-w-md space-y-6">
      {/* Back button */}
      <div>
        <Link href="/profile" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-foreground font-medium transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Profile
        </Link>
      </div>

      <div className="border border-border bg-card text-card-foreground rounded-lg shadow-md overflow-hidden p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-primary/10 text-primary rounded-full">
            <CreditCard className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Standard Premium Access</h2>
          <p className="text-xs text-muted">Unlock complete historical scanning on GBP/USD</p>
        </div>

        <div className="text-center py-6 border-y border-border/60 space-y-1">
          <div className="text-4xl font-extrabold tracking-tight">$1 <span className="text-sm text-muted font-normal">/ month</span></div>
          <div className="text-xs text-primary font-semibold">Includes 7-day free trial</div>
        </div>

        <p className="text-sm text-muted text-center leading-relaxed">
          Gain unlimited access to precise intraday probability window calculations, Wilson Score confidence bands, and the full data catalog.
        </p>

        {message && (
          <div className={`p-3 border rounded text-xs font-semibold text-center ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
              : 'bg-red-500/10 border-red-500/20 text-red-500'
          }`}>
            {message.text}
          </div>
        )}

        <button
          onClick={handleStartTrial}
          disabled={isPro || actionLoading}
          className="w-full inline-flex items-center justify-center h-11 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {actionLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isPro ? (
            'Active Member'
          ) : (
            'Start free trial'
          )}
        </button>
      </div>
    </PageContainer>
  );
}
