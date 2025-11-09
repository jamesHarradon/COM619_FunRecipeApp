import type { Metadata } from 'next';
import { Lobster, Geist_Mono, Dancing_Script } from 'next/font/google';
import './globals.css';
import Providers from './components/Providers';
import { ThemeProvider } from './theme';

const lobster = Lobster({
  variable: '--font-lobster',
  subsets: ['latin'],
  weight: '400',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const dancingScript = Dancing_Script({
  variable: '--font-dancing-script',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'FunRecipe',
  description: 'Your fun recipe app',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${lobster.variable} ${geistMono.variable} ${dancingScript.variable} antialiased`}
      >
        <Providers>
          <ThemeProvider>{children}</ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
