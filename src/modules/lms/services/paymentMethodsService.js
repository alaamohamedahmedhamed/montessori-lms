import { logPlatformAudit } from './granularAccessService';

export const PAYMENT_METHODS_KEY = 'montessori_payment_methods_v1';

export const DEFAULT_PAYMENT_METHODS = {
  vodafone_cash: {
    enabled: true,
    label: 'فودافون كاش (Vodafone Cash)',
    details: '01027327095',
    type: 'manual',
  },
  instapay: {
    enabled: true,
    label: 'إنستاباي (InstaPay)',
    details: '01027327095',
    type: 'manual',
  },
  fawry: {
    enabled: true,
    label: 'فوري (Fawry)',
    details: 'تحويل يدوي + رفع صورة الإيصال',
    type: 'manual',
  },
  online_gateway: {
    enabled: false,
    label: 'بوابات الدفع الإلكترونية (Paymob / Stripe / Visa)',
    details: 'دفع إلكتروني مباشر عند تفعيل مفاتيح API',
    type: 'gateway',
  },
};

export function getPaymentMethodsConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(PAYMENT_METHODS_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      return {
        vodafone_cash: { ...DEFAULT_PAYMENT_METHODS.vodafone_cash, ...(saved.vodafone_cash || {}) },
        instapay: { ...DEFAULT_PAYMENT_METHODS.instapay, ...(saved.instapay || {}) },
        fawry: { ...DEFAULT_PAYMENT_METHODS.fawry, ...(saved.fawry || {}) },
        online_gateway: { ...DEFAULT_PAYMENT_METHODS.online_gateway, ...(saved.online_gateway || {}) },
      };
    }
  } catch {}
  return DEFAULT_PAYMENT_METHODS;
}

export function getEnabledPaymentMethods() {
  const cfg = getPaymentMethodsConfig();
  return Object.entries(cfg)
    .filter(([, v]) => v && v.enabled)
    .map(([id, v]) => ({ id, ...v }));
}

export async function savePaymentMethodsConfig(nextConfig) {
  const before = getPaymentMethodsConfig();
  localStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(nextConfig));
  window.dispatchEvent(new CustomEvent('montessori-settings-updated', { detail: { paymentMethods: nextConfig } }));
  await logPlatformAudit({
    section: 'finance',
    action: 'update_payment_methods',
    resourceType: 'payment_methods',
    resourceId: 'global',
    beforeData: before,
    afterData: nextConfig,
  });
  return nextConfig;
}
