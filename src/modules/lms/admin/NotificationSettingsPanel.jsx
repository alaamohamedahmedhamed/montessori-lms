import React, { useState } from 'react';
import {
  getNotificationLogs,
  getNotificationSettings,
  saveNotificationSettings,
  sendPlatformNotification,
} from '../services/notificationService';

export default function NotificationSettingsPanel() {
  const [settings, setSettings] = useState(() => getNotificationSettings());
  const [logs, setLogs] = useState(() => getNotificationLogs());
  const [testEmail] = useState(settings.adminAlertEmail || '3laadonkol@gmail.com');
  const [msg, setMsg] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    saveNotificationSettings(settings);
    setMsg('✓ تم حفظ إعدادات إشعارات البريد الإلكتروني والواتساب.');
  };

  const handleSendTest = async () => {
    const res = await sendPlatformNotification({
      event: 'test_notification',
      recipientEmail: testEmail.trim(),
      recipientPhone: '201027327095',
      subject: 'اختبار إشعارات منصة منتسوري',
      message: 'مرحباً! هذا إشعار تجريبي للتأكد من عمل ربط البريد الإلكتروني والواتساب في منصة منتسوري.',
    });
    setLogs(getNotificationLogs());
    setMsg(`✓ تم تنفيذ الإشعار التجريبي (${res.status}) وتسجيله في السجل.`);
  };

  return (
    <div style={{ display: 'grid', gap: '18px', marginTop: '18px' }}>
      {msg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '10px 14px', borderRadius: '12px', fontWeight: 800 }}>
          {msg}
        </div>
      )}

      <div className="admin-ov-split">
        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>🔔 إعدادات إشعارات البريد والواتساب (Edge Functions / Webhooks)</h3>
          </div>
          <form onSubmit={handleSave} style={{ display: 'grid', gap: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={settings.enableEmail} onChange={(e) => setSettings({ ...settings, enableEmail: e.target.checked })} />
              <span>تفعيل إشعارات البريد الإلكتروني (Resend / Edge Function)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={settings.enableWhatsApp} onChange={(e) => setSettings({ ...settings, enableWhatsApp: e.target.checked })} />
              <span>تفعيل إشعارات الواتساب (Webhook URL)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={settings.notifyOnTicketReply} onChange={(e) => setSettings({ ...settings, notifyOnTicketReply: e.target.checked })} />
              <span>إرسال إشعار تلقائي عند الرد على تذاكر الدعم</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={settings.notifyOnCourseReview} onChange={(e) => setSettings({ ...settings, notifyOnCourseReview: e.target.checked })} />
              <span>إرسال إشعار للمدرب عند اعتماد الكورس أو طلب تعديلات</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={settings.notifyOnPaymentConfirm} onChange={(e) => setSettings({ ...settings, notifyOnPaymentConfirm: e.target.checked })} />
              <span>إرسال إشعار للطالب عند تأكيد الدفع وفتح الكورس</span>
            </label>

            <input
              type="url"
              dir="ltr"
              value={settings.whatsappWebhookUrl}
              onChange={(e) => setSettings({ ...settings, whatsappWebhookUrl: e.target.value })}
              placeholder="WhatsApp Webhook URL (optional: Make / Zapier / UltraMsg)"
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
            />
            <input
              type="email"
              dir="ltr"
              value={settings.adminAlertEmail}
              onChange={(e) => setSettings({ ...settings, adminAlertEmail: e.target.value })}
              placeholder="Admin alert email"
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
            />

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="submit" style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                حفظ الإعدادات
              </button>
              <button type="button" onClick={handleSendTest} style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#F5A623', color: '#111827', fontWeight: 900, cursor: 'pointer' }}>
                ⚡ إرسال إشعار تجريبي
              </button>
            </div>
          </form>
        </div>

        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>📨 سجل الإشعارات المرسلة ({logs.length})</h3>
          </div>
          {logs.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: '0.88rem' }}>لم يتم إرسال أي إشعارات بعد — اضغط «إرسال إشعار تجريبي» للاختبار.</p>
          ) : (
            logs.slice(0, 8).map((l) => (
              <div key={l.id} className="admin-list-row" style={{ flexWrap: 'wrap' }}>
                <div>
                  <strong>{l.subject}</strong>
                  <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{l.recipientEmail} • {l.event}</div>
                </div>
                <span className="admin-pill-blue">{l.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}