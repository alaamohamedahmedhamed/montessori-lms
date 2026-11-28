import React, { useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { logPlatformAudit } from '../services/granularAccessService';
import { getPlatformIdentity } from '../services/identitySyncService';

const TEMPLATES_KEY = 'montessori_notif_templates_v1';
const LOGS_KEY = 'montessori_sent_notifs_v1';

const COUNTRY_CODES = [
  { code: '20', label: '🇪🇬 +20 مصر' },
  { code: '966', label: '🇸🇦 +966 السعودية' },
  { code: '971', label: '🇦🇪 +971 الإمارات' },
  { code: '965', label: '🇰🇼 +965 الكويت' },
  { code: '974', label: '🇶🇦 +974 قطر' },
  { code: '962', label: '🇯🇴 +962 الأردن' },
  { code: '973', label: '🇧🇭 +973 البحرين' },
  { code: '968', label: '🇴🇲 +968 عُمان' },
  { code: '212', label: '🇲🇦 +212 المغرب' },
  { code: '1', label: '🇺🇸 +1 أمريكا' },
];

const DEFAULT_TEMPLATES = [
  { id: 't_pay', name: 'تأكيد الدفع وفتح الكورس', body: 'مرحباً! تم تأكيد الدفع وفتح الكورس لك بنجاح على منصة منتسوري. يمكنك البدء الآن من لوحة الطالب.' },
  { id: 't_wel', name: 'ترحيب بمتدرب جديد', body: 'أهلاً بك معنا! يسعدنا انضمامك إلى المنصة ونتمنى لك رحلة تعليمية مثمرة.' },
  { id: 't_cert', name: 'إصدار شهادة إتمام', body: 'مبارك إتمامك الكورس بنجاح! شهادتك المعتمدة أصبحت جاهزة الآن للتحميل من لوحة الطالب.' },
];

function loadJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(v) && v.length ? v : fallback;
  } catch {
    return fallback;
  }
}

