'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { analysisApi } from '@/lib/api';
import PageContainer from '@/components/layout/PageContainer';
import { ArrowLeft, Share2, Plus, Info, ChevronDown, ChevronUp, Loader2, Sparkles } from 'lucide-react';

export default function AnalysisResultPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadResult() {
      try {
        const result = await analysisApi.get(id);
        setData(result);
      } catch (err: any) {
        setError(err.message || 'Failed to load analysis result.');
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      loadResult();
    }
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Clipboard write failed:', e);
    }
  };

  if (loading) {
    return (
      <PageContainer className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm text-muted mt-2">Loading statistical results...</span>
      </PageContainer>
    );
  }

  if (error || !data) {
    return (
      <PageContainer className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem-4rem)] space-y-4">
        <div className="p-3 bg-red-500/10 text-red-500 rounded-full">
          <Info className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold">Analysis Not Found</h2>
        <p className="text-sm text-muted max-w-sm text-center">
          {error || 'This analysis could not be loaded or you do not have permission to view it.'}
        </p>
        <Link href="/dashboard" className="text-sm text-primary hover:underline font-semibold flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Return to Dashboard
        </Link>
      </PageContainer>
    );
  }

  const isUpDominant = data.upPercent >= data.downPercent;

  return (
    <PageContainer className="max-w-xl space-y-6">
      {/* Back button */}
      <div>
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-foreground font-medium transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </Link>
      </div>

      {/* Main Result Card */}
      <div className="border border-border bg-card text-card-foreground rounded-lg shadow-sm overflow-hidden">
        
        {/* Card Header (Meta Details) */}
        <div className="px-8 pt-8 pb-4 text-center border-b border-border/40">
          <h2 className="text-lg font-bold tracking-tight text-foreground">GBP/USD</h2>
          <p className="text-sm text-muted mt-1">
            {data.window} &bull; {data.period}
          </p>
        </div>

        {/* The Signature Moment: Large Probability Metrics */}
        <div className="px-8 py-10 flex flex-col items-center justify-center gap-6">
          <div className="w-full flex items-center justify-between gap-4 max-w-sm">
            
            {/* Up Proportion */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">Up Probability</span>
              <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-up leading-none">
                {data.upPercent.toFixed(0)}<span className="text-2xl sm:text-3xl font-medium">%</span>
              </div>
            </div>

            {/* Split Divider */}
            <div className="h-12 w-px bg-border/60" />

            {/* Down Proportion */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">Down Probability</span>
              <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-down leading-none">
                {data.downPercent.toFixed(0)}<span className="text-2xl sm:text-3xl font-medium">%</span>
              </div>
            </div>
          </div>

          {/* Simple Probability visual slider */}
          <div className="w-full max-w-sm bg-accent h-3.5 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500/90 h-full border-r border-card"
              style={{ width: `${data.upPercent}%` }}
              title={`Up: ${data.upPercent.toFixed(1)}%`}
            />
            {data.flatPercent > 0 && (
              <div
                className="bg-gray-500/85 h-full border-r border-card"
                style={{ width: `${data.flatPercent}%` }}
                title={`Flat: ${data.flatPercent.toFixed(1)}%`}
              />
            )}
            <div
              className="bg-rose-500/90 h-full"
              style={{ width: `${data.downPercent}%` }}
              title={`Down: ${data.downPercent.toFixed(1)}%`}
            />
          </div>
        </div>

        {/* Secondary Stats Grid */}
        <div className="grid grid-cols-3 divide-x divide-border border-t border-b border-border bg-accent/10">
          <div className="py-4 text-center">
            <span className="text-[10px] font-semibold uppercase text-muted tracking-wider block">Sample Size</span>
            <span className="text-base font-bold font-mono mt-1 block">{data.sampleSize} sessions</span>
          </div>
          <div className="py-4 text-center">
            <span className="text-[10px] font-semibold uppercase text-muted tracking-wider block">Avg Move</span>
            <span className={`text-base font-bold font-mono mt-1 block ${
              data.avgMovementPercent >= 0 ? 'text-up' : 'text-down'
            }`}>
              {data.avgMovementPercent >= 0 ? '+' : ''}
              {data.avgMovementPercent.toFixed(2)}%
            </span>
          </div>
          <div className="py-4 text-center flex flex-col items-center justify-center">
            <span className="text-[10px] font-semibold uppercase text-muted tracking-wider block">Confidence</span>
            <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold mt-1 uppercase tracking-wider ${
              data.confidence === 'High'
                ? 'bg-emerald-500/10 text-emerald-500'
                : data.confidence === 'Moderate'
                ? 'bg-amber-500/10 text-amber-500'
                : 'bg-red-500/10 text-red-500'
            }`}>
              {data.confidence}
            </span>
          </div>
        </div>

        {/* Disclaimers & Sourcing Info */}
        <div className="p-6 bg-accent/20 text-center border-t border-border/20">
          <p className="text-xs text-muted leading-relaxed italic">
            &quot;{data.disclaimer}&quot;
          </p>
        </div>
      </div>

      {/* Primary User Actions */}
      <div className="flex gap-4">
        <Link
          href="/analysis/new"
          className="flex-1 flex items-center justify-center gap-2 h-10 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Run Another Scan
        </Link>
        <button
          onClick={handleShare}
          className="px-5 flex items-center justify-center gap-1.5 h-10 border border-border bg-card hover:bg-accent text-foreground text-sm font-medium rounded-md transition-colors"
        >
          <Share2 className="w-4 h-4" />
          {copied ? 'Link Copied!' : 'Share Scan'}
        </button>
      </div>

      {/* Advanced Details Progressive Disclosure Toggle */}
      <div className="border border-border rounded-lg bg-card text-card-foreground overflow-hidden">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full px-6 py-4 flex items-center justify-between text-sm font-medium text-muted hover:text-foreground transition-colors outline-none"
        >
          <span>Advanced Statistical Breakdown</span>
          {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showAdvanced && (
          <div className="border-t border-border bg-accent/5 p-6 space-y-6">
            
            {/* Versioning lineage details */}
            <div className="flex justify-between items-center text-xs text-muted-foreground/80 pb-4 border-b border-border">
              <span>Dataset Sourcing:</span>
              <span className="font-mono bg-accent px-1.5 py-0.5 rounded border border-border">
                {data.datasetVersion}
              </span>
            </div>

            {/* List of raw daily sessions */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted">Daily Session Outcomes</h4>
              <div className="max-h-60 overflow-y-auto border border-border/80 rounded-md divide-y divide-border bg-card">
                {data.sessions?.map((s: any, idx: number) => (
                  <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-xs font-mono">
                    <span className="text-muted">{s.date}</span>
                    <div className="flex gap-4">
                      <span className="text-muted-foreground/75">
                        Open: {s.open.toFixed(4)} &rarr; Close: {s.close.toFixed(4)}
                      </span>
                      <span className={`font-semibold w-16 text-right ${
                        s.outcome === 'Up' ? 'text-up' : s.outcome === 'Down' ? 'text-down' : 'text-muted'
                      }`}>
                        {s.movementPercent >= 0 ? '+' : ''}
                        {s.movementPercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
