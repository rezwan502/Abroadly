'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { GOOGLE_CLIENT_ID } from '@/lib/api-client';

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    element: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      shape?: 'rectangular' | 'pill';
      text?: 'signin_with' | 'continue_with';
      width?: number;
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

interface GoogleSignInScreenProps {
  isApiMode: boolean;
  justSignedOut?: boolean;
  onCredential: (idToken: string) => Promise<void>;
  onContinuePreview?: () => void;
  error: string;
  loading: boolean;
}

export function GoogleSignInScreen({
  isApiMode,
  justSignedOut = false,
  onCredential,
  onContinuePreview,
  error,
  loading,
}: GoogleSignInScreenProps) {
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  const [scriptError, setScriptError] = useState('');

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!isApiMode || !GOOGLE_CLIENT_ID) return;

    const initGoogleButton = () => {
      const gsi = window.google?.accounts?.id;
      const target = buttonRef.current;
      if (!gsi || !target) return;

      target.replaceChildren();
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response.credential) {
            void onCredentialRef.current(response.credential);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      gsi.renderButton(target, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: 'continue_with',
        width: 280,
      });
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', initGoogleButton);
      return () => existing.removeEventListener('load', initGoogleButton);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogleButton;
    script.onerror = () =>
      setScriptError('Could not load Google Sign-In. Please check your connection.');
    document.head.appendChild(script);
  }, [isApiMode]);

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
              Sign in with the owner Gmail account to access your private study abroad planner and
              document vault.
            </p>
          </div>
        </div>

        {justSignedOut && !error && (
          <div className="rounded-lg border border-light-success/35 bg-light-success-container/60 dark:bg-dark-success-container/40 text-light-on-success-container dark:text-dark-on-success-container px-3.5 py-2.5 flex items-center gap-2 text-[12.5px]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>You have signed out safely.</span>
          </div>
        )}

        <div className="flex flex-col items-center gap-3 min-h-[48px] justify-center">
          {!isApiMode ? (
            <div className="w-full flex flex-col gap-3">
              <div className="w-full rounded-lg border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/70 dark:bg-dark-surface-container px-3.5 py-3 text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-start gap-2.5">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span>
                  Local browser preview is active. Live Gmail login activates automatically when{' '}
                  <span className="font-mono text-[11.5px]">NEXT_PUBLIC_API_BASE_URL</span> and{' '}
                  <span className="font-mono text-[11.5px]">NEXT_PUBLIC_GOOGLE_CLIENT_ID</span> are
                  set.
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
          ) : !GOOGLE_CLIENT_ID ? (
            <div className="w-full rounded-lg border border-light-warning/35 bg-light-warning-container/60 text-light-on-warning-container px-3.5 py-2.5 text-[12.5px]">
              Set <span className="font-mono">NEXT_PUBLIC_GOOGLE_CLIENT_ID</span> in your
              environment variables to enable Google Sign-In.
            </div>
          ) : loading ? (
            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Verifying your Gmail account...
            </p>
          ) : (
            <div ref={buttonRef} className="flex justify-center" />
          )}
        </div>

        {(error || scriptError) && (
          <div className="rounded-lg border border-light-error/35 bg-light-error-container/70 text-light-on-error-container px-3.5 py-2.5 flex items-start gap-2 text-[12.5px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error || scriptError}</span>
          </div>
        )}

        <footer className="pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-center gap-2 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <ShieldCheck
            className="w-4 h-4 text-light-success dark:text-dark-success shrink-0"
            aria-hidden="true"
          />
          <span>Protected with single-owner Gmail verification.</span>
        </footer>
      </section>
    </main>
  );
}
