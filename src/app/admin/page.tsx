'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/lib/authContext';
import { adminApi } from '@/lib/api';
import PageContainer from '@/components/layout/PageContainer';
import { Shield, Loader2, Users, Database, FileSpreadsheet, History, BarChart, AlertTriangle } from 'lucide-react';

export default function AdminPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const router = useRouter();

  // Tab State
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'datasets' | 'upload' | 'logs'>('analytics');

  // Admin Data States
  const [usersList, setUsersList] = useState<any[]>([]);
  const [datasetsList, setDatasetsList] = useState<any[]>([]);
  const [logsList, setLogsList] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  
  // Ingestion form state
  const [uploadSymbol, setUploadSymbol] = useState('GBPUSD');
  const [uploadText, setUploadText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);

  // Security Gate
  useEffect(() => {
    if (!authLoading && !admin) {
      router.push('/admin/login');
    }
  }, [admin, authLoading, router]);

  // Load Admin Data
  async function loadAdminData() {
    if (!admin) return;
    setLoading(true);
    try {
      const [u, d, l, a] = await Promise.all([
        adminApi.listUsers(),
        adminApi.listDatasets(),
        adminApi.listLogs(),
        adminApi.getAnalytics(),
      ]);
      setUsersList(u);
      setDatasetsList(d);
      setLogsList(l);
      setAnalytics(a);
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, [admin]);

  const handleRoleToggle = async (userId: string, currentRole: 'USER' | 'ADMIN') => {
    const nextRole = currentRole === 'USER' ? 'ADMIN' : 'USER';
    if (!confirm(`Are you sure you want to change this user's role to ${nextRole}?`)) {
      return;
    }
    setUpdatingUser(userId);
    try {
      await adminApi.updateUserRole(userId, nextRole);
      await loadAdminData();
    } catch (err) {
      console.error('Failed to update role:', err);
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleCsvIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!uploadText.trim()) {
      setUploadError('Please paste formatted CSV data.');
      return;
    }

    try {
      // Parse CSV Text: Date,Time,Open,High,Low,Close,Volume
      // Example row: 2026-07-01,08:50,1.2000,1.2005,1.1995,1.2002,150
      // We will parse dates relative to UTC.
      const rows = uploadText.trim().split('\n');
      const candles: any[] = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i].trim();
        if (!row || i === 0 && row.toLowerCase().includes('date')) continue; // skip header

        const parts = row.split(',');
        if (parts.length < 6) {
          throw new Error(`Row ${i + 1} has insufficient columns. Required format: Date,Time,Open,High,Low,Close`);
        }

        const [date, time, open, high, low, close] = parts;
        
        // Format ISO String: YYYY-MM-DDTHH:MM:00Z
        const isoString = `${date.trim()}T${time.trim()}:00.000Z`;
        const timestamp = new Date(isoString);

        if (isNaN(timestamp.getTime())) {
          throw new Error(`Row ${i + 1} has an invalid date/time structure: "${date} ${time}"`);
        }

        candles.push({
          timestamp: isoString,
          open: parseFloat(open),
          high: parseFloat(high),
          low: parseFloat(low),
          close: parseFloat(close),
        });
      }

      const response = await adminApi.uploadDataset(uploadSymbol, candles);
      setUploadSuccess(response.message || 'Dataset successfully uploaded!');
      setUploadText('');
      await loadAdminData();
    } catch (err: any) {
      setUploadError(err.message || 'Ingestion failed. Verify CSV format matches exactly.');
    }
  };

  if (authLoading || loading) {
    return (
      <PageContainer className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm text-muted mt-2">Loading Admin Console...</span>
      </PageContainer>
    );
  }

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: BarChart },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'datasets', label: 'Datasets', icon: Database },
    { id: 'upload', label: 'CSV Ingest', icon: FileSpreadsheet },
    { id: 'logs', label: 'Audit Logs', icon: History },
  ] as const;

  return (
    <PageContainer className="space-y-6">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 text-foreground">
          <Shield className="w-7 h-7 text-primary" /> Admin Control Panel
        </h1>
        <p className="text-sm text-muted">Manage system data assets, users, database seeds, and operational logs</p>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-border/80 overflow-x-auto gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap outline-none ${
                isSelected
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted hover:text-foreground hover:bg-accent/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents: Analytics */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8 animate-fade-in">
          {/* Summary Cards */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="p-6 border border-border rounded-lg bg-card text-card-foreground shadow-sm">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider block">Total Registered Users</span>
              <span className="text-3xl font-bold block mt-2 font-mono">{analytics.totalUsers}</span>
            </div>
            <div className="p-6 border border-border rounded-lg bg-card text-card-foreground shadow-sm">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider block">Total Analyses Executed</span>
              <span className="text-3xl font-bold block mt-2 font-mono">{analytics.totalAnalyses}</span>
            </div>
          </div>

          {/* Popular Pairs scanned */}
          <div className="border border-border rounded-lg bg-card text-card-foreground p-6 shadow-sm">
            <h3 className="text-base font-bold mb-4">Scanned Trading Pairs Volume</h3>
            {analytics.popularPairs?.length === 0 ? (
              <p className="text-sm text-muted">No scan history recorded.</p>
            ) : (
              <div className="space-y-4">
                {analytics.popularPairs?.map((p: any, idx: number) => {
                  const maxCount = analytics.popularPairs[0]?.count || 1;
                  const ratio = (p.count / maxCount) * 100;
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold">{p.displayName} ({p.symbol})</span>
                        <span className="font-mono text-muted">{p.count} scans</span>
                      </div>
                      <div className="w-full bg-accent h-2 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: `${ratio}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Contents: Users */}
      {activeTab === 'users' && (
        <div className="border border-border rounded-lg bg-card text-card-foreground overflow-hidden shadow-sm animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-accent/40 text-muted-foreground text-xs font-semibold uppercase tracking-wider border-b border-border">
                  <th className="px-6 py-3">Email Address</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Created At</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-accent/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                        u.role === 'ADMIN' ? 'bg-primary/10 text-primary' : 'bg-accent text-muted-foreground'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      {admin?.id !== u.id ? (
                        <button
                          onClick={() => handleRoleToggle(u.id, u.role)}
                          disabled={updatingUser === u.id}
                          className="text-xs font-semibold text-primary hover:underline disabled:opacity-50"
                        >
                          Toggle Role
                        </button>
                      ) : (
                        <span className="text-xs text-muted">Active (You)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Contents: Datasets */}
      {activeTab === 'datasets' && (
        <div className="border border-border rounded-lg bg-card text-card-foreground overflow-hidden shadow-sm animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-accent/40 text-muted-foreground text-xs font-semibold uppercase tracking-wider border-b border-border">
                  <th className="px-6 py-3">Asset</th>
                  <th className="px-6 py-3">Candle Volume</th>
                  <th className="px-6 py-3">Start Date</th>
                  <th className="px-6 py-3">End Date</th>
                  <th className="px-6 py-3">Source Provider</th>
                  <th className="px-6 py-3">Last Ingested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs">
                {datasetsList.map((d) => (
                  <tr key={d.pairId} className="hover:bg-accent/20 transition-colors">
                    <td className="px-6 py-4 font-sans font-semibold text-foreground text-sm">{d.displayName} ({d.symbol})</td>
                    <td className="px-6 py-4">{d.candleCount.toLocaleString()} candles</td>
                    <td className="px-6 py-4">{d.dateRangeStart ? new Date(d.dateRangeStart).toLocaleDateString() : 'N/A'}</td>
                    <td className="px-6 py-4">{d.dateRangeEnd ? new Date(d.dateRangeEnd).toLocaleDateString() : 'N/A'}</td>
                    <td className="px-6 py-4 capitalize">{d.provider}</td>
                    <td className="px-6 py-4 font-sans text-muted">{d.lastIngested ? new Date(d.lastIngested).toLocaleString() : 'Never'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Contents: CSV Ingestion */}
      {activeTab === 'upload' && (
        <div className="border border-border bg-card text-card-foreground p-6 rounded-lg shadow-sm animate-fade-in space-y-6">
          <div className="space-y-1">
            <h3 className="font-bold flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-primary" /> Paste Candle Data
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Manually import 1-minute historical candles. Format matches MT4/MT5 export.
            </p>
          </div>

          {uploadError && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <p>{uploadError}</p>
            </div>
          )}

          {uploadSuccess && (
            <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs">
              {uploadSuccess}
            </div>
          )}

          <form onSubmit={handleCsvIngest} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted">Target Symbol</label>
              <div className="text-sm font-semibold bg-accent px-3 py-2 rounded-md border border-border max-w-xs text-foreground font-mono">
                GBP/USD (GBPUSD)
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted">CSV Candles Block</label>
              <textarea
                value={uploadText}
                onChange={(e) => setUploadText(e.target.value)}
                rows={10}
                placeholder="Date,Time,Open,High,Low,Close&#10;2026-07-01,08:50,1.2000,1.2005,1.1995,1.2002&#10;2026-07-01,08:51,1.2002,1.2006,1.1998,1.2004"
                className="w-full p-4 border border-border rounded-md bg-transparent text-xs font-mono focus:border-primary outline-none"
              />
              <p className="text-[10px] text-muted-foreground leading-normal">
                Columns: <strong>Date (YYYY-MM-DD)</strong>, <strong>Time (HH:MM)</strong>, <strong>Open (float)</strong>, <strong>High (float)</strong>, <strong>Low (float)</strong>, <strong>Close (float)</strong>. Header row is optional.
              </p>
            </div>

            <button
              type="submit"
              className="px-5 h-10 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors shadow-sm"
            >
              Start Ingest
            </button>
          </form>
        </div>
      )}

      {/* Tab Contents: System Logs */}
      {activeTab === 'logs' && (
        <div className="border border-border rounded-lg bg-card text-card-foreground overflow-hidden shadow-sm animate-fade-in">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="font-bold text-sm">Latest Audit Trails</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-accent/40 text-muted-foreground font-semibold uppercase tracking-wider border-b border-border">
                  <th className="px-6 py-3">Timestamp</th>
                  <th className="px-6 py-3">Actor</th>
                  <th className="px-6 py-3">Action</th>
                  <th className="px-6 py-3">Target</th>
                  <th className="px-6 py-3">Context Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-muted-foreground">
                {logsList.map((log) => (
                  <tr key={log.id} className="hover:bg-accent/20 transition-colors">
                    <td className="px-6 py-3.5 text-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="px-6 py-3.5 text-foreground">{log.actor?.email || 'SYSTEM'}</td>
                    <td className="px-6 py-3.5"><span className="font-semibold text-primary">{log.action}</span></td>
                    <td className="px-6 py-3.5">{log.targetType} ({log.targetId || 'N/A'})</td>
                    <td className="px-6 py-3.5 max-w-xs truncate" title={log.metadata}>{log.metadata || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
