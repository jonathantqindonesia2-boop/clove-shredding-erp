import './globals.css';
import type { Metadata } from 'next';
import InteractiveBackground from '../components/InteractiveBackground';

export const metadata: Metadata = {
  title: 'CloveERP - Sistem Monitoring & Perajangan Cengkeh Terpadu',
  description: 'Enterprise ERP Monitoring Produksi Rajang Cengkeh: Penerimaan Order, Parameter Mutu, Kapasitas Mesin & Estimasi Keterlambatan, Stock In/Out, dan Monitoring Pengiriman.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-transparent text-slate-900 antialiased selection:bg-emerald-500 selection:text-white relative">
        <InteractiveBackground />
        {children}
      </body>
    </html>
  );
}
