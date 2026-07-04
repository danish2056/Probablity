import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider, AdminAuthProvider } from '@/lib/authContext';
import LayoutWrapper from '@/components/layout/LayoutWrapper';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Historical Probability Analysis Tool | Stats Only',
  description: 'Analyze historical session statistics for Forex, Crypto, Stocks, Indices, and Commodities with transparency and reproducibility.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <AuthProvider>
          <AdminAuthProvider>
            <LayoutWrapper>{children}</LayoutWrapper>
          </AdminAuthProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
