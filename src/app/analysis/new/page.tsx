'use client';

import React, { useState } from 'react';
import { analysisApi } from '@/lib/api';
import PageContainer from '@/components/layout/PageContainer';

export default function NewAnalysisPage() {
  const [windowStart, setWindowStart] = useState('08:50');
  const [windowEnd, setWindowEnd] = useState('09:00');
  const [periodType, setPeriodType] = useState('30_DAYS');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  const handleGetResult = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await analysisApi.run({
        windowStart,
        windowEnd,
        timezone: 'UTC',
        periodType,
      });
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An error occurred during calculations.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="w-full max-w-md mx-auto space-y-6 bg-card border border-border p-8 rounded-lg shadow-sm">
      <div className="space-y-4">
        {/* Static Symbol Title */}
        <div className="text-center pb-2 border-b border-border/80">
          <h2 className="font-bold text-lg text-foreground">GBP/USD Analysis</h2>
          <p className="text-xs text-muted">Intraday probability calculations (implicit asset class Forex)</p>
        </div>

        {/* 1. Time window (from/to) */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-muted tracking-wider">Start Time</label>
            <input
              type="time"
              value={windowStart}
              onChange={(e) => setWindowStart(e.target.value)}
              className="w-full px-3 py-2.5 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary text-foreground font-semibold"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-muted tracking-wider">End Time</label>
            <input
              type="time"
              value={windowEnd}
              onChange={(e) => setWindowEnd(e.target.value)}
              className="w-full px-3 py-2.5 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary text-foreground font-semibold"
            />
          </div>
        </div>

        {/* 2. Period selector */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-muted tracking-wider">Lookback Duration</label>
          <select
            value={periodType}
            onChange={(e) => setPeriodType(e.target.value)}
            className="w-full px-3 py-2.5 border border-border rounded-md bg-transparent text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary text-foreground font-semibold"
          >
            <option value="30_DAYS" className="bg-card text-foreground">30 Days</option>
            <option value="90_DAYS" className="bg-card text-foreground">90 Days</option>
            <option value="6_MONTHS" className="bg-card text-foreground">6 Months</option>
            <option value="1_YEAR" className="bg-card text-foreground">1 Year</option>
          </select>
        </div>

        {/* 3. One primary button labeled "Get result" */}
        <button
          onClick={handleGetResult}
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center h-10 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {isLoading ? 'Calculating...' : 'Get result'}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-3 border border-red-500/20 bg-red-500/10 rounded text-red-500 text-sm font-medium">
          {error}
        </div>
      )}

      {/* 4. Result area (Up %, Down %, sample size) — hidden until a result exists */}
      {result && (
        <div className="pt-6 border-t border-border space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 border border-border rounded-md bg-accent/20 text-center">
              <span className="text-[10px] text-muted block uppercase tracking-wider font-bold mb-1">Up</span>
              <span className="text-2xl font-bold font-mono text-foreground">{result.upPercent.toFixed(1)}%</span>
            </div>
            <div className="p-4 border border-border rounded-md bg-accent/20 text-center">
              <span className="text-[10px] text-muted block uppercase tracking-wider font-bold mb-1">Down</span>
              <span className="text-2xl font-bold font-mono text-foreground">{result.downPercent.toFixed(1)}%</span>
            </div>
          </div>
          <div className="p-3 border border-border rounded-md bg-accent/10 flex items-center justify-between text-sm">
            <span className="text-muted text-xs">Sample size</span>
            <span className="font-semibold font-mono text-foreground">{result.sampleSize} sessions</span>
          </div>
        </div>
      )}
    </div>
    </PageContainer>
  );
}
