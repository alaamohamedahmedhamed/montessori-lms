import React, { useEffect, useState } from 'react';
import { getVisibleSectionsForRole } from '../services/sidebarConfigService';

const NAV_GROUPS = [
  {
    id: 'g1',
    num: '1',
    icon: '🎓',
    ar: 'الإدارة الأكاديمية',
    en: 'Academic Management',
    items: [
      { id: 'courses', icon: '📘', ar: 'جميع الكورسات', en: 'All Courses' },
      { id: 'course_reviews', icon: '✅', ar: 'طلبات اعتماد الكورسات', en: 'Course Approvals' },
      { id: 'assessments', icon: '📝', ar: 'الاختبارات والواجبات', en: 'Quizzes & Assignments' },
      { id: 'enrollments', icon: '🎓', ar: 'الاشتراكات والشهادات', en: 'Enrollments & Certs' },
    ],
  },
  {
    id: 'g2',
    num: '2',
    icon: '🛡️',
    ar: 'الأفراد والصلاحيات',
    en: 'Users & Permissions',
    items: [
      { id: 'rbac', icon: '🛡️', ar: 'الأدوار والصلاحيات (RBAC)', en: 'Roles & Permissions' },
    ],
  },
  {
    id: 'g3',
    num: '3',
    icon: '💰',
    ar: 'المبيعات والمالية',
    en: 'Sales & Finance',
    items: [
      { id: 'finance', icon: '💳', ar: 'الطلبات والمدفوعات والعمولات', en: 'Orders & Finance' },
      { id: 'platform_controls', icon: '🎟️', ar: 'الكوبونات وضوابط الرحلة', en: 'Coupons & Controls' },
    ],
  },
  {
    id: 'g4',
    num: '4',
    icon: '✍️',
    ar: 'المحتوى',
    en: 'Content',
    items: [
      { id: 'articles', icon: '📰', ar: 'المقالات والمدونة', en: 'Articles & Blog' },
      { id: 'media', icon: '🖼️', ar: 'مكتبة الوسائط', en: 'Media Library' },
      { id: 'comments', icon: '💬', ar: 'إدارة التعليقات', en: 'Comments Moderation' },
    ],
  },
  {
    id: 'g5',
    num: '5',
    icon: '🎧',
    ar: 'التواصل والدعم',
    en: 'Support & Notifications',
    items: [
      { id: 'support', icon: '🎧', ar: 'مركز الدعم الموحد والإشعارات', en: 'Support & Notifications' },
    ],
  },
  {
    id: 'g6',
    num: '6',
    icon: '⚙️',
    ar: 'التحليلات والإعدادات',
    en: 'Analytics & Settings',
    items: [
      { id: 'analytics', icon: '📈', ar: 'التحليلات والأداء', en: 'Platform Analytics' },
      { id: 'website_builder', icon: '🧩', ar: 'باني الصفحة الرئيسية', en: 'Homepage Builder' },
      { id: 'settings', icon: '⚙️', ar: 'إعدادات المنصة والهوية', en: 'Platform Settings & Identity' },
      { id: 'account', icon: '👤', ar: 'حسابي والأمان', en: 'Account & Security' },
      { id: 'audit_log', icon: '📜', ar: 'سجل النشاط (للأدمن)', en: 'Activity Audit Log' },
    ],
  },
];

