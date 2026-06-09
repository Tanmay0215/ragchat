"use client";

import { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import {
  Bot,
  ArrowRight,
  Shield,
  Zap,
  RefreshCw,
  FileText,
  Linkedin,
  Twitter,
  Facebook,
  MessageSquare,
  CheckCircle2,
  Database,
  Globe,
  Code2,
  Menu,
  X,
  Calendar,
  Users,
} from 'lucide-react';

const impactStats = [
  { value: '80%', label: 'Ticket deflection' },
  { value: '180k', label: 'Questions answered' },
  { value: '10+', label: 'Months of runway' },
];

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[0.72rem] font-bold uppercase tracking-[0.22em] text-[#2A8E9E]">
      {children}
    </div>
  );
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-[#2A8E9E] selection:text-white overflow-x-hidden">
      <Script id="ragchat-config" strategy="afterInteractive">
        {`
          window.ragchatConfig = {
            chatbotId: "4301a283-3cd2-4a61-9624-642cb6cd86f7",
            apiHost: "https://ragapi.pixelapp.tech"
          };
        `}
      </Script>
      <Script src={process.env.NODE_ENV === 'development' ? "http://localhost:5173/widget.js" : "https://ragchat-widget.vercel.app/widget.js"} strategy="afterInteractive" async />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "RAGChat",
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "All",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            },
            "description": "Upload a PDF or text file and get an embeddable AI chat widget powered by Gemini. Set up a live AI support assistant on your website in minutes.",
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.9",
              "ratingCount": "1248"
            }
          })
        }}
      />
      
      {/* ── NAV ────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg sm:text-xl tracking-tight">
            <div className="bg-[#2A8E9E] text-white p-1.5 rounded-lg shadow-sm">
              <Bot size={20} strokeWidth={2.5} className="sm:w-[22px] sm:h-[22px]" />
            </div>
            <span>RAGChat</span>
          </div>
          
          <nav className="hidden lg:flex items-center gap-8">
            <a href="#features" className="text-slate-600 font-medium text-sm hover:text-slate-900 transition-colors">Products</a>
            <a href="#customers" className="text-slate-600 font-medium text-sm hover:text-slate-900 transition-colors">Customers</a>
            <Link href="/pricing" className="text-slate-600 font-medium text-sm hover:text-slate-900 transition-colors">Pricing</Link>
            <a href="#learn" className="text-slate-600 font-medium text-sm hover:text-slate-900 transition-colors">Learn</a>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link href="/login" className="hidden sm:flex items-center justify-center px-5 py-2.5 rounded-full font-semibold text-sm text-slate-600 hover:text-slate-900 transition-all hover:bg-slate-50">
              Login
            </Link>
            <Link href="/contact" className="hidden lg:flex items-center justify-center px-5 py-2.5 rounded-full font-semibold text-sm border border-slate-200 text-slate-700 hover:border-[#2A8E9E] hover:text-[#2A8E9E] transition-all">
              Book a Demo
            </Link>
            <Link href="/signup" className="hidden sm:flex items-center justify-center px-5 sm:px-6 py-2 sm:py-2.5 rounded-full font-semibold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow active:scale-95">
              Get Started
            </Link>
            
            {/* Hamburger menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all border border-slate-200/60"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-[100%] left-0 w-full bg-white border-b border-slate-200 shadow-xl py-6 px-6 space-y-4 animate-in slide-in-from-top duration-300 z-55 flex flex-col">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-700 font-semibold text-base py-2 border-b border-slate-100 hover:text-[#2A8E9E] transition-colors"
            >
              Products
            </a>
            <a 
              href="#customers" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-700 font-semibold text-base py-2 border-b border-slate-100 hover:text-[#2A8E9E] transition-colors"
            >
              Customers
            </a>
            <Link 
              href="/pricing" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-700 font-semibold text-base py-2 border-b border-slate-100 hover:text-[#2A8E9E] transition-colors"
            >
              Pricing
            </Link>
            <a 
              href="#learn" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-700 font-semibold text-base py-2 border-b border-slate-100 hover:text-[#2A8E9E] transition-colors"
            >
              Learn
            </a>
            <div className="flex flex-col gap-3 pt-4">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center py-3 rounded-full font-bold text-sm text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200"
              >
                Login
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center py-3 rounded-full font-bold text-sm text-[#2A8E9E] bg-[#2A8E9E]/8 hover:bg-[#2A8E9E]/15 transition-colors border border-[#2A8E9E]/30"
              >
                Book a Demo
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center py-3 rounded-full font-bold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-colors shadow-glow"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO ───────────────────────────────────── */}
      <section className="w-full bg-[#F4F7F8] pt-16 sm:pt-24 pb-32 sm:pb-48 relative overflow-hidden bg-grid-pattern">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/60 via-transparent to-transparent"></div>

        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center relative z-10">
          <div className="flex flex-col items-start text-left w-full">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[10px] sm:text-xs font-semibold text-slate-600 mb-6 sm:mb-8 shadow-sm">
              <span className="flex h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#2A8E9E]"></span>
              RAGChat 2.0 is now live
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-[4.5rem] font-bold leading-[1.1] lg:leading-[1.05] tracking-tight text-slate-900 mb-4 sm:mb-6">
              Deploy an AI <br className="hidden lg:inline" />
              support agent <br className="hidden lg:inline" />
              in seconds.
            </h1>
            
            <p className="text-base sm:text-lg lg:text-xl text-slate-500 max-w-lg mb-8 sm:mb-10 leading-relaxed font-normal">
              Empower your business with an AI agent that knows your docs inside out. Simple uploads, instant embed codes, zero hallucinations.
            </p>

            <div className="flex items-center bg-white border border-slate-200 rounded-[2rem] p-1.5 sm:p-2 w-full max-w-md mb-10 sm:mb-12 shadow-soft hover:shadow-md transition-shadow duration-300">
              <input
                type="email"
                placeholder="Enter your work email"
                className="flex-1 w-full min-w-0 bg-transparent border-none outline-none px-4 sm:px-6 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 font-medium"
              />
              <Link href="/signup" className="flex items-center justify-center px-4 sm:px-6 py-3 sm:py-3.5 rounded-[1.5rem] font-semibold bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow whitespace-nowrap text-sm sm:text-base shrink-0">
                <span className="hidden sm:inline">Start Free Trial</span>
                <span className="sm:hidden">Start Free</span>
                <ArrowRight size={16} className="ml-1 sm:ml-2 sm:w-[18px] sm:h-[18px]" />
              </Link>
            </div>

            <div className="text-[0.65rem] sm:text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest mb-4 sm:mb-6">Trusted by innovative teams</div>
            <div className="flex flex-wrap items-center gap-4 sm:gap-8 opacity-60 grayscale mix-blend-multiply">
              <div className="text-xl sm:text-2xl font-black tracking-tighter">Klarna.</div>
              <div className="text-xl sm:text-2xl font-black tracking-tight">coinbase</div>
              <div className="text-xl sm:text-2xl font-black tracking-tighter flex items-center gap-1">
                <span className="text-slate-800">✿</span> instacart
              </div>
            </div>
          </div>

          <div className="relative w-full h-[520px] hidden lg:block perspective-1000">
            <div className="absolute top-8 left-8 w-[420px] bg-white rounded-3xl shadow-float border border-slate-100 p-8 flex flex-col z-10 animate-float">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-100">
                    <Database size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900">Knowledge Base</div>
                    <div className="text-slate-400 text-xs font-medium">Syncing active</div>
                  </div>
                </div>
                <div className="bg-[#2A8E9E]/10 text-[#2A8E9E] text-xs font-bold px-2.5 py-1 rounded-full">Healthy</div>
              </div>

              <div className="mb-6">
                <div className="text-slate-500 text-sm font-medium mb-1">Total Indexed Documents</div>
                <div className="text-4xl font-bold tracking-tight text-slate-900">1,248</div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-500 mb-2">
                    <span>Processing Capacity</span>
                    <span className="text-[#2A8E9E]">92%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-[#2A8E9E] h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50 mt-4">
                  <CheckCircle2 size={18} className="text-[#2A8E9E]" />
                  <div className="text-sm font-medium text-slate-700">All sources up to date</div>
                </div>
              </div>
            </div>

            <div className="absolute top-48 right-[-20px] w-[340px] bg-white rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] border border-slate-100 flex flex-col z-20 animate-float-delayed overflow-hidden">
              <div className="bg-[#2A8E9E] px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white">
                      <Bot size={18} />
                    </div>
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#2A8E9E] rounded-full"></div>
                  </div>
                  <div>
                    <div className="text-white text-sm font-bold">RAGChat Agent</div>
                    <div className="text-white/70 text-[0.65rem] font-medium">Typically replies instantly</div>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-slate-50/50 flex flex-col gap-4 h-[220px]">
                <div className="self-end max-w-[85%] bg-slate-100 text-slate-800 text-sm py-2.5 px-4 rounded-2xl rounded-tr-sm shadow-sm">
                  How do I reset my password?
                </div>

                <div className="self-start max-w-[90%] bg-white border border-slate-100 text-slate-800 text-sm py-3 px-4 rounded-2xl rounded-tl-sm shadow-soft">
                  <p className="mb-2">To reset your password, please visit the <span className="text-[#2A8E9E] font-medium">Settings &gt; Security</span> page.</p>
                  <p>Would you like a direct link?</p>
                </div>

                <div className="self-start bg-white border border-slate-100 py-2.5 px-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                </div>
              </div>

              <div className="p-3 bg-white border-t border-slate-100">
                <div className="bg-slate-100 rounded-full px-4 py-2.5 text-xs text-slate-400 flex items-center justify-between">
                  <span>Type a message...</span>
                  <div className="w-6 h-6 bg-[#2A8E9E] rounded-full flex items-center justify-center text-white">
                    <ArrowRight size={12} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── THE OVERLAP & FEATURE GRID ──────────────── */}
      <section id="features" className="w-full bg-white rounded-t-[32px] sm:rounded-t-[40px] -mt-12 sm:-mt-16 relative z-30 pt-20 sm:pt-32 pb-16 sm:pb-24 border-t border-slate-100 shadow-[0_-20px_40px_rgba(0,0,0,0.02)]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="grid gap-6 sm:gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.72fr)] lg:items-end mb-12 sm:mb-18 lg:mb-20">
            <div className="max-w-3xl">
              <SectionEyebrow>Future of Support</SectionEyebrow>
              <h2 className="mt-3 sm:mt-5 text-3xl sm:text-4xl lg:text-[3.65rem] font-bold text-slate-900 leading-[1.1] lg:leading-[1.02] tracking-[-0.02em] lg:tracking-[-0.04em]">
                An experience that grows with your scale.
              </h2>
            </div>
            <div className="max-w-md lg:justify-self-end">
              <p className="text-base sm:text-[1.05rem] text-slate-500 leading-7 sm:leading-8 font-medium">
                Design an automated support system that works for your business and feels thoughtful from first setup to daily operations.
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)]">
            <div className="rounded-[24px] sm:rounded-[34px] border border-slate-200 bg-[linear-gradient(135deg,#f8fbfc_0%,#ffffff_55%,#f6f8fb_100%)] p-6 sm:p-8 lg:p-10 shadow-soft">
              <div className="flex flex-col gap-8 lg:gap-10 lg:grid lg:grid-cols-[minmax(0,0.88fr)_minmax(250px,0.82fr)] lg:items-end h-full">
                <div className="max-w-xl">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#2A8E9E]/10 rounded-2xl flex items-center justify-center mb-6 sm:mb-8">
                    <RefreshCw size={24} className="sm:w-7 sm:h-7 text-[#2A8E9E]" strokeWidth={2} />
                  </div>
                  <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-slate-400 mb-3 sm:mb-4">
                    Lead capability
                  </div>
                  <h3 className="text-2xl sm:text-[2rem] lg:text-[2.35rem] font-bold text-slate-900 leading-[1.1] lg:leading-[1.05] tracking-tight lg:tracking-[-0.03em] mb-4">
                    Instant setup, without the usual AI project overhead.
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-6 sm:leading-8 font-medium max-w-lg">
                    Upload your existing PDFs, Word docs, and FAQs, then move straight into a working support assistant instead of a long configuration cycle.
                  </p>
                </div>

                <div className="rounded-[20px] sm:rounded-[28px] border border-slate-200 bg-white/90 p-5 sm:p-6 lg:p-7">
                  <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-slate-400 mb-4 sm:mb-5">
                    What it replaces
                  </div>
                  <div className="space-y-3 sm:space-y-4">
                    <div className="rounded-xl sm:rounded-2xl bg-slate-50 px-4 py-3 sm:py-4">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 mb-1">Manual answer drafting</div>
                      <div className="text-xs sm:text-sm leading-5 sm:leading-6 text-slate-500">
                        Fewer repetitive responses written from scratch by the team.
                      </div>
                    </div>
                    <div className="rounded-xl sm:rounded-2xl bg-slate-50 px-4 py-3 sm:py-4">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 mb-1">Slow onboarding cycles</div>
                      <div className="text-xs sm:text-sm leading-5 sm:leading-6 text-slate-500">
                        Faster deployment using the knowledge your team maintains.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 sm:p-8 shadow-soft">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#2A8E9E]/10 rounded-2xl flex items-center justify-center mb-6 sm:mb-7">
                  <FileText size={24} className="sm:w-7 sm:h-7 text-[#2A8E9E]" strokeWidth={2} />
                </div>
                <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-slate-400 mb-3 sm:mb-4">
                  Accuracy
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2 sm:mb-3 tracking-tight">Always accurate</h3>
                <p className="text-sm sm:text-base text-slate-500 leading-6 sm:leading-8 font-medium">
                  Run operations with confidence. The assistant answers from the knowledge base you provide, so the experience stays grounded.
                </p>
              </div>

              <div className="rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-[#f7fafb] p-6 sm:p-8 shadow-soft">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#2A8E9E]/10 rounded-2xl flex items-center justify-center mb-6 sm:mb-7">
                  <Shield size={24} className="sm:w-7 sm:h-7 text-[#2A8E9E]" strokeWidth={2} />
                </div>
                <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-slate-400 mb-3 sm:mb-4">
                  Security
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2 sm:mb-3 tracking-tight">Unmatched security</h3>
                <p className="text-sm sm:text-base text-slate-500 leading-6 sm:leading-8 font-medium">
                  Keep customer knowledge protected with organization-wide isolation, so your docs stay private and never bleed across models.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY US / BENTO GRID ────────────────────── */}
      <section id="customers" className="w-full bg-[#f7f3ec] py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="max-w-2xl">
            <SectionEyebrow>Why Us</SectionEyebrow>
            <h2 className="mt-3 sm:mt-5 text-3xl sm:text-4xl lg:text-[3.25rem] font-bold tracking-[-0.02em] lg:tracking-[-0.04em] text-slate-950 leading-[1.1]">
              Teams prefer RAGChat when they need confidence more than spectacle.
            </h2>
          </div>

          <div className="mt-10 sm:mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            
            <div className="rounded-[24px] sm:rounded-[34px] bg-[#171b2a] p-8 sm:p-10 text-white shadow-[0_36px_70px_-42px_rgba(10,15,28,0.65)]">
              <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#8dd3de]">
                <Zap size={16} />
                Proof of fit
              </div>
              <div className="mt-6 sm:mt-8 grid gap-8 sm:gap-10 lg:grid-cols-[0.9fr_1.1fr]">
                <div>
                  <div className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] lg:tracking-[-0.06em] text-white">3k+</div>
                  <p className="mt-3 sm:mt-4 max-w-xs text-sm sm:text-base leading-6 sm:leading-7 text-white/68">
                    businesses already using a knowledge-grounded agent to absorb repetitive support volume.
                  </p>
                </div>
                <div className="space-y-4 sm:space-y-5">
                  <div className="rounded-[20px] sm:rounded-[24px] border border-white/10 bg-white/6 p-4 sm:p-5">
                    <div className="text-sm font-semibold text-white">For leaders</div>
                    <div className="mt-1.5 sm:mt-2 text-xs sm:text-sm leading-5 sm:leading-6 text-white/68">
                      Cleaner deflection metrics and fewer escalations that start with "the bot made this up."
                    </div>
                  </div>
                  <div className="rounded-[20px] sm:rounded-[24px] border border-white/10 bg-white/6 p-4 sm:p-5">
                    <div className="text-sm font-semibold text-white">For agents</div>
                    <div className="mt-1.5 sm:mt-2 text-xs sm:text-sm leading-5 sm:leading-6 text-white/68">
                      Less repetitive queue work, more time for the conversations that actually need human judgment.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="rounded-[24px] sm:rounded-[34px] border border-slate-200 bg-white p-6 sm:p-8 shadow-soft">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-[#2A8E9E]/10 text-[#2A8E9E] shrink-0">
                    <MessageSquare size={24} className="w-6 h-6" />
                  </div>
                  <div className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 leading-tight">
                    Instant answers without the uncanny marketing tone
                  </div>
                </div>
                <p className="mt-4 sm:mt-6 text-sm sm:text-base leading-6 sm:leading-7 text-slate-600">
                  The page now leans into composure, proof, and system clarity so visitors feel the assistant is built for operations, not just demos.
                </p>
              </div>

              <div className="rounded-[24px] sm:rounded-[34px] border border-slate-200 bg-white p-6 sm:p-8 shadow-soft flex flex-col">
                <div className="mb-4 sm:mb-5 flex items-center justify-between">
                  <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Support volume
                  </div>
                  <div className="rounded-full bg-[#f3f4f6] px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs font-semibold text-slate-600">
                    Last 6 months
                  </div>
                </div>
                <div className="text-3xl sm:text-4xl font-bold tracking-[-0.05em] text-slate-950">
                  -80.5%
                </div>
                
                <div className="mt-4 sm:mt-6 flex-1 min-h-[100px] sm:h-36 rounded-[20px] sm:rounded-[24px] bg-[linear-gradient(180deg,rgba(42,142,158,0.16)_0%,rgba(42,142,158,0.02)_100%)] p-4 sm:p-5">
                  <div className="relative flex h-full items-end justify-between gap-2 sm:gap-3">
                    {[92, 82, 66, 54, 36, 18].map((point, index) => (
                      <div key={point} className="flex h-full flex-1 items-end">
                        <div
                          className={`w-full rounded-sm sm:rounded-full ${index === 5 ? 'bg-[#2A8E9E]' : 'bg-slate-900/82'}`}
                          style={{ height: `${point}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-3 sm:mt-4 flex justify-between text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                  <span>May</span>
                  <span>Jun</span>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* ── FEATURE DESCRIPTIONS (Core Capabilities) ────────── */}
      <section className="w-full bg-white py-20 lg:py-28 border-t border-b border-slate-100">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <SectionEyebrow>Core Capabilities</SectionEyebrow>
            <h2 className="mt-3 sm:mt-5 text-3xl sm:text-4xl lg:text-[3.25rem] font-bold tracking-tight text-slate-900 leading-[1.1]">
              A complete suite for customer engagement.
            </h2>
            <p className="mt-4 text-slate-500 text-base sm:text-lg leading-relaxed font-medium">
              We go beyond standard chatbot wrappers, offering a fully integrated toolset to manage conversations, bookings, and support queues.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "Vector-First RAG Ingestion",
                desc: "Upload PDFs, text documents, or scrape web URLs. We chunk, embed, and store your knowledge base using pgvector HNSW indexing to guarantee accurate, context-grounded AI replies.",
                icon: <Database size={24} className="text-[#2A8E9E]" />
              },
              {
                title: "Hybrid Human Handoff",
                desc: "Never leave customers stuck. Enable seamless agent takeover from a collaborative live inbox where support teams can transition conversations from AI to human mode instantly.",
                icon: <Users size={24} className="text-[#2A8E9E]" />
              },
              {
                title: "Interactive Calendar Booking",
                desc: "Sync with Google Calendar and define custom availability. Allow users to book consultations or visits directly within the floating Preact chat widget.",
                icon: <Calendar size={24} className="text-[#2A8E9E]" />
              },
              {
                title: "Unified Support Tickets",
                desc: "Track customer queries from creation to resolution. Instantly log conversation transcripts as prioritized tickets inside a simple kanban dashboard.",
                icon: <FileText size={24} className="text-[#2A8E9E]" />
              }
            ].map((feature, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 sm:p-8 hover:bg-slate-50 transition-colors shadow-soft flex flex-col items-start">
                <div className="w-12 h-12 bg-[#2A8E9E]/10 rounded-xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DARK NAVY STEPS (Glassmorphism) ────────── */}
      <section className="w-full bg-[#0A0F1C] py-20 lg:py-32 text-white relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#2A8E9E]/10 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
          <SectionEyebrow>Step-by-Step</SectionEyebrow>
          <h2 className="mt-3 sm:mt-5 text-3xl sm:text-4xl lg:text-[3.2rem] font-bold leading-[1.1] max-w-3xl mb-12 sm:mb-16 lg:mb-24 tracking-tight text-white">
            Automate your support with a chatbot that learns from your data.
          </h2>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            <div className="glass-panel rounded-[24px] sm:rounded-3xl p-8 sm:p-10 relative overflow-hidden group hover:bg-white/5 transition-colors duration-300">
              <div className="text-[7rem] sm:text-[8rem] lg:text-[10rem] font-black text-white/[0.03] absolute -top-8 sm:-top-12 right-0 sm:-right-4 leading-none select-none transition-transform duration-500 group-hover:scale-110">1</div>
              <div className="relative z-10 mt-4 sm:mt-8">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/10 flex items-center justify-center mb-6 sm:mb-8 backdrop-blur-sm border border-white/10">
                  <Globe size={20} className="sm:w-6 sm:h-6 text-white" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3 tracking-tight">Open your account</h3>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-medium">
                  Sign up to RAGChat and set up your tailored workspace from the dashboard in seconds.
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-[24px] sm:rounded-3xl p-8 sm:p-10 relative overflow-hidden group hover:bg-white/5 transition-colors duration-300">
              <div className="text-[7rem] sm:text-[8rem] lg:text-[10rem] font-black text-white/[0.03] absolute -top-8 sm:-top-12 right-0 sm:-right-4 leading-none select-none transition-transform duration-500 group-hover:scale-110">2</div>
              <div className="relative z-10 mt-4 sm:mt-8">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/10 flex items-center justify-center mb-6 sm:mb-8 backdrop-blur-sm border border-white/10">
                  <Database size={20} className="sm:w-6 sm:h-6 text-white" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3 tracking-tight">Upload your docs</h3>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-medium">
                  Move PDFs, FAQs, and support docs into your account and our engine indexes them instantly.
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-[24px] sm:rounded-3xl p-8 sm:p-10 relative overflow-hidden group hover:bg-white/5 transition-colors duration-300">
              <div className="text-[7rem] sm:text-[8rem] lg:text-[10rem] font-black text-white/[0.03] absolute -top-8 sm:-top-12 right-0 sm:-right-4 leading-none select-none transition-transform duration-500 group-hover:scale-110">3</div>
              <div className="relative z-10 mt-4 sm:mt-8">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#2A8E9E]/20 flex items-center justify-center mb-6 sm:mb-8 backdrop-blur-sm border border-[#2A8E9E]/30 text-[#2A8E9E]">
                  <Code2 size={20} className="sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3 tracking-tight">Embed & Deflect</h3>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-medium">
                  Paste the 2-line widget code on your site and watch the AI instantly resolve customer queries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BOOK A DEMO CTA ────────────────────────── */}
      <section className="bg-white py-16 sm:py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-[32px] sm:rounded-[40px] border border-slate-200 overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.06)] grid lg:grid-cols-2">
            {/* Left: copy */}
            <div className="bg-[#F4F7F8] p-8 sm:p-12 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#2A8E9E] mb-4">
                <span className="w-2 h-2 rounded-full bg-[#2A8E9E] animate-pulse" />
                Free · 20 minutes · No prep needed
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-4">
                See your support bot<br />live before you commit.
              </h2>
              <p className="text-slate-500 text-base leading-7 mb-8 font-medium">
                We&apos;ll upload your docs, set up your chatbot, and embed it on a test page — live on the call. Walk away with a working AI agent or it&apos;s on us.
              </p>
              <div className="space-y-3 mb-8">
                {[
                  'Your actual documents, not a generic demo',
                  'See 80% ticket deflection in your own data',
                  'Answers within hours, not days',
                ].map(item => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#2A8E9E]/15 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 size={12} className="text-[#2A8E9E]" />
                    </div>
                    <span className="text-sm text-slate-700 font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 self-start px-7 py-3.5 rounded-full font-bold text-sm bg-[#2A8E9E] text-white hover:bg-[#227582] transition-all hover:-translate-y-0.5 shadow-glow"
              >
                Book a free demo <ArrowRight size={15} />
              </Link>
            </div>

            {/* Right: social proof */}
            <div className="bg-white p-8 sm:p-12 flex flex-col justify-center gap-6 border-t lg:border-t-0 lg:border-l border-slate-200">
              <blockquote className="space-y-4">
                <p className="text-slate-700 text-sm leading-7 font-medium italic">
                  &ldquo;We saw the demo on Monday. By Thursday it was live on our site and handling 60% of our support volume. The fastest ROI we&apos;ve shipped this year.&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#2A8E9E]/15 border border-[#2A8E9E]/20 flex items-center justify-center text-sm font-extrabold text-[#2A8E9E]">S</div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Sarah K.</p>
                    <p className="text-[10px] text-slate-400 font-medium">Head of Customer Success</p>
                  </div>
                </div>
              </blockquote>

              <div className="border-t border-slate-100 pt-6 grid grid-cols-3 gap-4">
                {[
                  { val: '3k+', lbl: 'Teams onboarded' },
                  { val: '80%', lbl: 'Ticket deflection' },
                  { val: '20m', lbl: 'To a working bot' },
                ].map(({ val, lbl }) => (
                  <div key={lbl} className="text-center">
                    <div className="text-2xl font-black text-slate-900">{val}</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">{lbl}</div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">What happens after you book</p>
                {[
                  'Confirmation email within a few hours',
                  '20-min video call — you drive the demo',
                  'Walk away with your bot live or a free trial',
                ].map((step, i) => (
                  <div key={step} className="flex items-start gap-3 text-xs text-slate-600 font-medium">
                    <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 shrink-0">{i + 1}</div>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── METRICS & IMPACT ───────────────────────── */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-12">
          <div className="text-center">
            <SectionEyebrow>Our Impact</SectionEyebrow>
            <h2 className="mx-auto mt-3 sm:mt-5 max-w-2xl text-3xl sm:text-4xl font-bold tracking-[-0.02em] lg:tracking-[-0.04em] text-slate-950 lg:text-[3rem] leading-[1.1]">
              We help ambitious teams scale support without scaling noise.
            </h2>
            <p className="mx-auto mt-4 sm:mt-6 max-w-xl text-base sm:text-lg leading-7 sm:leading-8 text-slate-600">
              The outcome is not just faster answers. It is a support operation that feels more reliable to customers and more manageable to the team behind it.
            </p>
          </div>

          <div className="mt-10 sm:mt-14 grid gap-4 sm:gap-6 md:grid-cols-3">
            {impactStats.map((stat) => (
              <div key={stat.label} className="rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-[#fbfaf7] p-6 sm:p-8 text-center">
                <div className="text-5xl sm:text-6xl font-bold tracking-[-0.05em] lg:tracking-[-0.07em] text-slate-950 lg:text-7xl">
                  {stat.value.includes('%') ? (
                    <>
                      {stat.value.replace('%', '')}
                      <span className="text-[#2A8E9E]">%</span>
                    </>
                  ) : stat.value.includes('+') ? (
                    <>
                      {stat.value.replace('+', '')}
                      <span className="text-[#2A8E9E]">+</span>
                    </>
                  ) : stat.value.endsWith('k') ? (
                    <>
                      {stat.value.slice(0, -1)}
                      <span className="text-[#2A8E9E]">k</span>
                    </>
                  ) : (
                    stat.value
                  )}
                </div>
                <div className="mt-3 sm:mt-4 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-slate-500">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ──────────────────────────────── */}
      <section className="w-full bg-white pb-16 sm:pb-32">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="bg-[#0A0F1C] rounded-[32px] sm:rounded-[40px] p-8 sm:p-12 lg:p-20 flex flex-col lg:flex-row items-center justify-between gap-10 sm:gap-12 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute -right-20 -top-40 w-72 sm:w-96 h-72 sm:h-96 bg-[#2A8E9E]/30 blur-[80px] sm:blur-[100px] rounded-full pointer-events-none"></div>

            <div className="max-w-xl relative z-10 text-center lg:text-left">
              <div className="text-[#2A8E9E] font-bold text-xs uppercase tracking-[0.15em] mb-4">Try it now</div>
              <h2 className="text-3xl sm:text-4xl lg:text-[3rem] font-bold leading-[1.1] mb-4 sm:mb-6 tracking-tight">
                Ready to level up your support process?
              </h2>
              <p className="text-base sm:text-lg text-white/60 leading-relaxed font-medium">
                Join thousands of businesses deflecting tickets and delighting customers with simple document uploads and instant embed codes.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 shrink-0 relative z-10 w-full lg:w-auto">
              <Link href="/signup" className="flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-bold bg-[#2A8E9E] hover:bg-[#227582] transition-all text-sm sm:text-[0.95rem] hover:-translate-y-0.5 shadow-glow w-full sm:w-auto">
                Get Started Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────── */}
      <footer className="w-full bg-white pt-12 sm:pt-16 pb-8 border-t border-slate-100">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 sm:gap-12 mb-12 sm:mb-20">
            <div className="col-span-2 md:col-span-1 mb-4 md:mb-0">
              <div className="flex items-center gap-2.5 text-slate-900 font-bold text-xl tracking-tight mb-4 sm:mb-6">
                <div className="bg-[#2A8E9E] text-white p-1 rounded-md shadow-sm">
                  <Bot size={20} strokeWidth={2.5} />
                </div>
                RAGChat
              </div>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed font-medium max-w-xs">
                The easiest way to deploy AI agents powered by your company&apos;s knowledge base.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4 sm:mb-6 text-sm tracking-wide">Solutions</h4>
              <ul className="flex flex-col gap-2 sm:gap-3">
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Small Business</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Enterprise</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Agencies</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">E-commerce</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4 sm:mb-6 text-sm tracking-wide">Company</h4>
              <ul className="flex flex-col gap-2 sm:gap-3">
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">About Us</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Careers</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Contact</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Partners</a></li>
              </ul>
            </div>

            <div id="learn">
              <h4 className="font-bold text-slate-900 mb-4 sm:mb-6 text-sm tracking-wide">Resources</h4>
              <ul className="flex flex-col gap-2 sm:gap-3">
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Blog</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Documentation</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">API Reference</a></li>
                <li><a href="#" className="text-slate-500 hover:text-[#2A8E9E] font-medium text-xs sm:text-sm transition-colors">Help Center</a></li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-1 mt-4 md:mt-0">
              <h4 className="font-bold text-slate-900 mb-4 sm:mb-6 text-sm tracking-wide">Connect</h4>
              <div className="flex gap-3 sm:gap-4">
                <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-[#2A8E9E] hover:text-white hover:border-[#2A8E9E] transition-all shadow-sm">
                  <Twitter size={16} className="sm:w-[18px] sm:h-[18px]" />
                </a>
                <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-[#2A8E9E] hover:text-white hover:border-[#2A8E9E] transition-all shadow-sm">
                  <Linkedin size={16} className="sm:w-[18px] sm:h-[18px]" />
                </a>
                <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-[#2A8E9E] hover:text-white hover:border-[#2A8E9E] transition-all shadow-sm">
                  <Facebook size={16} className="sm:w-[18px] sm:h-[18px]" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-6 sm:pt-8 border-t border-slate-100">
            <div className="text-xs sm:text-sm text-slate-400 font-medium mb-3 md:mb-0">
              © {new Date().getFullYear()} RAGChat Inc. All rights reserved.
            </div>
            <div className="flex gap-4 sm:gap-6 text-xs sm:text-sm text-slate-400 font-medium">
              <Link href="/privacy" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
