import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth-provider';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'CodeMentor AI - Personalized AI Coding Tutor',
  description:
    'Learn programming with a personal AI tutor that adapts to you. Interactive simulations, real coding practice, and adaptive lessons.',
  openGraph: {
    title: 'CodeMentor AI - Personalized AI Coding Tutor',
    description:
      'Learn programming with a personal AI tutor that adapts to you. Interactive simulations, real coding practice, and adaptive lessons.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrains.variable} font-sans`}>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
