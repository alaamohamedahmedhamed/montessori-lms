import React, { useState } from 'react';
import { getSiteSettings, saveSiteSettings } from '../../../siteConfig';

function formatWhatsAppPair(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return { whatsappDisplay: '', whatsappNumber: '' };
  if (digits.startsWith('01') && digits.length === 11) {
    return { whatsappDisplay: digits, whatsappNumber: '2' + digits };
  }
  if (digits.startsWith('201') && digits.length === 12) {
    return { whatsappDisplay: digits.slice(1), whatsappNumber: digits };
  }
  return { whatsappDisplay: digits, whatsappNumber: digits };
}

export default function WhatsAppContactBar() {
  const initial = getSiteSettings();
  const [phone, setPhone] = useState(initial.whatsappDisplay || initial.whatsappNumber || '01027327095');
  const [savedMsg, setSavedMsg] = useState('');

  function handleSave(e) {
    e.preventDefault();
    const pair = formatWhatsAppPair(phone);
    if (!pair.whatsappNumber) {
      setSavedMsg('يرجى إدخال رقم واتساب صحيح.');
      return;
    }
    const merged = {
      ...getSiteSettings(),
      whatsappDisplay: pair.whatsappDisplay,
      whatsappNumber: pair.whatsappNumber,
    };
    saveSiteSettings(merged);
    window.dispatchEvent(new CustomEvent('montessori-settings-updated', { detail: merged }));
    window.dispatchEvent(new CustomEvent('montessori:identity-updated'));
    setSavedMsg('✓ تم حفظ رقم الواتساب (' + pair.whatsappDisplay + ') وتحديث الزرار الأخضر والفوتر فوراً!');
  }

  return (
    <form
      onSubmit={handleSave}
      style={{
        background: '#FFFFFF',
        border: '1.5px solid rgba(34, 197, 94, 0.35)',
        borderRadius: 18,
        padding: 18,
        marginBottom: 16,
        boxShadow: '0 10px 24px -12px rgba(15, 23, 42, 0.12)',
      }}
    >
      <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 900, color: '#0F172A' }}>
        رقم الواتساب للتواصل (الزرار الأخضر العائم + الفوتر)
      </h3>
      <p style={{ margin: '0 0 12px', fontSize: 13, color: '#475569' }}>
        اكتب رقم الواتساب (مثال: 01062708615 أو 201062708615) وسيتحدث تلقائياً في الزرار الأخضر العائم وفي الفوتر أسفل الموقع.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <input
          type="text"
          dir="ltr"
          value={phone}
          onChange={(e) => { setPhone(e.target.value); setSavedMsg(''); }}
          placeholder="01062708615"
          style={{
            flex: '1 1 220px',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1.5px solid rgba(15, 23, 42, 0.16)',
            fontSize: 14,
            fontWeight: 700,
          }}
        />
        <button
          type="submit"
          style={{
            background: 'linear-gradient(135deg, #16A34A, #15803D)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 11,
            padding: '10px 18px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          حفظ رقم الواتساب
        </button>
      </div>
      {savedMsg && <div style={{ marginTop: 10, fontSize: 13, fontWeight: 800, color: '#15803D' }}>{savedMsg}</div>}
    </form>
  );
}
