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
  const resolvedName = saved.name || saved.platformName || siteSettings?.brand?.name || siteSettings?.siteName || siteSettings?.brandName || "منصة منتسوري";
  const resolvedEmail = saved.email || saved.officialEmail || siteSettings?.email || siteSettings?.supportEmail || "info@montessori.com";
  return {
    name: resolvedName,
    platformName: resolvedName,
    email: resolvedEmail,
    officialEmail: resolvedEmail,
    tagline: saved.tagline || siteSettings?.brand?.tagline || siteSettings?.tagline || "تطوير الحضانات وتأهيل المعلمات",
    logoUrl: saved.logoUrl || siteSettings?.brand?.logoUrl || "",
    displayMode: saved.displayMode || "both",
  };
}

export function applyPlatformIdentityToDom(identity) {
  if (typeof document === 'undefined' || !identity) return;
  const name = identity.name || 'منصة منتسوري';
  document.title = identity.tagline ? `${name} | ${identity.tagline}` : name;
  document.documentElement.setAttribute('data-brand-mode', identity.displayMode || 'both');
  window.dispatchEvent(new CustomEvent('montessori:identity-updated', { detail: identity }));
    window.dispatchEvent(new CustomEvent('montessori-settings-updated'));
}

export async function savePlatformIdentity(nextIdentity) {
  const before = getPlatformIdentity();
  const cleanName = String(nextIdentity?.name || nextIdentity?.platformName || before.name || "منصة منتسوري").trim();
  const cleanEmail = String(nextIdentity?.email || nextIdentity?.officialEmail || before.email || "info@montessori.com").trim();
  const cleanTagline = String(nextIdentity?.tagline !== undefined ? nextIdentity.tagline : before.tagline || "").trim();
  const cleanLogo = String(nextIdentity?.logoUrl !== undefined ? nextIdentity.logoUrl : before.logoUrl || "").trim();
  const cleanMode = ["both", "logo_only", "name_only"].includes(nextIdentity?.displayMode) ? nextIdentity.displayMode : (before.displayMode || "both");

  const clean = {
    name: cleanName,
    email: cleanEmail,
    officialEmail: cleanEmail,
    tagline: cleanTagline,
    logoUrl: cleanLogo,
    displayMode: cleanMode,
  };

  try {
    const prevSite = JSON.parse(localStorage.getItem("montessori_site_settings") || "{}") || {};
    prevSite.siteName = cleanName;
    prevSite.brandName = cleanName;
    prevSite.email = cleanEmail;
    prevSite.supportEmail = cleanEmail;
    prevSite.tagline = cleanTagline;
    prevSite.brand = {
      ...(prevSite.brand || {}),
      name: cleanName,
      tagline: cleanTagline,
      logoUrl: cleanLogo,
    };
    localStorage.setItem("montessori_site_settings", JSON.stringify(prevSite));
  } catch {}

  localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(clean));
  applyPlatformIdentityToDom(clean);

  await logPlatformAudit({
    section: "settings",
    action: "update_platform_identity",
    resourceType: "platform_identity",
    resourceId: "global",
    beforeData: { name: before.name, email: before.email, displayMode: before.displayMode },
    afterData: { name: clean.name, email: clean.email, displayMode: clean.displayMode, hasLogo: Boolean(clean.logoUrl) },
  });

  return clean;
}
