"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Bot, Check, X, ArrowRight, Zap } from 'lucide-react';

const PLANS = {
  free: {
    name: 'Free',
    monthly: 0,
    annual: 0,
    annualMonthly: 0,
    description: 'Perfect for trying out RAGChat.',
    cta: 'Get started free',
    ctaHref: '/signup',
    ctaStyle: 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
    highlight: false,
    badge: null,
  },
  pro: {
    name: 'Pro',
    monthly: 19,
    annual: 180,
    annualMonthly: 15,
    description: 'For growing teams that need reliable AI support.',
    cta: 'Start Pro trial',
    ctaHref: '/signup',
    ctaStyle: 'bg-[#2A8E9E] text-white hover:bg-[#227582] shadow-glow',
    highlight: true,
    badge: 'Most Popular',
  },
  scale: {
    name: 'Scale',
    monthly: 49,
    annual: 468,
    annualMonthly: 39,
    description: 'For businesses with high support volume.',
    cta: 'Start Scale trial',
    ctaHref: '/signup',
    ctaStyle: 'bg-slate-900 text-white hover:bg-slate-800',
    highlight: false,
    badge: null,
  },
};

type FeatureRow =
  | { type: 'section'; label: string }
  | { type: 'row'; label: string; free: React.ReactNode; pro: React.ReactNode; scale: React.ReactNode };

const FEATURES: FeatureRow[] = [
  { type: 'section', label: 'Usage' },
  { type: 'row', label: 'Chatbots',          free: '1',          pro: '5',          scale: 'Unlimited' },
  { type: 'row', label: 'AI messages / mo',  free: '200',        pro: '3,000',      scale: '15,000' },
  { type: 'row', label: 'Documents / bot',   free: '2',          pro: '20',         scale: 'Unlimited' },
  { type: 'row', label: 'Max file size',     free: '5 MB',       pro: '20 MB',      scale: '50 MB' },
  { type: 'section', label: 'Features' },
  { type: 'row', label: 'AI chat widget',           free: true,  pro: true,  scale: true },
  { type: 'row', label: 'Full analytics',           free: false, pro: true,  scale: true },
  { type: 'row', label: 'Human handoff inbox',      free: false, pro: true,  scale: true },
  { type: 'row', label: 'Tickets & bookings',       free: false, pro: true,  scale: true },
  { type: 'row', label: 'Remove RAGChat branding',  free: false, pro: true,  scale: true },
  { type: 'row', label: 'Webhook notifications',    free: false, pro: false, scale: true },
  { type: 'row', label: 'Priority support',         free: false, pro: false, scale: true },
  { type: 'section', label: 'Team' },
  { type: 'row', label: 'Team members', free: '1', pro: '5', scale: 'Unlimited' },
];

