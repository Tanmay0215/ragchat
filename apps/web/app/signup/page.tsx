"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bot, ArrowRight, Check } from 'lucide-react';
import { signUp } from '@/lib/auth-client';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signUp.email({
        email,
        password,
        name,
      });

      if (result.error) {
        setError(result.error.message || 'Failed to sign up');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-root min-h-screen flex">
      {/* Left Column: Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 lg:px-16 xl:px-24 z-10 bg-[#050814] lg:border-r border-white/5 shadow-2xl relative">
        <div className="mx-auto w-full max-w-sm">
          <div className="flex flex-col mb-10">
            <Link href="/" className="nav-logo mb-10 w-fit">
              <div className="logo-icon">
                <Bot size={20} />
              </div>
              <span className="logo-text text-xl">RAGChat</span>
            </Link>
            <h1 className="hero-heading !text-3xl !mb-2 !text-left">Create an account</h1>
            <p className="hero-subheading !text-sm !mb-0 !text-left">Sign up to start building your AI agent</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-slate-300">Name</label>
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-300">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-slate-300">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                minLength={8}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
              />
            </div>
            <button type="submit" className="btn-primary w-full justify-center !py-3 !mt-6" disabled={loading}>
              {loading ? 'Creating account...' : (
                <>Sign Up <ArrowRight size={16} /></>
              )}
            </button>
          </form>
          <div className="mt-8 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-400 hover:text-violet-300 transition-colors font-medium">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column: Features Illustration */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center items-center relative z-0 p-12 xl:p-24 overflow-hidden">
        {/* Animated background restricted to right side on desktop */}
        <div className="absolute inset-0">
          <div className="bg-orb bg-orb-1" />
          <div className="bg-orb bg-orb-2" />
          <div className="bg-orb bg-orb-3" />
          <div className="bg-grid" />
        </div>

        <div className="w-full max-w-lg p-10 rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl relative z-10 group hover:-translate-y-2 transition-transform duration-500">
           <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
           <div className="relative z-10">
             <div className="hero-badge mb-6">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 mr-2 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></span>
                Instant Setup
             </div>
             <h2 className="text-3xl font-bold text-white mb-8">Start building your AI agent today.</h2>
             <ul className="space-y-6">
               {[
                 { title: "Upload your knowledge base", desc: "PDFs, Markdown, text files — we index it all." },
                 { title: "Custom AI behavior", desc: "Control the prompt, temperature, and identity." },
                 { title: "Embed anywhere", desc: "Drop a two-line script tag into any website." }
               ].map((feature, i) => (
                 <li key={i} className="flex gap-4 items-start">
                   <div className="w-10 h-10 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center flex-shrink-0 border border-violet-500/30">
                     <Check size={18} />
                   </div>
                   <div>
                     <h4 className="text-white font-medium text-lg">{feature.title}</h4>
                     <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                   </div>
                 </li>
               ))}
             </ul>
           </div>
        </div>
      </div>
    </div>
  );
}

