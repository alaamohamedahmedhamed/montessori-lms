import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

export default function PayoutsAndReceiptsPanel() {
  const [orders, setOrders] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [gatewayMode, setGatewayMode] = useState(() => localStorage.getItem('montessori_payment_mode') || 'manual_receipt');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      const [oRes, pRes] = await Promise.allSettled([
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(25),
        supabase.from('instructor_payouts').select('*').order('created_at', { ascending: false }).limit(25),
      ]);
      if (!active) return;
      if (oRes.status === 'fulfilled' && Array.isArray(oRes.value?.data)) setOrders(oRes.value.data);
      if (pRes.status === 'fulfilled' && Array.isArray(pRes.value?.data)) setPayouts(pRes.value.data);
    }
    load();
    return () => { active = false; };
  }, []);

  const handleConfirmOrder = async (order) => {
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'paid' } : o)));
    try {
      await supabase.from('orders').update({ status: 'paid' }).eq('id', order.id);
      if (order.user_id && order.course_id) {
        await supabase.from('enrollments').upsert(
          { user_id: order.user_id, course_id: order.course_id, status: 'active' },
          { onConflict: 'user_id,course_id' }
        );
      }
      await supabase.from('audit_logs').insert({
        action: 'confirm_manual_payment',
        resource: `order:${order.id}`,
        new_value: JSON.stringify({ status: 'paid', amount: order.total_amount }),
      });
    } catch {
      // ignore
    }
    setMsg(`✓ تم تأكيد الدفع للطلب #${String(order.id).slice(0, 8)} وفتح الكورس للطالب تلقائياً.`);
  };

  const handlePayoutStatus = async (payout, nextStatus) => {
    setPayouts((prev) => prev.map((p) => (p.id === payout.id ? { ...p, status: nextStatus } : p)));
    try {
      await supabase.from('instructor_payouts').update({ status: nextStatus }).eq('id', payout.id);
      await supabase.from('audit_logs').insert({
        action: 'update_instructor_payout',
        resource: `payout:${payout.id}`,
        new_value: JSON.stringify({ status: nextStatus, amount: payout.amount }),
      });
    } catch {
      // ignore
    }
    setMsg(`✓ تم تحديث حالة طلب السحب (${payout.amount} ج.م) إلى: ${nextStatus}`);
  };

  const handleSaveGateway = (mode) => {
    setGatewayMode(mode);
    localStorage.setItem('montessori_payment_mode', mode);
    setMsg(
      mode === 'manual_receipt'
        ? '✓ تم تفعيل وضع مراجعة الإيصالات اليدوي (فودافون كاش / إنستاباي / فوري).'
        : '✓ تم تجهيز وضع الربط المستقبلي مع بوابة الدفع الإلكتروني (Paymob / Fawry API).'
    );
  };

  return (
    <div style={{ display: 'grid', gap: '18px', marginTop: '18px' }}>
      {msg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '10px 14px', borderRadius: '12px', fontWeight: 800, fontSize: '0.88rem' }}>
          {msg}
        </div>
      )}

      <div className="admin-white-panel">
        <div className="admin-white-head">
          <h3>💳 إعدادات بوابات الدفع (يدوي حالياً + جاهز للربط المستقبلي)</h3>
          <span className="admin-pill-gold">{gatewayMode === 'manual_receipt' ? 'يدوي (مفعل)' : 'بوابة إلكترونية'}</span>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => handleSaveGateway('manual_receipt')}
            style={{
              padding: '9px 16px',
              borderRadius: '10px',
              border: 'none',
              background: gatewayMode === 'manual_receipt' ? '#0D4C8F' : '#F1F5F9',
              color: gatewayMode === 'manual_receipt' ? '#FFFFFF' : '#0F172A',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ✅ التحقق اليدوي من الإيصالات (فودافون كاش / إنستاباي / فوري)
          </button>
          <button
            type="button"
            onClick={() => handleSaveGateway('gateway_api_ready')}
            style={{
              padding: '9px 16px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              background: gatewayMode === 'gateway_api_ready' ? '#F5A623' : '#F8FAFC',
              color: '#0F172A',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🔌 تجهيز ربط بوابات الدفع المستقبلية (Paymob / Stripe / Fawry API)
          </button>
        </div>
      </div>

      <div className="admin-ov-split">
        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>🧾 مراجعة إيصالات الدفع وتفعيل الكورسات ({orders.length})</h3>
          </div>
          {orders.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: '0.88rem' }}>لا توجد طلبات معلقة حالياً.</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="admin-list-row" style={{ flexWrap: 'wrap' }}>
                <div>
                  <strong>{Number(o.total_amount || 0)} ج.م</strong> — {o.payment_method || 'تحويل يدوي'}
                  <div style={{ fontSize: '0.76rem', color: '#64748B' }}>الحالة: {o.status || 'pending'}</div>
                </div>
                {o.status !== 'paid' ? (
                  <button
                    type="button"
                    onClick={() => handleConfirmOrder(o)}
                    style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: '#059669', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.78rem' }}
                  >
                    تأكيد الدفع وفتح الكورس ✓
                  </button>
                ) : (
                  <span className="admin-pill-blue">مؤكد ✓</span>
                )}
              </div>
            ))
          )}
        </div>

        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>🏦 طلبات سحب أرباح المدربين ({payouts.length})</h3>
          </div>
          {payouts.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: '0.88rem' }}>لا توجد طلبات سحب أرباح حالياً.</p>
          ) : (
            payouts.map((p) => (
              <div key={p.id} className="admin-list-row" style={{ flexWrap: 'wrap' }}>
                <div>
                  <strong>{p.amount} ج.م</strong> ({p.payout_method})
                  <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{p.payout_details || '—'}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span className="admin-pill-gold">{p.status}</span>
                  {p.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handlePayoutStatus(p, 'paid')}
                      style={{ padding: '5px 10px', borderRadius: '8px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.76rem' }}
                    >
                      تم التحويل ✓
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}