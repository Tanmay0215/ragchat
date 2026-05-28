"use client";
import { useState, useEffect } from "react";

export interface AdminUser {
  email: string;
}

export function useAdmin(): { user: AdminUser | null; loading: boolean } {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.ok ? r.json() : null)
      .then(data => setUser(data?.email ? { email: data.email } : null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  return { user, loading };
}

export async function login(email: string, password: string): Promise<string | null> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (res.ok) return null;
  const data = await res.json();
  return data.error || "Login failed";
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}
