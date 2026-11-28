import React, { useState } from 'react';
import { getPlatformIdentity, savePlatformIdentity, validateLogoFile } from '../services/identitySyncService';

export default function PlatformIdentityPanel({ siteSettings, onUpdated }) {
  const initial = getPlatformIdentity(siteSettings);
  const [name, setName] = useState(initial.name);
  const [tagline, setTagline] = useState(initial.tagline);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    setError('');
    setSuccess('');
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateLogoFile(file);
    if (!check.ok) {
      setError(check.error);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('يرجى إدخال اسم المنصة.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const saved = await savePlatformIdentity({ name, tagline, logoUrl });
      if (onUpdated) onUpdated(saved);
      setSuccess('تم حفظ الهوية واللوجو وتحديث عنوان المنصة وتوثيق التعديل في سجل النشاط.');
    } catch (err) {
      setError(err?.message || 'تعذر حفظ الهوية.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ marginTop: 18, padding: 20, borderRadius: 16, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A', display: 'grid', gap: 14 }}>
      <div>
        <h3 style={{ margin: 0, fontWeight: 900 }}>🎨 الهوية الموحدة ورفع اللوجو</h3>
        <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#475569' }}>
          أي تعديل هنا يتحدث تلقائياً في عنوان الصفحة ويبقى محفوظاً بعد إعادة التحميل، مع توثيقه في سجل النشاط.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>اسم المنصة الرسمي:</label>
          <input value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>الشعار التعريفي (Tagline):</label>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        {logoUrl ? (
          <img src={logoUrl} alt="Logo preview" style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 12, border: '1.5px solid #CBD5E1', padding: 4, background: '#F8FAFC' }} />
        ) : (
          <div style={{ width: 64, height: 64, borderRadius: 12, background: '#FEF3C7', color: '#92400E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.4rem' }}>م</div>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ padding: '8px 14px', borderRadius: 10, border: '1.5px solid #0D4C8F', color: '#0D4C8F', fontWeight: 800, cursor: 'pointer' }}>
            📤 رفع لوجو جديد (PNG/JPG/SVG ≤ 2MB)
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleFileChange} style={{ display: 'none' }} />
          </label>
          {logoUrl && (
            <button type="button" onClick={() => setLogoUrl('')} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', fontWeight: 800, cursor: 'pointer' }}>
              حذف اللوجو
            </button>
          )}
        </div>
      </div>

      {error && <div style={{ padding: 10, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 700 }}>{error}</div>}
      {success && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 700 }}>{success}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" disabled={saving} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
          {saving ? 'جاري الحفظ...' : '💾 حفظ الهوية وتطبيقها'}
        </button>
      </div>
    </form>
  );
}
