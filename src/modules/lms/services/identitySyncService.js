import { supabase } from '../../../lib/supabaseClient';
import { logPlatformAudit } from './granularAccessService';

export const IDENTITY_STORAGE_KEY = 'montessori_platform_identity_v1';
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export function validateLogoFile(file) {
  if (!file) return { ok: false, error: 'لم يتم اختيار ملف.' };
  if (!ALLOWED_MIME.includes(file.type)) {
    return { ok: false, error: 'نوع الملف غير مدعوم. يُسمح فقط بصور PNG / JPG / WEBP / SVG.' };
  }
  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false, error: 'حجم اللوجو يتجاوز الحد الأقصى (2 ميجابايت).' };
  }
  return { ok: true, error: '' };
}

export async function uploadPlatformLogo(file) {
  const check = validateLogoFile(file);
  if (!check.ok) throw new Error(check.error);

  const ext = (String(file.name || 'logo.png').split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeExt = ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext) ? ext : 'png';
  const storagePath = `branding/logo_${Date.now()}.${safeExt}`;

  const { error: upErr } = await supabase.storage
    .from('public-media')
    .upload(storagePath, file, { cacheControl: '3600', upsert: true, contentType: file.type });

  if (!upErr) {
    const { data: pub } = supabase.storage.from('public-media').getPublicUrl(storagePath);
    if (pub?.publicUrl) return { url: pub.publicUrl, storedInCloud: true };
  }

  // Fallback to DataURL only if storage bucket policy rejects upload
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة ملف اللوجو.'));
    reader.readAsDataURL(file);
  });
  return { url: dataUrl, storedInCloud: false };
}

export function getPlatformIdentity(siteSettings = {}) {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(IDENTITY_STORAGE_KEY) || '{}') || {};
  } catch {
    saved = {};
  }
  return {
    name: saved.name || siteSettings?.brand?.name || siteSettings?.siteName || 'منصة منتسوري',
    tagline: saved.tagline || siteSettings?.brand?.tagline || siteSettings?.tagline || 'تطوير الحضانات وتأهيل المعلمات',
    logoUrl: saved.logoUrl || siteSettings?.brand?.logoUrl || '',
  };
}

export function applyPlatformIdentityToDom(identity) {
  if (typeof document === 'undefined' || !identity) return;
  const name = identity.name || 'منصة منتسوري';
  document.title = identity.tagline ? `${name} | ${identity.tagline}` : name;

  // Propagate logo & brand name dynamically to navbar/login/footer elements if present
  document.querySelectorAll('[data-platform-brand-name]').forEach((el) => {
    el.textContent = name;
  });
  if (identity.logoUrl) {
    document.querySelectorAll('[data-platform-brand-logo]').forEach((img) => {
      if (img.tagName === 'IMG') img.setAttribute('src', identity.logoUrl);
    });
  }

  window.dispatchEvent(new CustomEvent('montessori:identity-updated', { detail: identity }));
}

export async function savePlatformIdentity(nextIdentity) {
  const before = getPlatformIdentity();
  const clean = {
    name: String(nextIdentity?.name || 'منصة منتسوري').trim(),
    tagline: String(nextIdentity?.tagline || '').trim(),
    logoUrl: String(nextIdentity?.logoUrl || '').trim(),
  };
  localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(clean));
  applyPlatformIdentityToDom(clean);

  await logPlatformAudit({
    section: 'settings',
    action: 'update_platform_identity',
    resourceType: 'platform_identity',
    resourceId: 'global',
    beforeData: { name: before.name, tagline: before.tagline, hasLogo: Boolean(before.logoUrl) },
    afterData: { name: clean.name, tagline: clean.tagline, hasLogo: Boolean(clean.logoUrl) },
  });

  return clean;
}
