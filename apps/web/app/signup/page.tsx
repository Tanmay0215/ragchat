"use client";
import AuthSlider from '@/components/auth-slider';

export default function SignupPage() {
  return (
    <div className="landing-root min-h-screen flex items-center justify-center p-4">
       <AuthSlider defaultMode="signup" />
    </div>
  );
}
