import { usePlatform } from '../data/platformStore';

function formatWhatsAppDigits(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('01') && digits.length === 11) {
    return `2${digits}`;
  }
  return digits;
}

export default function FloatingWhatsApp() {
  const { siteSettings } = usePlatform();
  const waNumber = formatWhatsAppDigits(siteSettings?.whatsapp || '201027327095');

  if (!waNumber || waNumber.length < 10) {
    return null;
  }

  const isEn = siteSettings?.defaultLanguage === 'en';

  return (
    <a
      href={`https://wa.me/${waNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      className="floating-whatsapp-btn no-print"
      aria-label={isEn ? 'Contact via WhatsApp' : 'تواصل معنا عبر واتساب'}
      title={isEn ? 'Chat on WhatsApp' : 'تواصل معنا عبر واتساب'}
    >
      <span>💬</span>
      <span>{isEn ? 'WhatsApp' : 'تواصل واتساب'}</span>
    </a>
  );
}