import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'IPO Lens — Indian IPO Analyzer',
  description: 'Research Indian IPOs for listing gains and fundamental quality.',
  applicationName: 'IPO Lens',
  manifest: '/manifest.json',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
