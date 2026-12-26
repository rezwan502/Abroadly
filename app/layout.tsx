import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import { MotionConfig } from 'motion/react';
import { ScholarProvider } from '@/components/ScholarProvider';
import { AppShell } from '@/components/AppShell';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Abroadly — Study Abroad & Graduate Admissions Planner',
  description:
    'Study abroad planner for tracking target universities, professors, application pipelines, uploaded documents, recommendation letters, and deadlines.',
  openGraph: {
    title: 'Abroadly — Study Abroad & Graduate Admissions Planner',
    description:
      'Study abroad planner for tracking target universities, professors, application pipelines, uploaded documents, recommendation letters, and deadlines.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Abroadly — Study Abroad & Graduate Admissions Planner',
    description:
      'Study abroad planner for tracking target universities, professors, application pipelines, uploaded documents, recommendation letters, and deadlines.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-secondary-container selection:text-light-on-secondary-container"
        suppressHydrationWarning
      >
        <MotionConfig reducedMotion="user">
          <ScholarProvider>
            <AppShell>{children}</AppShell>
          </ScholarProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
