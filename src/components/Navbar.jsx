import { getPlatformIdentity } from '../modules/lms/services/identitySyncService';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import {
  NAV_CATEGORIES,
  applyThemeSettings,
  getSiteSettings,
  getUiText,
  jumpToSectionWith3D,
  saveSiteSettings,
} from '../siteConfig';

const OWNER_ADMIN_EMAILS = ['3laadonkol@gmail.com'];
const VIEW_AS_KEY = 'montessori_admin_view_as';

function normalizeSearchText(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

const STATIC_SEARCH_ITEMS = [
  {
    id: 'static-course-1',
    type: 'كورس',
    typeEn: 'Course',
    title: 'أساسيات منهج المونتيسوري',
    subtitle: 'تعلم المبادئ الأساسية لبيئة المونتيسوري وتطبيقها عملياً مع الأطفال',
    action: { kind: 'section', target: 'courses' },
  },
  {
    id: 'static-course-2',
    type: 'كورس',
    typeEn: 'Course',
    title: 'أنشطة الحياة العملية',
    subtitle: 'تطبيقات عملية لتنمية استقلالية الطفل والتركيز والتآزر الحركي',
    action: { kind: 'section', target: 'courses' },
  },
  {
    id: 'static-course-3',
    type: 'كورس',
    typeEn: 'Course',
    title: 'إعداد البيئة الصفية',
    subtitle: 'كيفية تجهيز الفصل ليكون محفزاً ومنظماً ومناسباً لاستقلالية الطفل',
    action: { kind: 'section', target: 'courses' },
  },
  {
    id: 'static-path-1',
    type: 'مسار',
    typeEn: 'Path',
    title: 'مسار تأهيل معلمة منتسوري المحترفة',
    subtitle: '5 كورسات متسلسلة • 42 ساعة تدريبية',
    action: { kind: 'section', target: 'paths' },
  },
  {
    id: 'static-path-2',
    type: 'مسار',
    typeEn: 'Path',
    title: 'مسار تأسيس وإدارة الحضانات ورياض الأطفال',
    subtitle: '4 كورسات متسلسلة • 30 ساعة تدريبية',
    action: { kind: 'section', target: 'paths' },
  },
  {
    id: 'static-inst-1',
    type: 'مدرب',
    typeEn: 'Instructor',
    title: 'أ. إيناس الأمين',
    subtitle: 'خبيرة ومُدرّبة منتسوري دولية',
    action: { kind: 'section', target: 'instructors' },
  },
  {
    id: 'static-cert',
    type: 'شهادة',
    typeEn: 'Certificate',
    title: 'الشهادات المعتمدة والتحقق من الشهادة',
    subtitle: 'احصل على شهادة معتمدة بعد إتمام المسار • MONT-2026-1001',
    action: { kind: 'section', target: 'certificates' },
  },
  {
    id: 'static-support',
    type: 'صفحة',
    typeEn: 'Page',
    title: 'الدعم الفني وتذاكر المساعدة',
    subtitle: 'افتح تذكرة دعم أو تواصل عبر واتساب',
    action: { kind: 'page', target: '/support' },
  },
];

export default function Navbar({
  user: propUser,
  isAdmin: propIsAdmin = false,
  isInstructor: propIsInstructor = false,
  onLogout,
  siteSettings = {},
  onUpdateSettings,
  searchQuery = '',
  onSearchChange,
  cartCount: propCartCount,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dbSearchItems, setDbSearchItems] = useState([]);

  const [authUser, setAuthUser] = useState(propUser || null);
  const [userProfile, setUserProfile] = useState(null);
  const [viewAsRole, setViewAsRole] = useState(
    () => sessionStorage.getItem(VIEW_AS_KEY) || 'real'
  );

  const [cartCount, setCartCount] = useState(() => {
    if (typeof propCartCount === 'number') return propCartCount;
    try {
      const saved = JSON.parse(localStorage.getItem('montessori_cart_items') || '[]');
      return Array.isArray(saved) ? saved.length : 0;
    } catch {
      return 0;
    }
  });
  const [colorMode, setColorMode] = useState(
    () => siteSettings?.colorMode || getSiteSettings().colorMode || 'dark'
  );
  const [language, setLanguage] = useState(
    () => siteSettings?.language || getSiteSettings().language || 'ar'
  );

  const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchRef = useRef(null);
  const closeTimeoutRef = useRef(null);
  const location = useLocation();

  const goPage = (path) => {
    setDropdownOpen(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    window.location.assign(path);
  };

  useEffect(() => {
    let mounted = true;
    const loadSearchIndex = async () => {
      const collected = [];
      try {
        const { data: coursesData } = await supabase
          .from('courses')
          .select('id, slug, title, description')
          .limit(50);
        if (Array.isArray(coursesData)) {
          coursesData.forEach((c) => {
            collected.push({
              id: `db-course-${c.id}`,
              type: 'كورس',
              typeEn: 'Course',
              title: c.title || '',
              subtitle: c.description || c.category || '',
              action: c.slug
                ? { kind: 'page', target: `/courses/${c.slug}` }
                : { kind: 'section', target: 'courses' },
            });
          });
        }
      } catch {
        // fallback
      }

      try {
        const { data: articlesData } = { data: [] };
        if (Array.isArray(articlesData)) {
          articlesData.forEach((a) => {
            collected.push({
              id: `db-article-${a.id}`,
              type: 'مقال',
              typeEn: 'Article',
              title: a.title || '',
              subtitle: a.excerpt || a.category || '',
              action: { kind: 'page', target: `/articles/${a.id}` },
            });
          });
        }
      } catch {
        // fallback
      }

      if (mounted) setDbSearchItems(collected);
    };
    loadSearchIndex();
    return () => {
      mounted = false;
    };
  }, []);

  const allSearchItems = useMemo(() => {
    const navItems = NAV_CATEGORIES.map((c) => ({
      id: `nav-${c.id}`,
      type: 'قسم',
      typeEn: 'Section',
      title: language === 'en' ? c.labelEn : c.label,
      subtitle: language === 'en' ? c.label : c.labelEn,
      action: { kind: 'section', target: c.id },
    }));
    const seen = new Set();
    return [...dbSearchItems, ...STATIC_SEARCH_ITEMS, ...navItems].filter((item) => {
      const key = normalizeSearchText(item.title);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [dbSearchItems, language]);

  const searchResults = useMemo(() => {
    const q = normalizeSearchText(localSearch);
    if (!q) return allSearchItems.slice(0, 6);
    return allSearchItems
      .filter((item) =>
        normalizeSearchText(`${item.title} ${item.subtitle} ${item.type} ${item.typeEn}`).includes(q)
      )
      .slice(0, 10);
  }, [allSearchItems, localSearch]);

  const handleSelectResult = (item) => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (item.action?.kind === 'page') {
      goPage(item.action.target);
    } else if (item.action?.kind === 'section') {
      if (window.location.pathname !== '/') {
        window.location.assign(`/#${item.action.target}`);
      } else {
        jumpToSectionWith3D(item.action.target);
      }
    }
  };

  useEffect(() => {
    let mounted = true;
    const loadProfile = async (u) => {
      if (!u) {
        if (mounted) setUserProfile(null);
        return;
      }
      try {
        const { data } = await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('user_id', u.id)
          .maybeSingle();
        if (mounted) setUserProfile(data || null);
      } catch {
        if (mounted) setUserProfile(null);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data?.session?.user || propUser || null;
      if (mounted) {
        setAuthUser(sessionUser);
        loadProfile(sessionUser);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      if (mounted) {
        setAuthUser(nextUser);
        loadProfile(nextUser);
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [propUser]);

  useEffect(() => {
    if (location.pathname === '/' && window.location.hash) {
      const id = window.location.hash.replace('#', '');
      if (id) setTimeout(() => jumpToSectionWith3D(id), 220);
    }
  }, [location.pathname]);

  const activeUser = authUser || propUser || null;
  const userEmailLower = String(activeUser?.email || '').toLowerCase();
  const rawRole = String(
    userProfile?.role ||
      activeUser?.app_metadata?.role ||
      activeUser?.user_metadata?.role ||
      (OWNER_ADMIN_EMAILS.includes(userEmailLower) ? 'admin' : 'student')
  ).toLowerCase();

  const realIsAdmin =
    propIsAdmin ||
    rawRole === 'admin' ||
    rawRole === 'super_admin' ||
    OWNER_ADMIN_EMAILS.includes(userEmailLower);
  const realIsInstructor = propIsInstructor || rawRole === 'instructor' || rawRole === 'editor';

  const effectiveView = realIsAdmin && viewAsRole !== 'real' ? viewAsRole : null;
  const isAdmin = effectiveView ? false : realIsAdmin;
  const isInstructor = effectiveView ? effectiveView === 'instructor' : realIsInstructor;
  const showAsGuest = effectiveView === 'guest';

  const switchViewAs = (nextRole) => {
    setViewAsRole(nextRole);
    if (nextRole === 'real') {
      sessionStorage.removeItem(VIEW_AS_KEY);
    } else {
      sessionStorage.setItem(VIEW_AS_KEY, nextRole);
    }
    setUserMenuOpen(false);
  };

  const roleMeta = isAdmin
    ? { labelAr: 'مدير المنصة', labelEn: 'Admin', icon: '👑', cls: 'role-badge-admin' }
    : isInstructor
    ? { labelAr: 'مدرب', labelEn: 'Instructor', icon: '🎓', cls: 'role-badge-instructor' }
    : { labelAr: 'طالب', labelEn: 'Student', icon: '📚', cls: 'role-badge-student' };

  const displayName =
    userProfile?.full_name ||
    activeUser?.user_metadata?.full_name ||
    activeUser?.user_metadata?.name ||
    (activeUser?.email ? activeUser.email.split('@')[0] : 'حسابي');

  useEffect(() => {
    if (typeof propCartCount === 'number') setCartCount(propCartCount);
  }, [propCartCount]);

  useEffect(() => {
    const syncCartCount = (e) => {
      if (typeof e?.detail?.count === 'number') {
        setCartCount(e.detail.count);
        return;
      }
      try {
        const saved = JSON.parse(localStorage.getItem('montessori_cart_items') || '[]');
        setCartCount(Array.isArray(saved) ? saved.length : 0);
      } catch {
        setCartCount(0);
      }
    };
    window.addEventListener('montessori-cart-updated', syncCartCount);
    window.addEventListener('storage', syncCartCount);
    return () => {
      window.removeEventListener('montessori-cart-updated', syncCartCount);
      window.removeEventListener('storage', syncCartCount);
    };
  }, []);

  useEffect(() => {
    if (siteSettings?.colorMode) setColorMode(siteSettings.colorMode);
    if (siteSettings?.language) setLanguage(siteSettings.language);
  }, [siteSettings?.colorMode, siteSettings?.language]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const openDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setDropdownOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => setDropdownOpen(false), 220);
  };

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    sessionStorage.removeItem(VIEW_AS_KEY);
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    setAuthUser(null);
    setUserProfile(null);
    if (onLogout) onLogout();
    window.location.assign('/');
  };

  const txt = getUiText(language);
  const brandName =
    language === 'en' ? txt.brandName : siteSettings?.brandName || txt.brandName;
  const [identityTick, setIdentityTick] = useState(0);
  const [brandRefreshing, setBrandRefreshing] = useState(false);
  const [activeNav, setActiveNav] = useState('');
  useEffect(() => {
    const onIdChange = () => setIdentityTick((t) => t + 1);
    window.addEventListener('montessori:identity-updated', onIdChange);
    window.addEventListener('montessori-settings-updated', onIdChange);
    window.addEventListener('storage', onIdChange);
    return () => {
      window.removeEventListener('montessori:identity-updated', onIdChange);
      window.removeEventListener('montessori-settings-updated', onIdChange);
      window.removeEventListener('storage', onIdChange);
    };
  }, []);
  const platformIdentity = getPlatformIdentity(typeof siteSettings !== 'undefined' ? siteSettings : {}) || {};
  const showBrandLogo = platformIdentity.displayMode !== 'name_only' && platformIdentity.displayMode !== 'none';
  const showBrandName = platformIdentity.displayMode !== 'logo_only' && platformIdentity.displayMode !== 'none';
  const liveSiteBrand = (typeof getSiteSettings === 'function' ? getSiteSettings()?.brandName : '') || '';
  const effectiveBrandName = ((typeof document !== 'undefined' ? document.documentElement.lang : 'ar') !== 'en') ? (platformIdentity?.name || liveSiteBrand || brandName) : (brandName || platformIdentity?.name);

  const handleToggleMode = () => {
    const nextMode = colorMode === 'dark' ? 'light' : 'dark';
    const merged = { ...getSiteSettings(), ...siteSettings, colorMode: nextMode };
    setColorMode(nextMode);
    saveSiteSettings(merged);
    applyThemeSettings(merged);
    if (onUpdateSettings) onUpdateSettings(merged);
  };

  const handleToggleLang = () => {
    const nextLang = language === 'ar' ? 'en' : 'ar';
    const merged = { ...getSiteSettings(), ...siteSettings, language: nextLang };
    setLanguage(nextLang);
    saveSiteSettings(merged);
    applyThemeSettings(merged);
    if (onUpdateSettings) onUpdateSettings(merged);
  };

  const handleBrandClick = () => {
    setDropdownOpen(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setBrandRefreshing(true);
    setTimeout(() => {
      if (window.location.pathname !== '/') { window.location.assign('/'); } else { window.location.reload(); }
    }, 260);
  };

  const goHomeTop = () => {
    setDropdownOpen(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setActiveNav('home');
    if (window.location.pathname !== '/') {
      window.location.assign('/');
    } else {
      if (window.location.hash) window.history.replaceState(null, '', '/'); window.scrollTo({ top: 0, behavior: 'smooth' });
      const heroEl = document.getElementById('hero');
      if (heroEl) { heroEl.classList.remove('nav-section-pulse'); void heroEl.offsetWidth; heroEl.classList.add('nav-section-pulse'); }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange) onSearchChange(localSearch);
    setSearchOpen(true);
  };

  const handleCategoryClick = (href) => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    const rawHash = href.split('#')[1];
    const hashId = rawHash === 'learning-paths' ? 'paths' : rawHash;
    setActiveNav(hashId === 'why-us' ? 'about' : 'categories');
    if (hashId) {
      if (window.location.pathname !== '/') {
        try { sessionStorage.setItem('montessori_scroll_target', hashId); } catch {} window.location.assign('/');
      } else {
        jumpToSectionWith3D(hashId); if (window.location.hash) window.history.replaceState(null, '', '/');
      }
      return;
    }
    goPage(href);
  };

  const viewAsLabel =
    effectiveView === 'instructor'
      ? 'مدرب'
      : effectiveView === 'student'
      ? 'طالب'
      : effectiveView === 'guest'
      ? 'زائر'
      : '';

  return (
    <>
      {effectiveView && (
        <div className="view-as-banner">
          <span>👁️ أنت تعاين المنصة الآن كـ: <strong>{viewAsLabel}</strong></span>
          <button type="button" onClick={() => switchViewAs('real')} className="view-as-exit-btn">
            العودة لوضع المدير 👑
          </button>
        </div>
      )}

      {siteSettings?.announcementEnabled && siteSettings?.announcementText && (
        <div className="top-announcement-bar">
          <span>{siteSettings.announcementText}</span>
          {siteSettings.announcementLink && (
            <button
              type="button"
              onClick={() => handleCategoryClick(siteSettings.announcementLink)}
              className="announcement-cta"
            >
              {txt.heroCta}
            </button>
          )}
        </div>
      )}

      <header className="site-header">
        <nav className="navbar container">
          <button
            type="button"
            onClick={handleBrandClick}
            className={brandRefreshing ? 'brand is-refreshing' : 'brand'}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            {showBrandLogo && (platformIdentity.logoUrl ? (
            <span className="brand-logo-wrap"><img src={platformIdentity.logoUrl} alt={effectiveBrandName} className="brand-logo-img" /></span>
          ) : (
            <span className="brand-mark">م</span>
          ))}
          {showBrandName && <span className="brand-text">{effectiveBrandName}</span>}
          </button>

          <div className={`nav-center ${mobileMenuOpen ? 'open' : ''}`} onMouseLeave={() => { if (!dropdownOpen) setActiveNav(''); }}>
            <button type="button" className={activeNav === 'home' ? 'nav-link active' : 'nav-link'} onClick={goHomeTop}>
              {txt.home}
            </button>

            <div
              ref={dropdownRef}
              className={`dropdown-wrap ${dropdownOpen ? 'open' : ''}`}
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                className={activeNav === 'categories' || dropdownOpen ? 'nav-link dropdown-trigger active' : 'nav-link dropdown-trigger'}
                onClick={() => setDropdownOpen((prev) => !prev)}
              >
                {txt.categories}
              </button>
              <div
                className="dropdown-menu"
                onMouseEnter={openDropdown}
                onMouseLeave={scheduleCloseDropdown}
              >
                {NAV_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="dropdown-item"
                    onClick={() => handleCategoryClick(cat.href)}
                  >
                    {language === 'en' ? cat.labelEn : cat.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className={activeNav === 'about' ? 'nav-link active' : 'nav-link'}
              onClick={() => handleCategoryClick('/#why-us')}
            >
              {txt.about}
            </button>

            <div ref={searchRef} className="nav-search-container">
              <form onSubmit={handleSearchSubmit} className="nav-search-form">
                <input
                  type="search"
                  value={localSearch}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    setSearchOpen(true);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder={language === 'en' ? `Search ${effectiveBrandName}...` : `بحث في ${effectiveBrandName}...`}
                  className="nav-search-input"
                />
                <button type="submit" className="nav-search-submit-btn" aria-label="بحث">
                  🔍
                </button>
              </form>

              {searchOpen && (
                <div className="nav-search-dropdown">
                  <div className="nav-search-dropdown-head">
                    <span>
                      {localSearch.trim()
                        ? language === 'en'
                          ? `Results (${searchResults.length})`
                          : `نتائج البحث (${searchResults.length})`
                        : language === 'en'
                        ? 'Quick Suggestions'
                        : 'اقتراحات سريعة في المنصة'}
                    </span>
                    {localSearch.trim() && (
                      <button
                        type="button"
                        className="nav-search-clear-btn"
                        onClick={() => {
                          setLocalSearch('');
                          if (onSearchChange) onSearchChange('');
                        }}
                      >
                        {language === 'en' ? 'Clear' : 'مسح'}
                      </button>
                    )}
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="nav-search-empty">
                      {language === 'en'
                        ? `No matches for "${localSearch}"`
                        : `لا توجد نتائج مطابقة لـ "${localSearch}"`}
                    </div>
                  ) : (
                    <div className="nav-search-list">
                      {searchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className="nav-search-item"
                          onClick={() => handleSelectResult(item)}
                        >
                          <span className="nav-search-badge">
                            {language === 'en' ? item.typeEn : item.type}
                          </span>
                          <div className="nav-search-item-text">
                            <strong>{item.title}</strong>
                            {item.subtitle && <small>{item.subtitle}</small>}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="nav-actions">
            {activeUser && !showAsGuest && isAdmin && (
              <button
                type="button"
                onClick={() => goPage('/admin')}
                className="btn btn-sm btn-subscribe-glow"
                title="لوحة تحكم الإدارة"
              >
                ⚙️ {language === 'en' ? 'Admin' : 'لوحة التحكم'}
              </button>
            )}
            {activeUser && !showAsGuest && !isAdmin && isInstructor && (
              <button
                type="button"
                onClick={() => goPage('/instructor')}
                className="btn btn-sm btn-primary"
                title="لوحة المدرب"
              >
                🎓 {language === 'en' ? 'Instructor' : 'لوحة المدرب'}
              </button>
            )}

            <button
              type="button"
              className="icon-toggle-btn cart-nav-btn"
              onClick={() => goPage('/cart')}
              title={language === 'en' ? 'Shopping Cart' : 'سلة المشتريات'}
              aria-label="سلة المشتريات"
              style={{ position: 'relative' }}
            >
              🛒
              {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="icon-toggle-btn"
              onClick={handleToggleMode}
              title={colorMode === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
              aria-label="تبديل المظهر"
            >
              {colorMode === 'dark' ? '☀️' : '🌙'}
            </button>

            <button
              type="button"
              className="lang-toggle-btn"
              onClick={handleToggleLang}
              title="تغيير اللغة"
            >
              {language === 'ar' ? 'EN' : 'عربي'}
            </button>

            {activeUser && !showAsGuest ? (
              <div ref={userMenuRef} className={`user-menu-wrap ${userMenuOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="user-profile-pill"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                >
                  <span className="user-avatar-dot">{displayName.charAt(0).toUpperCase()}</span>
                  <span className="user-display-name">{displayName}</span>
                  <span className={`nav-role-badge ${roleMeta.cls}`}>
                    {roleMeta.icon} {language === 'en' ? roleMeta.labelEn : roleMeta.labelAr}
                  </span>
                  <span className="user-caret">▾</span>
                </button>

                <div className="user-dropdown-menu">
                  <div className="user-dropdown-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                      <strong>{displayName}</strong>
                      <span className={`nav-role-badge ${roleMeta.cls}`}>
                        {roleMeta.icon} {language === 'en' ? roleMeta.labelEn : roleMeta.labelAr}
                      </span>
                    </div>
                    <small dir="ltr">{activeUser.email}</small>
                  </div>

                  {isAdmin && (
                    <button type="button" className="user-dropdown-item" onClick={() => goPage('/admin')}>
                      ⚙️ {txt.adminPanel}
                    </button>
                  )}

                  {(isAdmin || isInstructor) && (
                    <button type="button" className="user-dropdown-item" onClick={() => goPage('/instructor')}>
                      🎓 {txt.instructorPanel}
                    </button>
                  )}

                  <button type="button" className="user-dropdown-item" onClick={() => goPage('/student')}>
                    📚 {txt.studentPanel}
                  </button>

                  <button type="button" className="user-dropdown-item" onClick={() => goPage('/cart')}>
                    🛒 {language === 'en' ? 'Shopping Cart' : 'سلة المشتريات'}
                  </button>

                  <button type="button" className="user-dropdown-item" onClick={() => goPage('/support')}>
                    💬 {language === 'en' ? 'Support Tickets' : 'تذاكر الدعم الفني'}
                  </button>

                  {realIsAdmin && (
                    <>
                      <div className="user-dropdown-divider" />
                      <div style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', fontWeight: 800, color: '#F5A623' }}>
                        👁️ معاينة المنصة كـ:
                      </div>
                      <button type="button" className="user-dropdown-item" onClick={() => switchViewAs('real')}>
                        👑 مدير المنصة
                      </button>
                      <button type="button" className="user-dropdown-item" onClick={() => switchViewAs('instructor')}>
                        🎓 مدرب
                      </button>
                      <button type="button" className="user-dropdown-item" onClick={() => switchViewAs('student')}>
                        📚 طالب
                      </button>
                      <button type="button" className="user-dropdown-item" onClick={() => switchViewAs('guest')}>
                        👤 زائر (غير مسجل)
                      </button>
                    </>
                  )}

                  <div className="user-dropdown-divider" />

                  <button
                    type="button"
                    className="user-dropdown-item user-logout-item"
                    onClick={handleSignOut}
                  >
                    🚪 {language === 'en' ? 'Sign Out' : 'تسجيل الخروج'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => goPage('/login?mode=signup')}
                  className="btn btn-sm btn-subscribe-glow"
                >
                  {txt.subscribeNow}
                </button>
                <button
                  type="button"
                  onClick={() => goPage('/login')}
                  className="btn btn-sm btn-outline"
                >
                  {txt.login}
                </button>
              </>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="القائمة"
            >
              ☰
            </button>
          </div>
        </nav>
      </header>
    </>
  );
}