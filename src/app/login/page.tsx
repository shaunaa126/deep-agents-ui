"use client";

import { signIn } from "next-auth/react";
import { useEffect } from "react";
import { AUTH_AA_PROVIDER_ID } from "@/config/auth";

export default function LoginPage() {
  useEffect(() => {
    signIn(AUTH_AA_PROVIDER_ID, { callbackUrl: "/" });
  }, []);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Redirecting to SSO...</p>
      </div>
    </div>
  );
}
