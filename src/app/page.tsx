import Link from 'next/link';
import PageContainer from '@/components/layout/PageContainer';
import { BarChart3, Database, ShieldCheck, Scale, ArrowRight } from 'lucide-react';

export default function Home() {
  const features = [
    {
      title: 'Precision Intraday Windows',
      description: 'Select minute-by-minute time frames in any timezone. Scan every session across months or years instantly.',
      icon: BarChart3,
    },
    {
      title: 'Wilson Score Intervals',
      description: 'Ditch naive averages. We calculate honest statistical confidence bands so you know if your sample size is truly reliable.',
      icon: Scale,
    },
    {
      title: 'Verifiable Data Lineage',
      description: 'No black boxes. Every calculation is reproducible and references a specific dataset version and timestamp.',
      icon: Database,
    },
    {
      title: 'Zero Forecasting Claims',
      description: 'We do not sell predictions, signals, or indicators. We deliver historical fact so you can trade with clarity.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="relative overflow-hidden bg-background min-h-[calc(100vh-4rem-4rem)] flex flex-col justify-center">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-primary/5 to-transparent blur-3xl -z-10 pointer-events-none" />

      <PageContainer className="flex flex-col items-center text-center gap-12 max-w-4xl">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent border border-border text-xs font-medium text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          Historical statistics only
        </div>

        {/* Hero Copy */}
        <div className="space-y-6">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-foreground text-balance">
            Maximum Simplicity.
            <br />
            <span className="text-primary">Maximum Accuracy.</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted max-w-2xl mx-auto leading-relaxed text-balance">
            Scan precise intraday time windows and analyze historical win/loss probabilities. Built for traders who value mathematical integrity over marketing claims.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
          <Link
            href="/analysis/new"
            className="flex items-center justify-center gap-2 h-12 px-6 rounded-md bg-primary hover:bg-primary-hover text-white font-medium transition-colors shadow-sm"
          >
            Analyze Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Core Value Props Grid */}
        <div className="grid sm:grid-cols-2 gap-6 text-left w-full mt-12 border-t border-border pt-16">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="flex gap-4 p-5 rounded-lg border border-border/50 bg-card/50">
                <div className="flex-shrink-0 p-2 rounded-md bg-accent text-primary h-fit">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </div>
  );
}
