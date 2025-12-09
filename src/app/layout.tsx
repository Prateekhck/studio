import type { Metadata } from 'next';
import { PT_Sans } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import Sidebar from '@/components/sidebar';
import BottomNav from '@/components/bottom-nav';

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
      <body className="bg-muted/40" suppressHydrationWarning>
        <FirebaseClientProvider>
          <div className="flex min-h-screen w-full">
            <Sidebar />
            <main className="flex flex-1 flex-col sm:gap-4 sm:py-4 sm:pl-14">
              <div className="relative mx-auto flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-background shadow-2xl sm:h-auto sm:rounded-xl">
                <div className="flex-1 overflow-y-auto pb-20 sm:pb-0">{children}</div>
                <Toaster />
                <BottomNav />
              </div>
            </main>
          </div>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
