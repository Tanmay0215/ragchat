"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";

export default function RootPage() {
  const router = useRouter();
  const { user, loading } = useAdmin();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? "/dashboard" : "/login");
  }, [user, loading, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
