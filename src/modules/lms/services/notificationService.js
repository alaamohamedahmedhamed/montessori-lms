import { supabase } from '../../../lib/supabaseClient';

const SETTINGS_KEY = 'montessori_notification_settings';
const LOGS_KEY = 'montessori_notification_logs';

export function getNotificationSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore
  }
  return {
    enableEmail: true,
    enableWhatsApp: true,
    notifyOnTicketReply: true,
    notifyOnCourseReview: true,
    notifyOnPaymentConfirm: true,
    whatsappWebhookUrl: '',
    adminAlertEmail: '3laadonkol@gmail.com',
  };
}

export function saveNotificationSettings(next) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
}

export function getNotificationLogs() {
  try {
    const saved = localStorage.getItem(LOGS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export async function sendPlatformNotification({
  event,
  recipientEmail,
  recipientPhone,
  subject,
  message,
}) {
  const settings = getNotificationSettings();
  const payload = {
    id: `ntf_${Date.now()}`,
    event,
    recipientEmail: recipientEmail || settings.adminAlertEmail || '',
    recipientPhone: recipientPhone || '201027327095',
    subject,
    message,
    channels: [],
    status: 'queued',
    createdAt: new Date().toISOString(),
  };

  if (settings.enableEmail) payload.channels.push('email');
  if (settings.enableWhatsApp) payload.channels.push('whatsapp');

  try {
    const { data, error } = await supabase.functions.invoke('send-notification', {
      body: {
        ...payload,
        whatsappWebhookUrl: settings.whatsappWebhookUrl || undefined,
      },
    });
    payload.status = error ? 'logged_local' : (data?.status || 'sent');
  } catch {
    payload.status = 'logged_local';
  }

  try {
    const logs = getNotificationLogs();
    localStorage.setItem(LOGS_KEY, JSON.stringify([payload, ...logs].slice(0, 30)));
  } catch {
    // ignore
  }

  return payload;
}