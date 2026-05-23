"use client";
import AuthSlider from '@/components/auth-slider';

export default function LoginPage() {
  return (
    <div className="landing-root min-h-screen flex items-center justify-center p-4">
      {/* Background Orbs are included inside the AuthSlider component or here, 
          let's let the AuthSlider handle its own inner background to match the slider aesthetic, 
          and keep the page background clean or match it. */}
       <AuthSlider defaultMode="signin" />
    </div>
  );
}