function FeatureValue({ val }: { val: React.ReactNode }) {
  if (val === true)  return <Check size={16} className="mx-auto text-[#2A8E9E]" />;
  if (val === false) return <X size={14} className="mx-auto text-slate-300" />;
  return <span className="text-sm font-semibold text-slate-700">{val}</span>;
}

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden">

      {/* ── NAV ── */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-slate-900 font-bold text-lg sm:text-xl tracking-tight">
            <div className="bg-[#2A8E9E] text-white p-1.5 rounded-lg shadow-sm">
              <Bot size={20} strokeWidth={2.5} />
            </div>
            <span>RAGChat</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden sm:flex items-center justify-center px-5 py-2.5 rounded-full font-semibold text-sm text-slate-600 hover:text-slate-900 transition-all hover:bg-slate-50">
              Login
            </Link>
            <Link href="/signup" className="flex items-center justify-center px-5 sm:px-6 py-2 sm:py-2.5 rounded-full font-semibold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="pt-16 sm:pt-24 pb-12 sm:pb-16 text-center px-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2A8E9E]/10 border border-[#2A8E9E]/20 text-xs font-semibold text-[#2A8E9E] mb-6">
          <Zap size={12} /> Simple, transparent pricing
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-tight tracking-tight text-slate-900 mb-4">
          Plans that scale with your support
        </h1>
        <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto mb-10 leading-relaxed">
          Start free, upgrade when you need more. No hidden fees, no surprises. Cancel anytime.
        </p>

        {/* Billing toggle */}
        <div className="inline-flex items-center gap-3 bg-slate-100 rounded-full p-1 text-sm font-semibold">
          <button
            onClick={() => setAnnual(false)}
            className={`px-5 py-2 rounded-full transition-all ${!annual ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`px-5 py-2 rounded-full transition-all flex items-center gap-2 ${annual ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Annual
            <span className="bg-[#2A8E9E] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">2 months free</span>
          </button>
        </div>
      </section>

      {/* ── PRICING CARDS ── */}
      <section className="max-w-5xl mx-auto px-6 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-stretch">
          {Object.entries(PLANS).map(([key, plan]) => (
            <div
              key={key}
              className={`relative rounded-[28px] border flex flex-col p-8 transition-shadow duration-200 ${
                plan.highlight
                  ? 'border-[#2A8E9E] shadow-[0_0_0_1px_#2A8E9E,0_20px_60px_-15px_rgba(42,142,158,0.25)] bg-white'
                  : 'border-slate-200 bg-white shadow-soft hover:shadow-md'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#2A8E9E] text-white text-[10px] font-extrabold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-glow whitespace-nowrap">
                  {plan.badge}
                </div>
              )}

              <div className="mb-6">
                <h2 className={`text-xs font-extrabold uppercase tracking-widest mb-3 ${plan.highlight ? 'text-[#2A8E9E]' : 'text-slate-400'}`}>
                  {plan.name}
                </h2>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-black text-slate-900">
                    ${annual && plan.annualMonthly > 0 ? plan.annualMonthly : plan.monthly}
                  </span>
                  <span className="text-sm text-slate-400 font-semibold">/ mo</span>
                </div>
                {annual && plan.annual > 0 && (
                  <p className="text-[11px] text-slate-400 font-medium">
                    Billed ${plan.annual}/year
                  </p>
                )}
                <p className="text-sm text-slate-500 mt-3 leading-relaxed">{plan.description}</p>
              </div>

              <div className="space-y-3 flex-1 mb-8">
                {(FEATURES.filter(f => f.type === 'row') as Extract<FeatureRow, { type: 'row' }>[]).map((row) => {
                  const val = key === 'free' ? row.free : key === 'pro' ? row.pro : row.scale;
                  if (val === false) return null;
                  return (
                    <div key={row.label} className="flex items-center gap-2.5">
                      <Check size={14} className="text-[#2A8E9E] shrink-0" />
                      <span className="text-sm text-slate-600 font-medium">
                        {typeof val === 'string' ? `${val} ${row.label.toLowerCase()}` : row.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <Link
                href={plan.ctaHref}
                className={`flex items-center justify-center gap-2 w-full py-3 rounded-full font-bold text-sm transition-all hover:-translate-y-0.5 active:scale-95 ${plan.ctaStyle}`}
              >
                {plan.cta}
                <ArrowRight size={15} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── COMPARISON TABLE ── */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Compare all features</h2>
          <p className="text-slate-500 text-sm">Everything you get at each tier.</p>
        </div>

        <div className="border border-slate-200 rounded-[24px] overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-200">
            <div className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">Feature</div>
            {['Free', 'Pro', 'Scale'].map((name, i) => (
              <div key={name} className={`p-4 text-center text-xs font-extrabold uppercase tracking-wider ${i === 1 ? 'text-[#2A8E9E]' : 'text-slate-500'}`}>
                {name}
              </div>
            ))}
          </div>

          {/* Rows */}
          {FEATURES.map((row, idx) => {
            if (row.type === 'section') {
              return (
                <div key={idx} className="grid grid-cols-4 bg-slate-50/80 border-b border-slate-200">
                  <div className="col-span-4 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-slate-400">
                    {row.label}
                  </div>
                </div>
              );
            }
            return (
              <div key={idx} className={`grid grid-cols-4 border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors`}>
                <div className="p-4 text-sm text-slate-600 font-medium flex items-center">{row.label}</div>
                <div className="p-4 text-center flex items-center justify-center"><FeatureValue val={row.free} /></div>
                <div className="p-4 text-center flex items-center justify-center"><FeatureValue val={row.pro} /></div>
                <div className="p-4 text-center flex items-center justify-center"><FeatureValue val={row.scale} /></div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="w-full bg-white pb-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-4xl mx-auto bg-[#0A0F1C] rounded-[32px] p-8 sm:p-12 text-center text-white relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#2A8E9E]/30 blur-[80px] rounded-full pointer-events-none" />
          <div className="relative z-10">
            <div className="text-[#2A8E9E] font-bold text-xs uppercase tracking-[0.15em] mb-3">Start today</div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 leading-tight">Ready to automate your support?</h2>
            <p className="text-white/60 text-sm leading-relaxed mb-8 max-w-md mx-auto">
              Join thousands of teams already using RAGChat. Free to start — no credit card required.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold bg-[#2A8E9E] hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow text-sm"
            >
              Get started free <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-slate-100 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <div className="bg-[#2A8E9E] text-white p-1 rounded-md">
              <Bot size={14} strokeWidth={2.5} />
            </div>
            <span>© {new Date().getFullYear()} RAGChat Inc. All rights reserved.</span>
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
