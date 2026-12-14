import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { QrGeneratorClient } from '@/components/qr-generator/QrGeneratorClient';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <QrGeneratorClient />
      </main>
      <Footer />
    </div>
  );
}
