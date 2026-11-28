import React, { useState } from 'react';

const NAV_GROUPS = [
  {
    id: 'g1',
    ar: '1. النظرة العامة',
    en: '1. Overview',
    items: [
      { id: 'overview', icon: '📊', ar: 'لوحة التحكم الرئيسية', en: 'Dashboard Overview' },
    ],
  },
  {
    id: 'g2',
    ar: '2. الإدارة الأكاديمية',
    en: '2. Academic Management',
    items: [
      { id: 'courses', icon: '📘', ar: 'جميع الكورسات', en: 'All Courses' },
      { id: 'course_reviews', icon: '✅', ar: 'طلبات اعتماد الكورسات', en: 'Course Approvals' },
      { id: 'assessments', icon: '📝', ar: 'الاختبارات والواجبات', en: 'Quizzes & Assignments' },
      { id: 'enrollments', icon: '🎓', ar: 'الاشتراكات والشهادات', en: 'Enrollments & Certs' },
    ],
  },
  {
    id: 'g3',
    ar: '3. الأفراد والصلاحيات',
    en: '3. People & RBAC',
    items: [
      { id: 'rbac', icon: '🛡️', ar: 'الأدوار والصلاحيات (RBAC)', en: 'Roles & Permissions' },
    ],
  },
  {
    id: 'g4',
    ar: '4. المبيعات والمالية',
    en: '4. Sales & Finance',
    items: [
      { id: 'finance', icon: '💳', ar: 'الطلبات والمدفوعات والعمولات', en: 'Orders & Finance' },
      { id: 'platform_controls', icon: '🎟️', ar: 'الكوبونات وضوابط الرحلة', en: 'Coupons & Controls' },
    ],
  },
  {
    id: 'g5',
    ar: '5. الموقع والمحتوى',
    en: '5. Website & Content',
    items: [
      { id: 'website_builder', icon: '🧩', ar: 'باني الصفحة الرئيسية', en: 'Homepage Builder' },
      { id: 'articles', icon: '📰', ar: 'المقالات والمدونة', en: 'Articles & Blog' },
      { id: 'media', icon: '🖼️', ar: 'مكتبة الوسائط', en: 'Media Library' },
      { id: 'comments', icon: '💬', ar: 'إدارة التعليقات', en: 'Comments Moderation' },
    ],
  },
  {
    id: 'g6',
    ar: '6. التواصل والدعم',
    en: '6. Communication',
    items: [
      { id: 'support', icon: '🎧', ar: 'مركز الدعم الموحد', en: 'Unified Support Center' },
    ],
  },
  {
    id: 'g7',
    ar: '7. التحليلات والإعدادات',
    en: '7. Analytics & Settings',
    items: [
      { id: 'analytics', icon: '📈', ar: 'التحليلات والأداء', en: 'Platform Analytics' },
      { id: 'settings', icon: '⚙️', ar: 'إعدادات المنصة والهوية', en: 'General Settings' },
      { id: 'account', icon: '👤', ar: 'حسابي والأمان', en: 'Account & Security' },
    ],
  },
];

export default function AdminSidebarNav({ activeTab, onSelectTab, isEn = false }) {
  const [collapsed, setCollapsed] = useState({});

  const toggleGroup = (gid) => {
    setCollapsed((prev) => ({ ...prev, [gid]: !prev[gid] }));
  };

  return (
    <aside className="admin-sidebar-pro" dir={isEn ? 'ltr' : 'rtl'}>
      <div className="admin-sidebar-brand">
        <span className="admin-brand-badge">م</span>
        <div>
          <strong>{isEn ? 'Montessori Admin' : 'الإدارة الرئيسية'}</strong>
          <small>{isEn ? 'Global Control Center' : 'منصة منتسوري'}</small>
        </div>
      </div>

      <nav className="admin-sidebar-groups">
        {NAV_GROUPS.map((group) => {
          const isClosed = !!collapsed[group.id];
          return (
            <div key={group.id} className="admin-nav-group">
              <button
                type="button"
                className="admin-nav-group-btn"
                onClick={() => toggleGroup(group.id)}
              >
                <span>{isEn ? group.en : group.ar}</span>
                <span>{isClosed ? '▸' : '▾'}</span>
              </button>

              {!isClosed && (
                <div className="admin-nav-items">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`admin-nav-item-btn${activeTab === item.id ? ' active' : ''}`}
                      onClick={() => onSelectTab(item.id)}
                    >
                      <span>{item.icon}</span>
                      <span>{isEn ? item.en : item.ar}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer">
        <button type="button" onClick={() => window.location.assign('/instructor')}>
          🎓 {isEn ? 'Instructor Dashboard' : 'لوحة المدرب'}
        </button>
        <button type="button" onClick={() => window.location.assign('/student')}>
          📚 {isEn ? 'Student Dashboard' : 'لوحة المتعلم'}
        </button>
        <button type="button" onClick={() => window.location.assign('/')}>
          🏠 {isEn ? 'Back to Website' : 'العودة للصفحة الرئيسية'}
        </button>
      </div>
    </aside>
  );
}