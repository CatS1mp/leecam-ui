"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { getAccessToken } from "@/lib/api";
import { useMeQuery } from "@/store/features/auth/authApi";

export function AdminSessionGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = typeof window === "undefined" ? null : getAccessToken();
  const { isError, isLoading } = useMeQuery(undefined, { skip: !token });

  useEffect(() => {
    if (!token) {
      router.replace("/login");
      return;
    }
    if (isError) {
      router.replace("/login");
    }
  }, [token, isError, router]);

  if (!token || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[var(--muted)]">
        Đang tải…
      </div>
    );
  }

  if (isError) return null;

  return <>{children}</>;
}
