import { logPlatformAudit } from './granularAccessService';

export const SIDEBAR_CONFIG_KEY = 'montessori_sidebar_role_config_v1';

export const ALL_SIDEBAR_SECTIONS = [
  { id: 'overview', label: 'لوحة التحكم الرئيسية' },
  { id: 'courses', label: 'جميع الكورسات' },
  { id: 'course_reviews', label: 'طلبات اعتماد الكورسات' },
  { id: 'assessments', label: 'الاختبارات والواجبات' },
  { id: 'enrollments', label: 'الاشتراكات والشهادات' },
  { id: 'rbac', label: 'الأدوار والصلاحيات (RBAC)' },
  { id: 'finance', label: 'الطلبات والمدفوعات والعمولات' },
  { id: 'platform_controls', label: 'الكوبونات وضوابط الرحلة' },
  { id: 'website_builder', label: 'باني الصفحة الرئيسية' },
  { id: 'articles', label: 'المقالات والمدونة' },
  { id: 'media', label: 'مكتبة الوسائط' },
  { id: 'comments', label: 'إدارة التعليقات' },
  { id: 'support', label: 'مركز الدعم الموحد' },
  { id: 'analytics', label: 'التحليلات والأداء' },
  { id: 'settings', label: 'إعدادات المنصة والهوية' },
  { id: 'account', label: 'حسابي والأمان' },
  { id: 'audit_log', label: 'سجل النشاط (للأدمن)' },
];

export function loadSidebarRoleConfig() {
  try {
    return JSON.parse(localStorage.getItem(SIDEBAR_CONFIG_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

export function getVisibleSectionsForRole(role = 'admin', config = null) {
  const cfg = config || loadSidebarRoleConfig();
  const r = String(role || 'admin').toLowerCase();
  const entry = cfg[r];
  const allIds = ALL_SIDEBAR_SECTIONS.map((s) => s.id);
  if (!entry) return allIds;

  const hidden = new Set(entry.hidden || []);
  const order = Array.isArray(entry.order) && entry.order.length ? entry.order : allIds;
  const merged = [...order, ...allIds.filter((x) => !order.includes(x))];

  return merged.filter((id) => {
    if (r === 'admin' && (id === 'overview' || id === 'rbac')) return true;
    return !hidden.has(id);
  });
}

export async function saveSidebarRoleConfig(role, { hidden = [], order = [] }) {
  const r = String(role || 'admin').toLowerCase();
  const prevAll = loadSidebarRoleConfig();
  const before = prevAll[r] || null;
  const nextAll = { ...prevAll, [r]: { hidden, order } };
  localStorage.setItem(SIDEBAR_CONFIG_KEY, JSON.stringify(nextAll));
  window.dispatchEvent(new CustomEvent('montessori:sidebar-config-updated', { detail: { role: r, config: nextAll } }));

  await logPlatformAudit({
    section: 'rbac',
    action: 'update_sidebar_visibility',
    resourceType: 'sidebar_role_config',
    resourceId: r,
    beforeData: before,
    afterData: nextAll[r],
  });
  return nextAll;
}
