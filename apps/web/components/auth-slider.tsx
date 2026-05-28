"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Lock, Loader2, Bot, ArrowRight } from "lucide-react";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";
import type { SignInInput, SignUpInput } from "@/types/auth";
import { signIn, signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import Lottie from "lottie-react";
import welcomeAnimation from "@/assets/animations/welcome-back.json";
import newAccountAnimation from "@/assets/animations/new-user.json";

const getDashboardCallbackURL = () => {
  const webUrl =
    process.env.NEXT_PUBLIC_WEB_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  return new URL("/dashboard", webUrl || "http://localhost:3000").toString();
};

export default function AuthSlider({ defaultMode = "signin" }: { defaultMode?: "signin" | "signup" }) {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(defaultMode === "signup");
  const [isPending, setIsPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Sign In Form
  const {
    register: registerSignIn,
    handleSubmit: handleSignInSubmit,
    formState: { errors: signInErrors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
  });

  // Sign Up Form
  const {
    register: registerSignUp,
    handleSubmit: handleSignUpSubmit,
    formState: { errors: signUpErrors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
  });

  const onSignIn = async (data: SignInInput) => {
    setServerError(null);
    setIsPending(true);
    try {
      const result = await signIn.email({
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        setServerError(result.error.message || 'Failed to sign in');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setServerError(err.message || 'An error occurred');
    } finally {
      setIsPending(false);
    }
  };

  const onSignUp = async (data: SignUpInput) => {
    setServerError(null);
    setIsPending(true);
    try {
      const result = await signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
      });

      if (result.error) {
        setServerError(result.error.message || 'Failed to sign up');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setServerError(err.message || 'An error occurred');
    } finally {
      setIsPending(false);
    }
  };

  const onGoogleSignIn = async () => {
    setServerError(null);
    setIsPending(true);
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: getDashboardCallbackURL(),
      });
      if (result.error) {
         setServerError(result.error.message || "Google authentication failed.");
      }
    } catch  {
      setServerError("Google authentication failed.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="relative w-full max-w-4xl min-h-[500px] sm:min-h-[600px] bg-white rounded-2xl sm:rounded-[2rem] border border-slate-200 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col md:flex-row">
      
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-grid-pattern opacity-40"></div>

      {/* --- LEFT SIDE (SIGN IN FORM) --- */}
      <div className={cn(
        "w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-12 transition-all duration-500 ease-in-out z-10",
        !isSignUp ? "relative md:absolute md:top-0 md:left-0 md:h-full opacity-100 pointer-events-auto block" : "absolute top-0 left-0 opacity-0 pointer-events-none hidden md:flex md:h-full"
      )}>
        <div className="w-full max-w-sm space-y-8 relative z-10">
          <div className="flex flex-col mb-6">
            <div className="flex items-center gap-2.5 text-slate-900 font-bold text-xl tracking-tight mb-6 w-fit cursor-pointer" onClick={() => router.push("/")}>
              <div className="bg-[#2A8E9E] text-white p-1.5 rounded-lg shadow-sm">
                <Bot size={20} strokeWidth={2.5} />
              </div>
              <span>RAGChat</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 mt-2 text-sm font-medium">Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSignInSubmit(onSignIn)} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  {...registerSignIn("email")}
                  type="email"
                  placeholder="you@example.com"
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-slate-50 border rounded-xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-medium",
                    signInErrors.email ? "border-red-500/50 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20" : "border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E]/20"
                  )}
                />
              </div>
              {signInErrors.email && <p className="text-xs text-red-500 px-1 font-medium">{signInErrors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  {...registerSignIn("password")}
                  type="password"
                  placeholder="••••••••"
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-slate-50 border rounded-xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-medium",
                    signInErrors.password ? "border-red-500/50 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20" : "border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E]/20"
                  )}
                />
              </div>
              {signInErrors.password && <p className="text-xs text-red-500 px-1 font-medium">{signInErrors.password.message}</p>}
            </div>

            {serverError && !isSignUp && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-lg text-center font-medium">
                 {serverError}
              </div>
            )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-xl font-semibold shadow-glow transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2 hover:-translate-y-0.5"
              >
                {isPending && !isSignUp ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {isPending && !isSignUp ? "Signing in..." : <>Sign In <ArrowRight size={16} /></>}
              </button>
          </form>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink-0 mx-4 text-slate-400 text-xs font-medium uppercase tracking-wider">Or continue with</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={isPending}
            className="w-full py-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              <path d="M1 1h22v22H1z" fill="none"/>
            </svg>
            Google
          </button>

          {/* Mobile toggle */}
          <div className="md:hidden text-center mt-6">
            <p className="text-sm text-slate-500 font-medium">
              Don't have an account?{" "}
              <button type="button" onClick={() => { setIsSignUp(true); setServerError(null); }} className="text-[#2A8E9E] font-bold hover:text-[#227582] transition-colors">
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE (SIGN UP FORM) --- */}
      <div className={cn(
        "w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-12 transition-all duration-500 ease-in-out z-10",
        isSignUp ? "relative md:absolute md:top-0 md:right-0 md:h-full opacity-100 pointer-events-auto block" : "absolute top-0 right-0 opacity-0 pointer-events-none hidden md:flex md:h-full"
      )}>
        <div className="w-full max-w-sm space-y-6 relative z-10">
          <div className="flex flex-col mb-4">
            <div className="flex items-center gap-2.5 text-slate-900 font-bold text-xl tracking-tight mb-6 w-fit cursor-pointer" onClick={() => router.push("/")}>
              <div className="bg-[#2A8E9E] text-white p-1.5 rounded-lg shadow-sm">
                <Bot size={20} strokeWidth={2.5} />
              </div>
              <span>RAGChat</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create account</h2>
            <p className="text-slate-500 mt-2 text-sm font-medium">Sign up to start building your AI agent</p>
          </div>

          <form onSubmit={handleSignUpSubmit(onSignUp)} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  {...registerSignUp("name")}
                  type="text"
                  placeholder="Full Name"
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-slate-50 border rounded-xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-medium",
                    signUpErrors.name ? "border-red-500/50 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20" : "border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E]/20"
                  )}
                />
              </div>
              {signUpErrors.name && <p className="text-xs text-red-500 px-1 font-medium">{signUpErrors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  {...registerSignUp("email")}
                  type="email"
                  placeholder="Email Address"
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-slate-50 border rounded-xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-medium",
                    signUpErrors.email ? "border-red-500/50 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20" : "border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E]/20"
                  )}
                />
              </div>
              {signUpErrors.email && <p className="text-xs text-red-500 px-1 font-medium">{signUpErrors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  {...registerSignUp("password")}
                  type="password"
                  placeholder="Password"
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-slate-50 border rounded-xl outline-none transition-all text-slate-900 placeholder:text-slate-400 font-medium",
                    signUpErrors.password ? "border-red-500/50 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20" : "border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E]/20"
                  )}
                />
              </div>
              {signUpErrors.password && <p className="text-xs text-red-500 px-1 font-medium">{signUpErrors.password.message}</p>}
            </div>

            {serverError && isSignUp && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-lg text-center font-medium">
                 {serverError}
              </div>
            )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-xl font-semibold shadow-glow transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2 hover:-translate-y-0.5"
              >
                {isPending && isSignUp ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {isPending && isSignUp ? "Creating account..." : <>Sign Up <ArrowRight size={16} /></>}
              </button>
          </form>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink-0 mx-4 text-slate-400 text-xs font-medium uppercase tracking-wider">Or continue with</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={isPending}
            className="w-full py-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              <path d="M1 1h22v22H1z" fill="none"/>
            </svg>
            Google
          </button>

          {/* Mobile toggle */}
          <div className="md:hidden text-center mt-6">
            <p className="text-sm text-slate-500 font-medium">
              Already have an account?{" "}
              <button type="button" onClick={() => { setIsSignUp(false); setServerError(null); }} className="text-[#2A8E9E] font-bold hover:text-[#227582] transition-colors">
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* --- THE SLIDING OVERLAY (Desktop Only) --- */}
      <motion.div
        className="hidden md:flex absolute top-0 left-0 h-full w-1/2 bg-[#2A8E9E] z-20 text-white items-center justify-center p-12 text-center shadow-2xl overflow-hidden"
        initial={false}
        animate={{
          x: isSignUp ? "0%" : "100%",
          borderRadius: isSignUp ? "0 2rem 2rem 0" : "2rem 0 0 2rem",
        }}
        transition={{ ease: "easeInOut", duration: 0.6 }}
      >
        <div className="absolute inset-0 z-0">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/15 blur-[100px] rounded-full pointer-events-none"></div>
        </div>
        
        <AnimatePresence mode="wait">
          {!isSignUp ? (
            <motion.div
              key="sign-in-overlay"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 space-y-6 flex flex-col items-center"
            >
              <div className="w-48 h-48 -mb-4 drop-shadow-2xl">
                 <Lottie animationData={newAccountAnimation} loop={true} />
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-white">New to RAGChat?</h2>
              <p className="text-white/90 leading-relaxed max-w-sm mx-auto font-medium">
                Start building your AI agent today. Upload your knowledge base and embed anywhere.
              </p>
              <button
                onClick={() => { setIsSignUp(true); setServerError(null); }}
                className="mt-8 px-12 py-3.5 rounded-full bg-white hover:bg-slate-50 text-[#2A8E9E] transition-all font-bold tracking-wide shadow-xl shadow-[#0A0F1C]/10 hover:-translate-y-0.5"
              >
                Create Account
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="sign-up-overlay"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 space-y-6 flex flex-col items-center"
            >
              <div className="w-48 h-48 -mb-4 drop-shadow-2xl">
                 <Lottie animationData={welcomeAnimation} loop={true} />
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-white">Welcome Back!</h2>
              <p className="text-white/90 leading-relaxed max-w-sm mx-auto font-medium">
                To manage your AI agents and analytics, please log in with your credentials.
              </p>
              <button
                onClick={() => { setIsSignUp(false); setServerError(null); }}
                className="mt-8 px-12 py-3.5 rounded-full bg-white hover:bg-slate-50 text-[#2A8E9E] transition-all font-bold tracking-wide shadow-xl shadow-[#0A0F1C]/10 hover:-translate-y-0.5"
              >
                Sign In
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
