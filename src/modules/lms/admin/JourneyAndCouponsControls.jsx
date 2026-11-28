import React, { useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import {
  DEFAULT_JOURNEY_CONTROLS,
  applyThemeSettings,
  getSiteSettings,
  saveSiteSettings,
} from '../../../siteConfig';

const CONTROL_ITEMS = [
  { key: 'showVideoPreview', label: 'عرض فيديو المعاينة المجانية في صفحة الكورس' },
  { key: 'showAddToCart', label: 'إظهار زر «أضف للسلة 🛒» بجانب زر الاشتراك' },
  { key: 'showSocialProof', label: 'إظهار التقييمات وعدد المتدربات (Social Proof)' },
  { key: 'enableCouponBox', label: 'تفعيل خانة كوبون الخصم في صفحة الدفع' },
  { key: 'enableCardPayment', label: 'تفعيل الدفع بالبطاقة البنكية (Visa / Mastercard)' },
  { key: 'enableVodafoneInstapay', label: 'تفعيل الدفع عبر فودافون كاش / InstaPay' },
  { key: 'enableFawry', label: 'تفعيل الدفع عبر فوري (Fawry)' },
  { key: 'enablePaymentReceiptUpload', label: 'تفعيل زر رفع صورة أو PDF لإيصال الدفع' },
  { key: 'showWhatsappReceiptNote', label: 'إظهار رابط تأكيد الواتساب بعد الدفع' },
  { key: 'showProgressAndCertificate', label: 'إظهار شريط التقدم وهدف الشهادة في المشغّل' },
  { key: 'enableMobileStickyBar', label: 'تفعيل الشريط الثابت أسفل الشاشة في الموبايل (390×844)' },
];

const DEFAULT_COUPONS = [
  {
    id: 'cp-mont25',
    code: 'MONT25',
    type: 'percent',
    value: 25,
    courseScope: 'جميع الكورسات',
    active: true,
  },
];

export default function JourneyAndCouponsControls() {
  const [settings, setSettings] = useState(() => getSiteSettings());
  const controls = {
    ...DEFAULT_JOURNEY_CONTROLS,
    ...(settings.journeyControls || {}),
  };
  const coupons =
    Array.isArray(settings.customCoupons) && settings.customCoupons.length > 0
      ? settings.customCoupons
      : DEFAULT_COUPONS;

  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState('percent');
  const [newValue, setNewValue] = useState('25');
  const [newScope, setNewScope] = useState('جميع الكورسات');
  const [statusMsg, setStatusMsg] = useState('');

  const persistSettings = (next) => {
    setSettings(next);
    saveSiteSettings(next);
    applyThemeSettings(next);
    setStatusMsg('✅ تم حفظ التعديلات وتفعيلها فوراً على المنصة.');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleToggleControl = (key) => {
    const nextControls = { ...controls, [key]: !controls[key] };
    persistSettings({ ...settings, journeyControls: nextControls });
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    const cleanCode = newCode.trim().toUpperCase();
    const numVal = Number(newValue);
    if (!cleanCode || Number.isNaN(numVal) || numVal <= 0) return;

    const entry = {
      id: `cp-${Date.now()}`,
      code: cleanCode,
      type: newType === 'fixed' ? 'fixed' : 'percent',
      value: numVal,
      courseScope: newScope.trim() || 'جميع الكورسات',
      active: true,
    };

    const nextCoupons = [entry, ...coupons.filter((c) => c.code.toUpperCase() !== cleanCode)];
    persistSettings({ ...settings, customCoupons: nextCoupons });

    try {
      await supabase.from('coupons').upsert(
        {
          code: entry.code,
          discount_type: entry.type,
          discount_value: entry.value,
          is_active: true,
        },
        { onConflict: 'code' }
      );
    } catch {
      // fallback already saved in siteSettings
    }

    setNewCode('');
    setNewValue('20');
  };

  const handleToggleCoupon = (id) => {
    const nextCoupons = coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c));
    persistSettings({ ...settings, customCoupons: nextCoupons });
  };

  const handleDeleteCoupon = (id) => {
    const nextCoupons = coupons.filter((c) => c.id !== id);
    persistSettings({ ...settings, customCoupons: nextCoupons });
  };

  return (
    <div
      style={{
        background: '#FFFFFF',
        color: '#111827',
        borderRadius: '18px',
        padding: '1.5rem',
        border: '1px solid #E5E7EB',
        marginTop: '1.5rem',
        boxShadow: '0 10px 24px rgba(0,0,0,0.08)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, color: '#0D4C8F' }}>🎛️ التحكم في رحلة المتعلم والخصومات والكوبونات</h3>
        {statusMsg && (
          <span style={{ color: '#16A34A', fontWeight: 800, fontSize: '0.88rem' }}>{statusMsg}</span>
        )}
      </div>

      {/* 1. مربعات تفعيل/إيقاف عناصر الرحلة */}
      <h4 style={{ margin: '0 0 0.75rem', color: '#1F2937' }}>1. تفعيل وإيقاف عناصر الصفحات (Checkboxes)</h4>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: '0.65rem',
          marginBottom: '1.6rem',
        }}
      >
        {CONTROL_ITEMS.map((item) => (
          <label
            key={item.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.65rem 0.85rem',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              background: controls[item.key] ? '#EFF6FF' : '#F8FAFC',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.88rem',
              color: '#111827',
            }}
          >
            <input
              type="checkbox"
              checked={Boolean(controls[item.key])}
              onChange={() => handleToggleControl(item.key)}
              style={{ width: '18px', height: '18px', accentColor: '#0D4C8F' }}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {/* 2. إدارة الكوبونات ونسبة/مبلغ الخصم */}
      <h4 style={{ margin: '0 0 0.75rem', color: '#1F2937' }}>2. إدارة كوبونات الخصم (نسبة % أو مبلغ ثابت ج.م)</h4>
      <form
        onSubmit={handleAddCoupon}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '0.65rem',
          marginBottom: '1rem',
        }}
      >
        <input
          type="text"
          required
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          placeholder="كود الكوبون (مثال: MONT25)"
          style={{ padding: '0.6rem 0.8rem', borderRadius: '10px', border: '1px solid #CBD5E1' }}
        />
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value)}
          style={{ padding: '0.6rem 0.8rem', borderRadius: '10px', border: '1px solid #CBD5E1' }}
        >
          <option value="percent">نسبة خصم (%)</option>
          <option value="fixed">مبلغ ثابت (ج.م)</option>
        </select>
        <input
          type="number"
          min="1"
          required
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          placeholder="قيمة الخصم"
          style={{ padding: '0.6rem 0.8rem', borderRadius: '10px', border: '1px solid #CBD5E1' }}
        />
        <input
          type="text"
          value={newScope}
          onChange={(e) => setNewScope(e.target.value)}
          placeholder="النطاق (مثال: جميع الكورسات)"
          style={{ padding: '0.6rem 0.8rem', borderRadius: '10px', border: '1px solid #CBD5E1' }}
        />
        <button type="submit" className="btn btn-primary btn-sm">
          + إضافة / تحديث كوبون
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {coupons.map((c) => (
          <div
            key={c.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.7rem 1rem',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              background: '#F9FAFB',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <strong style={{ color: '#0D4C8F', fontSize: '0.96rem' }} dir="ltr">{c.code}</strong>
              <span
                style={{
                  background: '#DCFCE7',
                  color: '#166534',
                  padding: '0.18rem 0.65rem',
                  borderRadius: '999px',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                }}
              >
                {c.type === 'fixed' ? `خصم ${c.value} ج.م` : `خصم ${c.value}%`}
              </span>
              <small style={{ color: '#6B7280' }}>{c.courseScope || 'جميع الكورسات'}</small>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={Boolean(c.active)}
                  onChange={() => handleToggleCoupon(c.id)}
                />
                <span>{c.active ? 'مفعّل' : 'موقوف'}</span>
              </label>
              <button
                type="button"
                onClick={() => handleDeleteCoupon(c.id)}
                style={{ background: 'transparent', border: 'none', color: '#DC2626', fontWeight: 800, cursor: 'pointer' }}
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}