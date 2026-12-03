import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://trustpixel.example'),
  title: { default: 'TRUSTPIXEL — Don’t Just See It. Verify It.', template: '%s · TRUSTPIXEL' },
  description: 'AI-powered multimodal digital forensics for images, video, and audio. Preserve evidence, examine independent signals, and communicate uncertainty.',
  applicationName: 'TRUSTPIXEL',
  keywords: ['digital forensics', 'media authenticity', 'C2PA', 'image forensics', 'video analysis', 'audio forensics'],
  openGraph: {
    title: 'TRUSTPIXEL — Don’t Just See It. Verify It.',
    description: 'Evidence-driven AI-powered multimodal digital forensics.',
    type: 'website',
  },
  other: { 'page-type': 'software', 'site-kind': 'software' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050816',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-type="software" className={`${inter.variable} ${display.variable} ${mono.variable}`}>
      <body>
        <a href="#main-content" className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-lg bg-cyan px-4 py-2 font-semibold text-midnight transition focus:translate-y-0">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
