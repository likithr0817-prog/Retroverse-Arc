import type { Metadata } from 'next';
import './globals.css';
import LayoutWrapper from '@/components/LayoutWrapper';

export const metadata: Metadata = {
  title: 'RetroVerse - Futuristic Retro Gaming Platform',
  description: 'Play classic arcade games, load emulators, earn achievements, and sync profiles in the ultimate cyberpunk gaming hub.',
  keywords: 'retro gaming, nes emulator, snes emulator, gba emulator, arcade, nextjs, react, cyberpunk web app'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <body className="min-h-full flex flex-col">
        <LayoutWrapper>{children}</LayoutWrapper>
      </body>
    </html>
  );
}
