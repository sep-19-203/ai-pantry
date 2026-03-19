'use client';

import { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PwaInstallCard() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  if (isStandalone || !deferredPrompt) return null;

  return (
    <section className='card-surface overflow-hidden p-4'>
      <div className='flex items-start gap-3'>
        <div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700'>
          <Smartphone size={20} />
        </div>
        <div className='flex-1'>
          <h2 className='text-base font-semibold text-slate-900'>Cài lên màn hình chính</h2>
          <p className='mt-1 text-sm leading-6 text-slate-500'>
            Sau lần mở đầu tiên, app có thể hoạt động offline mượt hơn nhờ PWA và service worker.
          </p>
        </div>
      </div>
      <button
        className='primary-button mt-4'
        onClick={async () => {
          await deferredPrompt.prompt();
          await deferredPrompt.userChoice;
          setDeferredPrompt(null);
        }}
      >
        <Download size={16} /> Cài ứng dụng
      </button>
    </section>
  );
}
