// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://arjunkumargond.dev'),
  title: {
    default: 'Arjun Gond — Software Engineer & AI Developer',
    template: '%s | Arjun Gond',
  },
  description:
    'Portfolio of Arjun Gond, B.Tech Computer Science Engineering student at Government Engineering College, Bhojpur. Focused on Software Engineering, Generative AI, AI Agents, and Cloud Technologies.',
  keywords: [
    'Arjun Gond',
    'Software Engineer',
    'Full Stack Developer',
    'Generative AI',
    'AI Agents',
    'Cloud Engineering',
    'Next.js',
    'TypeScript',
    'React Three Fiber',
    'GEC Bhojpur',
    'Portfolio',
  ],
  authors: [{ name: 'Arjun Gond', url: 'https://github.com/Arju1234n' }],
  creator: 'Arjun Gond',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://arjunkumargond.dev',
    title: 'Arjun Gond — Building the Future with Code & AI',
    description:
      'Computer Science Engineering student passionate about Software Engineering, Generative AI, AI Agents, and Cloud Technologies.',
    siteName: 'Arjun Gond — Portfolio',
    images: [{ url: '/arjun.jpg', width: 800, height: 800, alt: 'Arjun Gond' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arjun Gond — Building the Future with Code & AI',
    description: 'Software Engineering, Generative AI & Cloud Technologies.',
    images: ['/arjun.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f9f9f9' },
    { media: '(prefers-color-scheme: dark)',  color: '#080808' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var manual = localStorage.getItem('theme_manual') === 'true';
                  var saved = localStorage.getItem('theme');
                  var theme;
                  if (manual && (saved === 'light' || saved === 'dark')) {
                    theme = saved;
                  } else {
                    theme = 'dark';
                  }
                  if (theme === 'dark') document.documentElement.classList.add('dark');
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased bg-[var(--bg)] text-[var(--text-1)] scrollbar-thin">
        {children}
      </body>
    </html>
  );
}
