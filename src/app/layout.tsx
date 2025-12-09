import type { Metadata } from 'next';
import { PT_Sans } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import BottomNav from '@/components/bottom-nav';
import { FirebaseClientProvider } from '@/firebase/client-provider';

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pt-sans',
});

export const metadata: Metadata = {
  title: 'RasoiBook: Your Pocket Recipe Guide',
  description: 'A mobile-first Recipe PWA for the Indian market.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={ptSans.variable} suppressHydrationWarning>
      <body className="bg-background" suppressHydrationWarning>
        <FirebaseClientProvider>
          <div className="relative mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-background shadow-2xl">
            <main className="flex-1 overflow-y-auto pb-20">{children}</main>
            <BottomNav />
            <Toaster />
          </div>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
