'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Lock,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

interface GoogleSignInScreenProps {
  isApiMode: boolean;
  justSignedOut?: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onContinuePreview?: () => void;
  error: string;
  loading: boolean;
}

export function GoogleSignInScreen({
  isApiMode,
  justSignedOut = false,
  onLogin,
  onContinuePreview,
  error,
  loading,
}: GoogleSignInScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    await onLogin(email.trim(), password);
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-5 py-12 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <section className="w-full max-w-[420px] rounded-2xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-7 flex flex-col gap-6 shadow-sm">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
            <GraduationCap className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">Abroadly</h1>
            <p className="text-[13.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Sign in to access your private study abroad planner and document vault.
            </p>
          </div>
        </div>

        {justSignedOut && !error && (
          <div className="rounded-lg border border-light-success/35 bg-light-success-container/60 dark:bg-dark-success-container/40 text-light-on-success-container dark:text-dark-on-success-container px-3.5 py-2.5 flex items-center gap-2 text-[12.5px]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>You have signed out safely.</span>
          </div>
        )}

        {isApiMode ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="owner-email"
                className="text-[12.5px] font-medium text-light-on-surface dark:text-dark-on-surface"
              >
                Email
              </label>
              <input
                id="owner-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
                className="h-10 w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 text-[13.5px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-60"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="owner-password"
                className="text-[12.5px] font-medium text-light-on-surface dark:text-dark-on-surface"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="owner-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  className="h-10 w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 pr-10 text-[13.5px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-light-error/35 bg-light-error-container/70 text-light-on-error-container px-3.5 py-2.5 flex items-start gap-2 text-[12.5px]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="w-full h-10 px-4 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13.5px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="w-full rounded-lg border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/70 dark:bg-dark-surface-container px-3.5 py-3 text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-start gap-2.5">
              <Lock
                className="w-4 h-4 shrink-0 mt-0.5 text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              />
              <span>
                Local preview mode is active. Email &amp; password sign-in activates automatically
                once <span className="font-mono text-[11.5px]">NEXT_PUBLIC_API_BASE_URL</span> is
                set to your Spring Boot backend.
              </span>
            </div>
            {onContinuePreview && (
              <button
                type="button"
                onClick={onContinuePreview}
                className="w-full h-10 px-4 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13.5px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <span>Enter workspace</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <footer className="pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-center gap-2 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <ShieldCheck
            className="w-4 h-4 text-light-success dark:text-dark-success shrink-0"
            aria-hidden="true"
          />
          <span>Private single-owner workspace.</span>
        </footer>
      </section>
    </main>
  );
}