export default function SupportInstantNotifierPanel() {
  const identity = getPlatformIdentity();
  const [countryCode, setCountryCode] = useState('20');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [templates, setTemplates] = useState(() => loadJson(TEMPLATES_KEY, DEFAULT_TEMPLATES));
  const [selectedTplId, setSelectedTplId] = useState(() => loadJson(TEMPLATES_KEY, DEFAULT_TEMPLATES)[0]?.id || 't_pay');
  const [message, setMessage] = useState(() => loadJson(TEMPLATES_KEY, DEFAULT_TEMPLATES)[0]?.body || '');
  const [newTplName, setNewTplName] = useState('');
  const [logs, setLogs] = useState(() => loadJson(LOGS_KEY, []));
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [err, setErr] = useState('');

  const persistLogs = (nextLogs) => {
    setLogs(nextLogs);
    localStorage.setItem(LOGS_KEY, JSON.stringify(nextLogs.slice(0, 50)));
  };

  const handleSelectTpl = (id) => {
    setSelectedTplId(id);
    const found = templates.find((t) => t.id === id);
    if (found) setMessage(found.body);
  };

  const handleSaveTemplate = () => {
    setErr('');
    if (!newTplName.trim() || !message.trim()) {
      setErr('اكتب اسم القالب ونص الرسالة أولاً عشان يتحفظ.');
      return;
    }
    const next = [...templates, { id: `tpl_${Date.now()}`, name: newTplName.trim(), body: message.trim() }];
    setTemplates(next);
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(next));
    setSelectedTplId(next[next.length - 1].id);
    setNewTplName('');
    setFeedback('✅ تم حفظ القالب الثابت بنجاح وتقدر تختاره في أي وقت.');
  };

  const handleDeleteTemplate = () => {
    if (templates.length <= 1) return;
    const next = templates.filter((t) => t.id !== selectedTplId);
    setTemplates(next);
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(next));
    setSelectedTplId(next[0].id);
    setMessage(next[0].body);
    setFeedback('🗑️ تم حذف القالب المختار.');
  };

  const handleSendWhatsApp = async () => {
    setErr('');
    setFeedback('');
    const cc = String(countryCode).replace(/\D/g, '');
    let local = String(phone).replace(/\D/g, '');
    if (local.startsWith(cc)) local = local.slice(cc.length);
    local = local.replace(/^0+/, '');
    const full = cc + local;
    if (full.length < 9) {
      setErr('يرجى إدخال رقم واتساب صحيح (مثال: 1027327095).');
      return;
    }
    if (!message.trim()) {
      setErr('يرجى كتابة نص الرسالة.');
      return;
    }

    const waUrl = `https://wa.me/${full}?text=${encodeURIComponent(message.trim())}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    const entry = { id: Date.now(), channel: 'واتساب', target: `+${full}`, body: message.trim(), time: new Date().toLocaleString('ar-EG'), status: 'تم فتح الإرسال' };
    persistLogs([entry, ...logs]);
    await logPlatformAudit({ section: 'support', action: 'send_whatsapp_notification', resourceType: 'notification', resourceId: `+${full}`, afterData: { channel: 'whatsapp', target: `+${full}` } });
    setFeedback(`✅ تم فتح إرسال رسالة واتساب للرقم +${full} وتوثيقها في السجل.`);
  };

  const handleSendEmail = async () => {
    setErr('');
    setFeedback('');
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErr('يرجى إدخال بريد إلكتروني صحيح للطالب.');
      return;
    }
    if (!message.trim()) {
      setErr('يرجى كتابة نص الرسالة.');
      return;
    }

    setSending(true);
    let deliveryStatus = 'تم عبر البريد';
    try {
      const { error: fnErr } = await supabase.functions.invoke('send-notification', {
        body: {
          to: cleanEmail,
          subject: `إشعار من ${identity.name}`,
          text: message.trim(),
          event: 'manual_support_notification',
        },
      });
      if (fnErr) {
        window.location.href = `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent(`إشعار من ${identity.name}`)}&body=${encodeURIComponent(message.trim())}`;
        deliveryStatus = 'تم فتح تطبيق البريد';
      } else {
        deliveryStatus = 'تم الإرسال عبر الخادم ✓';
      }
      const entry = { id: Date.now(), channel: 'بريد إلكتروني', target: cleanEmail, body: message.trim(), time: new Date().toLocaleString('ar-EG'), status: deliveryStatus };
      persistLogs([entry, ...logs]);
      await logPlatformAudit({ section: 'support', action: 'send_email_notification', resourceType: 'notification', resourceId: cleanEmail, afterData: { channel: 'email', target: cleanEmail, status: deliveryStatus } });
      setFeedback(`✅ ${deliveryStatus} إلى ${cleanEmail} وتم التوثيق في السجل.`);
    } catch {
      window.location.href = `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent(`إشعار من ${identity.name}`)}&body=${encodeURIComponent(message.trim())}`;
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
      <div style={{ padding: 22, borderRadius: 20, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A', display: 'grid', gap: 14 }}>
        <div style={{ paddingBottom: 10, borderBottom: '1.5px dashed #CBD5E1' }}>
          <h3 style={{ margin: '0 0 4px', fontWeight: 900 }}>🔔 إرسال إشعار واتساب أو بريد فوري للطالب</h3>
          <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569' }}>اختر علم وكود الدولة، أو اكتب بريد الطالب، واستخدم أو احفظ قوالب رسائل ثابتة.</p>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 800, fontSize: '0.84rem', marginBottom: 6 }}>📱 رقم واتساب الطالب (بكود الدولة):</label>
          <div style={{ display: 'flex', gap: 8, direction: 'ltr' }}>
            <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} style={{ width: 155, padding: '9px 8px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontWeight: 800, background: '#F8FAFC' }}>
              {COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
            <input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10xxxxxxxx" style={{ flex: 1, padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 800, fontSize: '0.84rem', marginBottom: 6 }}>✉️ البريد الإلكتروني للطالب:</label>
          <input dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com" style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: 10, borderRadius: 12, background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
          <strong style={{ fontSize: '0.8rem', color: '#1D4ED8' }}>📋 رسالة جاهزة:</strong>
          <select value={selectedTplId} onChange={(e) => handleSelectTpl(e.target.value)} style={{ flex: 1, minWidth: 160, padding: '7px 10px', borderRadius: 8, border: '1px solid #93C5FD', fontFamily: 'inherit', fontWeight: 700 }}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button type="button" onClick={handleDeleteTemplate} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>🗑️ حذف</button>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 800, fontSize: '0.84rem', marginBottom: 6 }}>✍️ نص الرسالة:</label>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: 10, borderRadius: 12, background: '#F8FAFC', border: '1px dashed #CBD5E1' }}>
          <input value={newTplName} onChange={(e) => setNewTplName(e.target.value)} placeholder="اسم القالب الجديد لحفظه..." style={{ flex: 1, minWidth: 160, padding: '7px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontFamily: 'inherit' }} />
          <button type="button" onClick={handleSaveTemplate} style={{ padding: '7px 14px', borderRadius: 8, border: '1.5px solid #CBD5E1', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>💾 حفظ كقالب ثابت</button>
        </div>

        {err && <div style={{ padding: 10, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 700, fontSize: '0.84rem' }}>{err}</div>}
        {feedback && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 700, fontSize: '0.84rem' }}>{feedback}</div>}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={handleSendWhatsApp} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: '#16A34A', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>💬 إرسال إشعار واتساب</button>
          <button type="button" disabled={sending} onClick={handleSendEmail} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
            {sending ? 'جاري الإرسال...' : '✉️ إرسال إشعار بالبريد'}
          </button>
        </div>
      </div>

      <div style={{ padding: 22, borderRadius: 20, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
        <div style={{ paddingBottom: 10, marginBottom: 12, borderBottom: '1.5px dashed #CBD5E1' }}>
          <h3 style={{ margin: '0 0 4px', fontWeight: 900 }}>📨 سجل الإشعارات المرسلة ({logs.length})</h3>
          <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569' }}>آخر إشعارات الواتساب والبريد الإلكتروني المرسلة من المنصة.</p>
        </div>
        {logs.length === 0 ? (
          <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 700 }}>لم يتم إرسال إشعارات يدوية بعد.</div>
        ) : (
          <div style={{ display: 'grid', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
            {logs.map((l) => (
              <div key={l.id} style={{ padding: 10, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '0.81rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                  <strong>✅ {l.channel} ← <span dir="ltr">{l.target}</span></strong>
                  <span style={{ color: '#64748B', fontSize: '0.74rem' }}>{l.time}</span>
                </div>
                <div style={{ marginTop: 4, color: '#334155' }}>{l.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
