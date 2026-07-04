'use client';

import { usePathname } from 'next/navigation';
import NavBar from './NavBar';
import React from 'react';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // NavBar is displayed on all pages so users can access profile and logout

  return (
    <>
      <NavBar />
      <main className="flex-1">{children}</main>
      
      <footer className="border-t border-border py-6 bg-card text-card-foreground">
        <div className="max-w-6xl mx-auto px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs text-muted leading-relaxed">
            Historical statistics only. Past patterns do not predict future results. Not investment advice.
          </p>
          <p className="text-[10px] text-muted/60 mt-1">
            &copy; {new Date().getFullYear()} ProbabilityTool. All rights reserved. Data versioned and verifiable on-demand.
          </p>
        </div>
      </footer>
    </>
  );
}
