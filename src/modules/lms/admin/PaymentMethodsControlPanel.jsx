import React, { useState } from 'react';
import { getPaymentMethodsConfig, savePaymentMethodsConfig } from '../services/paymentMethodsService';

export default function PaymentMethodsControlPanel() {
  const [cfg, setCfg] = useState(getPaymentMethodsConfig);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const toggle = (key) => {
    setCfg((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
    setMsg('');
  };

  const updateDetails = (key, val) => {
    setCfg((prev) => ({
      ...prev,
      [key]: { ...prev[key], details: val },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      await savePaymentMethodsConfig(cfg);
      setMsg('✅ تم حفظ طرق الدفع المفعّلة وتحديثها فوراً في صفحة السلة (/cart) وسجل النشاط.');
    } catch (e) {
      setMsg(`تعذر الحفظ: ${e?.message || 'خطأ'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ margin: '18px 0', padding: 20, borderRadius: 18, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A', display: 'grid', gap: 14 }}>
      <div>
        <h3 style={{ margin: 0, fontWeight: 900 }}>💳 اختيار وتفعيل طرق الدفع الظاهرة في السلة (/cart)</h3>
        <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#475569' }}>
          علّم علامة صح أمام طرق الدفع اللي عايزها تظهر للطلاب في السلة، وعدّل رقم المحفظة أو بيانات التحويل.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {Object.entries(cfg).map(([key, item]) => (
          <div
            key={key}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(220px, 1fr) minmax(200px, 1.2fr)',
              gap: 12,
              alignItems: 'center',
              padding: '10px 14px',
              borderRadius: 12,
              border: '1.5px solid',
              borderColor: item.enabled ? '#93C5FD' : '#E2E8F0',
              background: item.enabled ? '#EFF6FF' : '#F8FAFC',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, cursor: 'pointer' }}>
              <input type="checkbox" checked={Boolean(item.enabled)} onChange={() => toggle(key)} />
              <span>{item.label}</span>
            </label>
            <input
              value={item.details || ''}
              disabled={!item.enabled}
              onChange={(e) => updateDetails(key, e.target.value)}
              placeholder="رقم المحفظة أو تعليمات التحويل..."
              style={{ width: '100%', padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF', fontFamily: 'inherit', fontSize: '0.84rem' }}
            />
          </div>
        ))}
      </div>

      {msg && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 800 }}>{msg}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" disabled={saving} onClick={handleSave} style={{ padding: '9px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
          {saving ? 'جاري الحفظ...' : '💾 حفظ طرق الدفع وتطبيقها على السلة'}
        </button>
      </div>
    </div>
  );
}
