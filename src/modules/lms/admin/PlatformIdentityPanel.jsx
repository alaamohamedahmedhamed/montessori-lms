import React, { useState } from 'react';
import { getPlatformIdentity, savePlatformIdentity, uploadPlatformLogo } from '../services/identitySyncService';

export default function PlatformIdentityPanel({ siteSettings, onUpdated }) {
  const initial = getPlatformIdentity(siteSettings);
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [tagline, setTagline] = useState(initial.tagline);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [displayMode, setDisplayMode] = useState(initial.displayMode || 'both');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = async (e) => {
    setError('');
    setSuccess('');
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadPlatformLogo(file);
      setLogoUrl(res.url);
      setSuccess('تم رفع الشعار بنجاح. اضغط «حفظ الهوية وتطبيقها» لتحديث المنصة كلها.');
    } catch (err) {
      setError(err?.message || 'تعذر رفع اللوجو.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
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
      const saved = await savePlatformIdentity({ name, email, tagline, logoUrl, displayMode });
      if (onUpdated) onUpdated(saved);
      setSuccess('✅ تم حفظ الهوية والشعار والبريد الرسمي وتحديثهم تلقائياً في المنصة والفواتير PDF.');
    } catch (err) {
      setError(err?.message || 'تعذر حفظ الهوية.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ marginTop: 18, padding: 24, borderRadius: 20, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A', display: 'grid', gap: 16 }}>
      <div style={{ paddingBottom: 12, borderBottom: '1.5px dashed #CBD5E1' }}>
        <h3 style={{ margin: '0 0 4px', fontWeight: 900 }}>🎨 الهوية الموحدة، الشعار، وخيارات الظهور (متزامنة مع الفواتير)</h3>
        <p style={{ margin: 0, fontSize: '0.84rem', color: '#475569' }}>
          الاسم والبريد والشعار ينعكسون تلقائياً في الهيدر، الفوتر، صفحة الدخول، والفواتير PDF.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>اسم المنصة الرسمي:</label>
          <input value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>البريد الرسمي (يظهر في الفوتر والفواتير):</label>
          <input dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>الشعار التعريفي (Tagline):</label>
        <input value={tagline} onChange={(e) => setTagline(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
      </div>

      <div style={{ padding: 14, borderRadius: 14, background: '#F8FAFC', border: '1.5px dashed #93C5FD', display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 12, border: '1.5px solid #CBD5E1', padding: 4, background: '#fff' }} />
          ) : (
            <div style={{ width: 64, height: 64, borderRadius: 12, background: '#FEF3C7', color: '#92400E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.4rem' }}>م</div>
          )}
          <div style={{ flex: 1, minWidth: 220, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={{ padding: '8px 14px', borderRadius: 10, border: '1.5px solid #0D4C8F', background: '#EFF6FF', color: '#0D4C8F', fontWeight: 800, fontSize: '0.83rem', cursor: uploading ? 'wait' : 'pointer' }}>
              {uploading ? '⏳ جاري الرفع...' : '📤 رفع شعار من الجهاز'}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" disabled={uploading} onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
            <input dir="ltr" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="أو الصق رابط صورة الشعار https://..." style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit', fontSize: '0.84rem' }} />
            {logoUrl && (
              <button type="button" onClick={() => setLogoUrl('')} style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', fontWeight: 800, cursor: 'pointer' }}>
                حذف
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', paddingTop: 10, borderTop: '1px dashed #CBD5E1' }}>
          <strong style={{ fontSize: '0.84rem', color: '#0D4C8F' }}>👁️ طريقة عرض الشعار في شريط المنصة:</strong>
          {[
            { id: 'both', label: 'الاسم والصورة معاً' },
            { id: 'logo_only', label: 'صورة الشعار فقط' },
            { id: 'name_only', label: 'اسم المنصة فقط' },
          ].map((opt) => (
            <label key={opt.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: displayMode === opt.id ? '#EFF6FF' : '#fff', border: displayMode === opt.id ? '1.5px solid #2563EB' : '1px solid #CBD5E1', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}>
              <input type="radio" name="platformBrandDisplayMode" checked={displayMode === opt.id} onChange={() => setDisplayMode(opt.id)} />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {error && <div style={{ padding: 10, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 700 }}>{error}</div>}
      {success && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 700 }}>{success}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" disabled={saving || uploading} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
          {saving ? 'جاري الحفظ...' : '💾 حفظ الهوية وتطبيقها'}
        </button>
      </div>
    </form>
  );
}
