import React, { useEffect, useState } from 'react';
import { getSiteSettings } from '../siteConfig';

export default function FloatingWhatsApp() {
  const [settings, setSettings] = useState(() => getSiteSettings());

  useEffect(() => {
    const sync = () => setSettings(getSiteSettings());
    window.addEventListener('montessori-settings-updated', sync);
    window.addEventListener('montessori:identity-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('montessori-settings-updated', sync);
      window.removeEventListener('montessori:identity-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isEn = (typeof document !== 'undefined' && document.documentElement.lang === 'en') || settings?.language === 'en';
  const waNum = String(settings?.whatsappNumber || '201027327095').replace(/\D/g, '') || '201027327095';

  return (
    <a
      href={`https://wa.me/${waNum}`}
      target="_blank"
      rel="noopener noreferrer"
      className="floating-whatsapp-btn"
      aria-label={isEn ? 'WhatsApp Support' : 'تواصل واتساب'}
    >
      <span>💬</span>
      <span>{isEn ? 'WhatsApp' : 'تواصل واتساب'}</span>
    </a>
  );
}
