import React, { useEffect, useState } from 'react';
import { getEnabledPaymentMethods } from '../services/paymentMethodsService';

export default function EnabledPaymentMethodsBox() {
  const [methods, setMethods] = useState(getEnabledPaymentMethods);

  useEffect(() => {
    const sync = () => setMethods(getEnabledPaymentMethods());
    window.addEventListener('montessori-settings-updated', sync);
    return () => window.removeEventListener('montessori-settings-updated', sync);
  }, []);

  if (!methods.length) return null;

  return (
    <div style={{ margin: '14px 0', padding: 14, borderRadius: 14, border: '1.5px solid #BFDBFE', background: '#EFF6FF', color: '#0F172A' }}>
      <div style={{ fontWeight: 900, fontSize: '0.9rem', color: '#0D4C8F', marginBottom: 8 }}>
        💳 طرق الدفع المتاحة والمفعّلة حالياً:
      </div>
      <div style={{ display: 'grid', gap: 6 }}>
        {methods.map((m) => (
          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, padding: '7px 10px', borderRadius: 8, background: '#FFFFFF', border: '1px solid #DBEAFE', fontSize: '0.84rem' }}>
            <strong>✅ {m.label}</strong>
            <span style={{ color: '#0D4C8F', fontWeight: 800 }} dir="ltr">{m.details}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
