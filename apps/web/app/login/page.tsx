"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bot, ArrowRight, Star } from 'lucide-react';
import { signIn } from '@/lib/auth-client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn.email({
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message || 'Failed to sign in');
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
      {/* Animated background restricted to right side on desktop */}
      <div className="fixed inset-0 lg:left-1/2 z-0">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="bg-grid" />
      </div>
      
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
            <h1 className="hero-heading !text-3xl !mb-2 !text-left">Welcome back</h1>
            <p className="hero-subheading !text-sm !mb-0 !text-left">Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}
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
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
              />
            </div>
            <button type="submit" className="btn-primary w-full justify-center !py-3 !mt-6" disabled={loading}>
              {loading ? 'Signing in...' : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </form>
          <div className="mt-8 text-center text-sm text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-violet-400 hover:text-violet-300 transition-colors font-medium">
              Sign up
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column: Testimonial */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center items-center relative z-10 p-12 xl:p-24">
        <div className="w-full max-w-lg p-10 rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl relative overflow-hidden group hover:-translate-y-2 transition-transform duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10">
            <div className="mb-8 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={20} className="text-amber-400 fill-amber-400" />
              ))}
            </div>
            <h3 className="text-2xl font-medium text-white mb-8 leading-relaxed">
              &quot;RAGChat completely transformed how we handle customer support. Our users get instant, accurate answers from our documentation, and our team saves hours every single day.&quot;
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                SJ
              </div>
              <div>
                <p className="text-white font-medium">Sarah Jenkins</p>
                <p className="text-slate-400 text-sm">CTO at TechNova</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