export default function AdminSidebarNav({ activeTab, onSelectTab }) {
  const [docLang, setDocLang] = React.useState(() => (typeof document !== 'undefined' && document.documentElement.lang === 'en'));
  const isEn = Boolean((typeof isEnProp !== 'undefined' ? isEnProp : false) || docLang);
  React.useEffect(() => {
    const sync = () => setDocLang(typeof document !== 'undefined' && document.documentElement.lang === 'en');
    window.addEventListener('montessori-settings-updated', sync);
    const obs = typeof MutationObserver !== 'undefined' ? new MutationObserver(sync) : null;
    if (obs && typeof document !== 'undefined') obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => { window.removeEventListener('montessori-settings-updated', sync); if (obs) obs.disconnect(); };
  }, []);
  const [collapsed, setCollapsed] = useState({});
  const [visibleSet, setVisibleSet] = useState(() => new Set(getVisibleSectionsForRole('admin')));
  const isEn = typeof document !== 'undefined' && document.documentElement.lang === 'en';

  useEffect(() => {
    const sync = () => setVisibleSet(new Set(getVisibleSectionsForRole('admin')));
    window.addEventListener('montessori:sidebar-config-updated', sync);
    return () => window.removeEventListener('montessori:sidebar-config-updated', sync);
  }, []);

  const toggleGroup = (gid) => {
    setCollapsed((prev) => ({ ...prev, [gid]: !prev[gid] }));
  };

  return (
    <aside className="admin-sidebar-nav" style={{ minWidth: 265 }}>
      {/* لوحة التحكم الرئيسية في أعلى القائمة مباشرة */}
      <button
        type="button"
        onClick={() => onSelectTab?.('overview')}
        className="sidebar-hero-dash-btn"
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 14px',
          marginBottom: 12,
          borderRadius: 14,
          border: '1px solid #D97706',
          borderBottom: '5px solid #B45309',
          background: activeTab === 'overview'
            ? 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)'
            : 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
          color: '#111827',
          WebkitTextFillColor: '#111827',
          fontWeight: 900,
          fontSize: '0.94rem',
          cursor: 'pointer',
          boxShadow: '0 8px 18px -4px rgba(245, 158, 11, 0.35)',
        }}
      >
        <span>🏠</span>
        <span>{isEn ? 'Main Dashboard' : 'لوحة التحكم الرئيسية'}</span>
      </button>

      {/* المجموعات الـ 6 بمربعات زرقاء وكلام أبيض بولد */}
      {NAV_GROUPS.map((grp) => {
        const items = grp.items.filter((it) => visibleSet.has(it.id));
        if (items.length === 0) return null;
        const isClosed = Boolean(collapsed[grp.id]);

        return (
          <div key={grp.id} style={{ marginBottom: 8 }}>
            <button data-blue-group="true"
              type="button"
              onClick={() => toggleGroup(grp.id)}
              className="sidebar-blue-group-box"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '9px 12px',
                marginBottom: 5,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #2563EB 0%, #0D4C8F 100%)',
                color: '#FFFFFF',
                WebkitTextFillColor: '#FFFFFF',
                border: '1px solid #1D4ED8',
                borderBottom: '4px solid #1E3A8A',
                fontWeight: 900,
                fontSize: '0.86rem',
                cursor: 'pointer',
                boxShadow: '0 8px 16px -4px rgba(37, 99, 235, 0.28)',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#FFFFFF', WebkitTextFillColor: '#FFFFFF' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 21, height: 21, borderRadius: 6, background: 'rgba(255,255,255,0.22)', fontSize: '0.76rem', color: '#FFFFFF', WebkitTextFillColor: '#FFFFFF' }}>
                  {grp.num}
                </span>
                <span>{grp.icon}</span>
                <span>{isEn ? grp.en : grp.ar}</span>
              </span>
              <span style={{ color: '#FFFFFF', WebkitTextFillColor: '#FFFFFF' }}>{isClosed ? '◂' : '▾'}</span>
            </button>

            {!isClosed && (
              <div style={{ paddingRight: 6, display: 'grid', gap: 3 }}>
                {items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTab?.(item.id)}
                      className={`sidebar-sub-item-btn ${isActive ? 'is-sub-active' : ''}`}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 11px',
                        borderRadius: 10,
                        border: isActive ? '1.5px solid #F5A623' : '1px solid transparent',
                        borderRight: isActive ? '4px solid #F5A623' : '1px solid transparent',
                        background: isActive ? '#FEF3C7' : 'transparent',
                        color: isActive ? '#92400E' : '#0F172A',
                        WebkitTextFillColor: isActive ? '#92400E' : '#0F172A',
                        fontWeight: isActive ? 900 : 700,
                        fontSize: '0.83rem',
                        textAlign: 'right',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{item.icon}</span>
                      <span>{isEn ? item.en : item.ar}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* روابط التنقل السريع */}
      <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1.5px dashed #CBD5E1', display: 'grid', gap: 6 }}>
        <a href="/instructor" style={{ padding: '7px 10px', borderRadius: 9, fontSize: '0.82rem', fontWeight: 800, color: '#0D4C8F', textDecoration: 'none' }}>👨‍🏫 {isEn ? 'Instructor Hub' : 'لوحة المدرب'}</a>
        <a href="/student" style={{ padding: '7px 10px', borderRadius: 9, fontSize: '0.82rem', fontWeight: 800, color: '#0D4C8F', textDecoration: 'none' }}>🎓 {isEn ? 'Student Hub' : 'لوحة المتعلم'}</a>
        <a href="/" style={{ padding: '7px 10px', borderRadius: 9, fontSize: '0.82rem', fontWeight: 800, color: '#0D4C8F', textDecoration: 'none' }}>🌐 {isEn ? 'Back to Website' : 'العودة للصفحة الرئيسية'}</a>
      </div>
    </aside>
  );
}
