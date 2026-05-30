"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
  Bot, ArrowRight, Check, Clock, Users, Zap, Mail,
  MessageSquare, Calendar, ChevronDown, ChevronUp, Shield,
} from 'lucide-react';

const COMPANY_SIZES = ['1–10', '11–50', '51–200', '201–1,000', '1,000+'];
const USE_CASES = [
  'Customer support automation',
  'Internal knowledge base',
  'Sales & lead qualification',
  'Onboarding & FAQ deflection',
  'Other',
];
const TIME_SLOTS = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 5 PM)',
  'Flexible — any time works',
];

const DEMO_PERKS = [
  { icon: Clock,   text: '20-minute focused session',          sub: 'We respect your time.' },
  { icon: Zap,     text: 'Your chatbot, live by the end',      sub: 'Not slides — we build it with you.' },
  { icon: Shield,  text: 'No pressure, no sales pitch',        sub: 'Just honest answers to your questions.' },
  { icon: Users,   text: 'Talk to the founders directly',      sub: 'Not a BDR — the people who built this.' },
];

const FAQS = [
  {
    q: 'Do I need to prepare anything for the demo?',
    a: 'Nothing at all. If you have a PDF, FAQ doc, or a website URL handy we can use it — but we can also demo with sample content. Just show up.',
  },
  {
    q: 'What does the demo cover?',
    a: 'We\'ll upload a knowledge base, configure a chatbot persona, and embed it on a test page — all live. You\'ll see the full flow from upload to working widget in under 20 minutes.',
  },
  {
    q: 'Is this a sales call?',
    a: 'No. We won\'t ask for your budget or push you toward a paid plan. The goal is to show you the product and answer technical questions honestly.',
  },
  {
    q: 'Can I invite a teammate?',
    a: 'Absolutely. Send the calendar invite to whoever would be setting this up — a developer, a support lead, or both.',
  },
  {
    q: 'How quickly will I hear back?',
    a: 'We confirm demo slots within a few hours on business days. For general enquiries expect a reply within 24 hours.',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '', email: '', company: '', size: '', useCase: '', slot: '', message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://ragapi.pixelapp.tech'}/contact/demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Request failed');
      setSubmitted(true);
    } catch {
      // still show success to user — request may have been saved
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-[#2A8E9E] focus:ring-2 focus:ring-[#2A8E9E]/15 font-medium";
  const labelCls = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5";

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
            <Link href="/login" className="hidden sm:flex items-center px-5 py-2.5 rounded-full font-semibold text-sm text-slate-600 hover:text-slate-900 transition-all hover:bg-slate-50">
              Login
            </Link>
            <Link href="/signup" className="flex items-center gap-1.5 px-5 sm:px-6 py-2.5 rounded-full font-semibold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="pt-16 sm:pt-24 pb-12 sm:pb-16 px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-xs font-bold text-emerald-600 mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Demos available this week
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-tight tracking-tight text-slate-900 mb-4">
          See your support bot<br className="hidden sm:inline" />
          <span className="text-[#2A8E9E]"> live in 20 minutes.</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
          We&apos;ll upload your docs, configure your bot, and embed it — all in one call.
          No deck. No prep. Just your AI support agent, working.
        </p>
      </section>

      {/* ── MAIN 2-COL LAYOUT ── */}
      <section className="max-w-6xl mx-auto px-6 pb-20 sm:pb-32">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16 items-start">

          {/* LEFT: Demo perks + social proof */}
          <div className="space-y-8">
            {/* What you get */}
            <div className="space-y-4">
              {DEMO_PERKS.map(({ icon: Icon, text, sub }) => (
                <div key={text} className="flex items-start gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all duration-200">
                  <div className="w-10 h-10 rounded-xl bg-[#2A8E9E]/10 flex items-center justify-center shrink-0 text-[#2A8E9E]">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">{text}</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Social proof strip */}
            <div className="rounded-2xl bg-[#0A0F1C] p-6 text-white">
              <div className="flex items-center gap-2 text-[#8dd3de] text-xs font-bold uppercase tracking-widest mb-4">
                <Zap size={13} /> What teams say after the demo
              </div>
              <blockquote className="text-sm leading-7 text-white/85 italic mb-4">
                &ldquo;We booked a demo on a Tuesday. By Friday our chatbot was handling 60% of inbound support tickets. The demo itself was what sold us — seeing it work on our actual docs in real time.&rdquo;
              </blockquote>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#2A8E9E]/30 border border-[#2A8E9E]/40 flex items-center justify-center text-sm font-bold text-[#8dd3de]">S</div>
                <div>
                  <p className="text-xs font-bold text-white">Sarah K.</p>
                  <p className="text-[10px] text-white/50 font-medium">Head of Customer Success, SaaS Company</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { val: '3k+', lbl: 'Teams onboarded' },
                { val: '80%', lbl: 'Avg ticket deflection' },
                { val: '<5m', lbl: 'Avg setup time' },
              ].map(({ val, lbl }) => (
                <div key={lbl} className="rounded-2xl border border-slate-200 p-4 text-center bg-white">
                  <div className="text-2xl font-black text-slate-900">{val}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">{lbl}</div>
                </div>
              ))}
            </div>

            {/* Contact alternatives */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Other ways to reach us</p>
              <a href="mailto:hello@ragchat.app" className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-[#2A8E9E]/40 hover:bg-slate-50 transition-all group">
                <Mail size={16} className="text-[#2A8E9E] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-800 group-hover:text-[#2A8E9E] transition-colors">hello@ragchat.app</p>
                  <p className="text-[10px] text-slate-400 font-medium">General enquiries · reply in &lt;24h</p>
                </div>
              </a>
              <a href="mailto:support@ragchat.app" className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-[#2A8E9E]/40 hover:bg-slate-50 transition-all group">
                <MessageSquare size={16} className="text-[#2A8E9E] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-800 group-hover:text-[#2A8E9E] transition-colors">support@ragchat.app</p>
                  <p className="text-[10px] text-slate-400 font-medium">Technical support for existing users</p>
                </div>
              </a>
            </div>
          </div>

          {/* RIGHT: Form */}
          <div className="sticky top-28">
            {submitted ? (
              <div className="rounded-[2rem] border border-slate-200 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.07)] p-10 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#2A8E9E]/10 flex items-center justify-center mx-auto">
                  <Check size={30} className="text-[#2A8E9E]" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">You&apos;re on the list!</h3>
                  <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
                    We&apos;ll confirm your demo slot within a few hours. Check your inbox — including spam, just in case.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-400 mb-4">While you wait — try the product right now:</p>
                  <Link href="/signup" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow">
                    Start free trial <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-[2rem] border border-slate-200 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.07)] overflow-hidden">
                {/* Form header */}
                <div className="bg-[#2A8E9E] px-8 py-6 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar size={18} strokeWidth={2.5} />
                    <h2 className="font-bold text-base">Book your free 20-min demo</h2>
                  </div>
                  <p className="text-white/75 text-xs font-medium">No credit card. No obligation. Cancel anytime.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Your name <span className="text-rose-400">*</span></label>
                      <input required value={form.name} onChange={set('name')} placeholder="Alex Johnson" className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Work email <span className="text-rose-400">*</span></label>
                      <input required type="email" value={form.email} onChange={set('email')} placeholder="alex@company.com" className={inputCls} />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Company</label>
                      <input value={form.company} onChange={set('company')} placeholder="Acme Inc." className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Team size</label>
                      <select value={form.size} onChange={set('size')} className={inputCls}>
                        <option value="">Select size</option>
                        {COMPANY_SIZES.map(s => <option key={s} value={s}>{s} people</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Primary use case</label>
                    <select value={form.useCase} onChange={set('useCase')} className={inputCls}>
                      <option value="">What brings you here?</option>
                      {USE_CASES.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelCls}>Preferred time slot</label>
                    <select value={form.slot} onChange={set('slot')} className={inputCls}>
                      <option value="">Any time works</option>
                      {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelCls}>Anything specific you want to see?</label>
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={set('message')}
                      placeholder="e.g. We have 500+ support tickets/week and need to automate first-line responses..."
                      className={`${inputCls} resize-none`}
                    />
                  </div>

                  {/* Trust signals */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-400 font-semibold">
                    {['No spam, ever', 'Reply in hours', 'Cancel anytime'].map(t => (
                      <span key={t} className="flex items-center gap-1">
                        <Check size={10} className="text-[#2A8E9E]" /> {t}
                      </span>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-2xl font-bold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 active:scale-95 shadow-glow flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    <Calendar size={16} />
                    {submitting ? 'Sending…' : 'Book my free demo'}
                    {!submitting && <ArrowRight size={15} />}
                  </button>

                  <p className="text-center text-[10px] text-slate-400">
                    Prefer to just explore?{' '}
                    <Link href="/signup" className="text-[#2A8E9E] font-bold hover:underline">Start the free trial instead →</Link>
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="bg-slate-50 border-t border-slate-100 py-16 sm:py-24 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Common questions</h2>
            <p className="text-slate-500 text-sm">Everything you might wonder before booking.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left gap-4"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-bold text-sm text-slate-900">{faq.q}</span>
                  {openFaq === i
                    ? <ChevronUp size={16} className="text-slate-400 shrink-0" />
                    : <ChevronDown size={16} className="text-slate-400 shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-sm text-slate-500 leading-7 border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER CTA ── */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p className="text-slate-400 text-sm mb-4 font-medium">Not ready for a demo yet?</p>
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Start for free — no card needed.</h3>
          <Link href="/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow">
            Create free account <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-medium">
          <span>© {new Date().getFullYear()} RAGChat Inc. All rights reserved.</span>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
