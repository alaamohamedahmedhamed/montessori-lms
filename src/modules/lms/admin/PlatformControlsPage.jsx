import JourneyAndCouponsControls from './JourneyAndCouponsControls';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { THEME_PRESETS } from '../../../siteConfig';
import { usePlatform } from '../../../data/platformStore';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

const COLOR_FIELDS = [
  { key: 'primaryColor', label: 'اللون الأساسي (Primary)' },
  { key: 'primaryDark', label: 'درجة الغامق (Deep / Hover)' },
  { key: 'secondarySage', label: 'اللون الثانوي الهادئ (Secondary)' },
  { key: 'accentColor', label: 'لون التمييز الدافئ (Accent / Terracotta)' },
  { key: 'pageBg', label: 'خلفية الصفحة العامة' },
  { key: 'surfaceBg', label: 'خلفية الكروت' },
  { key: 'textMain', label: 'لون النص الأساسي' }
];

export default function PlatformControlsPage() {
  const { siteSettings, updateSiteSettings } = usePlatform();
  const navigate = useNavigate();
  const [section, setSection] = useState('theme'); // theme | header | homepage | footer_contact | inbox_certs
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [customColors, setCustomColors] = useState({});
  const [contactForm, setContactForm] = useState({ email: '', phone: '', whatsapp: '' });
  const [announceForm, setAnnounceForm] = useState({ enabled: true, textAr: '', textEn: '' });

  const [newCat, setNewCat] = useState({ labelAr: '', labelEn: '', slug: '' });
  const [messages, setMessages] = useState([]);
  const [apps, setApps] = useState([]);
  const [certs, setCerts] = useState([]);
  const [certForm, setCertForm] = useState({
    certificate_code: `MONT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    student_name: '',
    course_title: ''
  });

  useEffect(() => {
    const brand = siteSettings?.brand || {};
    setCustomColors({
      primaryColor: brand.primaryColor || '#355E4B',
      primaryDark: brand.primaryDark || '#244638',
      secondarySage: brand.secondarySage || '#8FAF9A',
      accentColor: brand.accentColor || '#C77B5A',
      pageBg: brand.pageBg || '#FAF8F1',
      surfaceBg: brand.surfaceBg || '#FFFFFF',
      textMain: brand.textMain || '#26342D'
    });
    setContactForm({
      email: siteSettings?.email || 'info@montessori.com',
      phone: siteSettings?.phone || '+20 102 732 7095',
      whatsapp: siteSettings?.whatsapp || '201027327095'
    });
    const ann = siteSettings?.announcementBar || {};
    setAnnounceForm({
      enabled: ann.enabled !== false,
      textAr: ann.textAr || '',
      textEn: ann.textEn || ''
    });
  }, [siteSettings]);

  async function loadInboxAndCerts() {
    if (!isSupabaseConfigured || !supabase) return;
    const [mRes, aRes, cRes] = await Promise.all([
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('instructor_applications').select('*').order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').order('created_at', { ascending: false })
    ]);
    if (!mRes.error) setMessages(mRes.data || []);
    if (!aRes.error) setApps(aRes.data || []);
    if (!cRes.error) setCerts(cRes.data || []);
  }

  useEffect(() => {
    if (section === 'inbox_certs') {
      loadInboxAndCerts();
    }
  }, [section]);

  async function applyThemePreset(presetKey) {
    const preset = THEME_PRESETS[presetKey];
    if (!preset) return;
    setErrorMsg('');
    const res = await updateSiteSettings({
      brand: {
        themePreset: preset.id,
        primaryColor: preset.primaryColor,
        primaryDark: preset.primaryDark,
        secondarySage: preset.secondarySage,
        primaryLight: preset.primaryLight,
        accentColor: preset.accentColor,
        accentDark: preset.accentDark,
        pageBg: preset.pageBg,
        surfaceBg: preset.surfaceBg,
        creamBg: preset.creamBg,
        beigeBg: preset.beigeBg,
        softBg: preset.softBg,
        textMain: preset.textMain,
        textMuted: preset.textMuted,
        borderColor: preset.borderColor,
        buttonText: preset.buttonText
      }
    });
    if (res?.ok === false) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم تطبيق ثيم "${preset.labelAr}" على المنصة بالكامل فوراً.`);
  }

  async function toggleColorMode(mode) {
    await updateSiteSettings({ brand: { colorMode: mode } });
    setStatusMsg(mode === 'dark' ? 'تم تفعيل الوضع الليلي (Dark Mode).' : 'تم تفعيل الوضع الفاتح (Light Mode).');
  }

  async function handleCopyHex(key, value) {
    try {
      await navigator.clipboard.writeText(value || '');
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setErrorMsg('تعذر النسخ التلقائي، يمكنك تحديد الكود ونسخه يدوياً.');
    }
  }

  async function handleSaveCustomColors(event) {
    event.preventDefault();
    setErrorMsg('');
    const res = await updateSiteSettings({ brand: { ...customColors } });
    if (res?.ok === false) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg('تم حفظ أكواد الألوان المخصصة على المنصة.');
  }

  async function handleSaveAnnouncement(event) {
    event.preventDefault();
    await updateSiteSettings({
      announcementBar: {
        enabled: announceForm.enabled,
        textAr: announceForm.textAr.trim(),
        textEn: announceForm.textEn.trim()
      }
    });
    setStatusMsg('تم حفظ إعدادات الشريط الإعلاني العلوي.');
  }

  async function handleSaveContact(event) {
    event.preventDefault();
    const cleanWa = String(contactForm.whatsapp || '').replace(/[^\d]/g, '');
    const normalizedWa = cleanWa.startsWith('01') && cleanWa.length === 11 ? `2${cleanWa}` : cleanWa;
    await updateSiteSettings({
      email: contactForm.email.trim(),
      phone: contactForm.phone.trim(),
      whatsapp: normalizedWa
    });
    setStatusMsg('تم حفظ بيانات التواصل ورقم الواتساب بنجاح.');
  }

  async function toggleHeaderFlag(key, val) {
    await updateSiteSettings({ headerSettings: { [key]: val } });
    setStatusMsg('تم تحديث إعدادات الهيدر.');
  }

  async function toggleHomeFlag(key, val) {
    await updateSiteSettings({ homepageSettings: { [key]: val } });
    setStatusMsg('تم تحديث أقسام الصفحة الرئيسية.');
  }

  async function toggleFooterFlag(key, val) {
    await updateSiteSettings({ footerLinks: { [key]: val } });
    setStatusMsg('تم تحديث روابط الفوتر.');
  }

  async function handleAddExploreCategory(event) {
    event.preventDefault();
    if (!newCat.labelAr.trim()) return;
    const current = Array.isArray(siteSettings?.headerSettings?.exploreCategories)
      ? siteSettings.headerSettings.exploreCategories
      : [];
    const next = [
      ...current,
      {
        id: `cat-${Date.now()}`,
        labelAr: newCat.labelAr.trim(),
        labelEn: newCat.labelEn.trim() || newCat.labelAr.trim(),
        slug: newCat.slug.trim() || newCat.labelAr.trim()
      }
    ];
    await updateSiteSettings({ headerSettings: { exploreCategories: next } });
    setNewCat({ labelAr: '', labelEn: '', slug: '' });
    setStatusMsg('تمت إضافة التصنيف إلى قائمة استكشاف وشريط التصنيفات.');
  }

  async function handleRemoveExploreCategory(id) {
    const current = siteSettings?.headerSettings?.exploreCategories || [];
    await updateSiteSettings({
      headerSettings: { exploreCategories: current.filter((c) => c.id !== id) }
    });
    setStatusMsg('تم حذف التصنيف.');
  }

  async function handleIssueCertificate(event) {
    event.preventDefault();
    if (!certForm.student_name.trim() || !certForm.course_title.trim()) return;
    setErrorMsg('');
    const { error } = await supabase.from('certificates').insert({
      certificate_code: certForm.certificate_code.trim(),
      student_name: certForm.student_name.trim(),
      course_title: certForm.course_title.trim(),
      status: 'valid'
    });
    if (error) {
      setErrorMsg(`رفض الخادم إصدار الشهادة: ${error.message}`);
      return;
    }
    setCertForm({
      certificate_code: `MONT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      student_name: '',
      course_title: ''
    });
    setStatusMsg('تم إصدار الشهادة وحفظها برمز تحقق فريد.');
    await loadInboxAndCerts();
  }

  const headerCfg = siteSettings?.headerSettings || {};
  const homeCfg = siteSettings?.homepageSettings || {};
  const footerCfg = siteSettings?.footerLinks || {};
  const imgs = siteSettings?.images || {};
  const activePreset = siteSettings?.brand?.themePreset || 'natural_montessori';
  const activeMode = siteSettings?.brand?.colorMode || 'light';

  return (
    <div className="admin-section-card">
      <div className="admin-toolbar">
        <div>
          <h2 style={{ margin: '0 0 0.25rem' }}>منشئ الموقع وعناصر المنصة والثيمات</h2>
          <p className="admin-article-meta" style={{ margin: 0 }}>
            تحكم في الثيمات الـ 4، الوضع الليلي، أقسام الصفحة الرئيسية، الصور، الشريط الإعلاني، وواتساب.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            ← العودة للصفحة السابقة
          </button>

          <select
            className="search-input"
            style={{ maxWidth: '300px', fontWeight: 700 }}
            value={section}
            onChange={(e) => {
              setSection(e.target.value);
              setStatusMsg('');
              setErrorMsg('');
            }}
          >
            <option value="theme">1. الثيمات الـ 4 والوضع الليلي والألوان</option>
            <option value="header">2. الشريط الإعلاني والهيدر والتصنيفات</option>
            <option value="homepage">3. منشئ أقسام الصفحة الرئيسية والصور</option>
            <option value="footer_contact">4. واتساب وبيانات التواصل وروابط الفوتر</option>
            <option value="inbox_certs">5. الشهادات ورسائل التواصل والمحاضرين</option>
          </select>
        </div>
      </div>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {statusMsg && (
        <div className="admin-feedback-banner">
          <span>{statusMsg}</span>
          <button type="button" className="table-action-btn" onClick={() => setStatusMsg('')}>
            ✕
          </button>
        </div>
      )}

      {section === 'theme' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <strong>وضع الإضاءة:</strong>
            <button
              type="button"
              className={activeMode === 'light' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => toggleColorMode('light')}
            >
              ☀️ الوضع الفاتح (Light)
            </button>
            <button
              type="button"
              className={activeMode === 'dark' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => toggleColorMode('dark')}
            >
              🌙 الوضع الليلي (Dark)
            </button>
          </div>

          <div className="editor-grid-2">
            {Object.values(THEME_PRESETS).map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <div
                  key={preset.id}
                  className="admin-stat-card"
                  style={{
                    borderColor: isActive ? preset.primaryColor : undefined,
                    boxShadow: isActive ? `0 0 0 2px ${preset.primaryLight}` : undefined
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.65rem' }}>
                    <span style={{ width: 24, height: 24, borderRadius: 6, background: preset.primaryColor, display: 'inline-block' }} />
                    <span style={{ width: 24, height: 24, borderRadius: 6, background: preset.secondarySage, display: 'inline-block' }} />
                    <span style={{ width: 24, height: 24, borderRadius: 6, background: preset.accentColor, display: 'inline-block' }} />
                    <span style={{ width: 24, height: 24, borderRadius: 6, background: preset.pageBg, border: '1px solid #ccc', display: 'inline-block' }} />
                  </div>
                  <strong style={{ display: 'block', marginBottom: '0.6rem' }}>{preset.labelAr}</strong>
                  <button
                    type="button"
                    className={isActive ? 'btn-primary' : 'btn-secondary'}
                    style={{ width: '100%' }}
                    onClick={() => applyThemePreset(preset.id)}
                  >
                    {isActive ? '✓ الثيم المفعّل حالياً' : 'تطبيق هذا الثيم'}
                  </button>
                </div>
              );
            })}
          </div>

          <fieldset className="editor-fieldset">
            <legend>أكواد الألوان الحالية (نسخ الكود أو تعديله)</legend>
            <form onSubmit={handleSaveCustomColors}>
              <div className="editor-grid-2" style={{ marginBottom: '1rem' }}>
                {COLOR_FIELDS.map(({ key, label }) => {
                  const val = customColors[key] || '#355E4B';
                  return (
                    <div key={key} className="form-group">
                      <label>{label}</label>
                      <div className="color-token-row">
                        <input
                          type="color"
                          value={/^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#355E4B'}
                          onChange={(e) => setCustomColors((p) => ({ ...p, [key]: e.target.value }))}
                          className="color-swatch-input"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          className="search-input"
                          value={val}
                          onChange={(e) => setCustomColors((p) => ({ ...p, [key]: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ whiteSpace: 'nowrap', padding: '0.5rem 0.85rem' }}
                          onClick={() => handleCopyHex(key, val)}
                        >
                          {copiedKey === key ? 'تم النسخ ✓' : 'نسخ'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button type="submit" className="btn-primary">حفظ أكواد الألوان المخصصة</button>
            </form>
          </fieldset>
        </div>
      )}

      {section === 'header' && (
        <div>
          <fieldset className="editor-fieldset">
            <legend>الشريط الإعلاني العلوي</legend>
            <form onSubmit={handleSaveAnnouncement}>
              <label className="checkbox-row" style={{ marginBottom: '0.75rem' }}>
                <input
                  type="checkbox"
                  checked={announceForm.enabled}
                  onChange={(e) => setAnnounceForm((p) => ({ ...p, enabled: e.target.checked }))}
                />
                <span>إظهار الشريط الإعلاني أعلى المنصة</span>
              </label>
              <div className="editor-grid-2">
                <div className="form-group">
                  <label>نص الإعلان بالعربية</label>
                  <input
                    type="text"
                    className="search-input"
                    value={announceForm.textAr}
                    onChange={(e) => setAnnounceForm((p) => ({ ...p, textAr: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Announcement Text (English)</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="search-input"
                    value={announceForm.textEn}
                    onChange={(e) => setAnnounceForm((p) => ({ ...p, textEn: e.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">حفظ الشريط الإعلاني</button>
            </form>
          </fieldset>

          <fieldset className="editor-fieldset">
            <legend>عناصر شريط التنقل العلوي</legend>
            <div className="editor-checks-grid">
              <label className="checkbox-row">
                <input type="checkbox" checked={headerCfg.showExploreMenu !== false} onChange={(e) => toggleHeaderFlag('showExploreMenu', e.target.checked)} />
                <span>إظهار قائمة "استكشاف"</span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={headerCfg.showSearchBar !== false} onChange={(e) => toggleHeaderFlag('showSearchBar', e.target.checked)} />
                <span>إظهار مربع البحث</span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={headerCfg.showLanguageToggle !== false} onChange={(e) => toggleHeaderFlag('showLanguageToggle', e.target.checked)} />
                <span>إظهار زر تبديل اللغة (عربي / EN)</span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={headerCfg.showThemeModeToggle !== false} onChange={(e) => toggleHeaderFlag('showThemeModeToggle', e.target.checked)} />
                <span>إظهار زر الوضع الليلي (🌙 / ☀️)</span>
              </label>
            </div>
          </fieldset>

          <fieldset className="editor-fieldset">
            <legend>تصنيفات قائمة "استكشاف" وشريط التصنيفات</legend>
            <form onSubmit={handleAddExploreCategory} className="editor-grid-4" style={{ marginBottom: '1rem' }}>
              <input type="text" className="search-input" placeholder="الاسم بالعربية" value={newCat.labelAr} onChange={(e) => setNewCat((p) => ({ ...p, labelAr: e.target.value }))} required />
              <input type="text" dir="ltr" className="search-input" placeholder="English Label" value={newCat.labelEn} onChange={(e) => setNewCat((p) => ({ ...p, labelEn: e.target.value }))} />
              <input type="text" className="search-input" placeholder="اسم التصنيف للفلترة" value={newCat.slug} onChange={(e) => setNewCat((p) => ({ ...p, slug: e.target.value }))} />
              <button type="submit" className="btn-primary">+ إضافة تصنيف</button>
            </form>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {(headerCfg.exploreCategories || []).map((c) => (
                <span key={c.id} className="nav-user-chip">
                  <span>{c.labelAr}</span>
                  <button type="button" className="table-action-btn danger" style={{ padding: '0.1rem 0.4rem' }} onClick={() => handleRemoveExploreCategory(c.id)}>✕</button>
                </span>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {section === 'homepage' && (
        <div>
          <fieldset className="editor-fieldset">
            <legend>منشئ أقسام الصفحة الرئيسية (إظهار / إخفاء فوري)</legend>
            <div className="editor-checks-grid">
              {[
                ['showCategoryStrip', 'شريط التصنيفات الثانوي'],
                ['showHero', 'قسم الترحيب العلوي (Hero)'],
                ['showTrustStats', 'شريط الإحصائيات الموثّقة'],
                ['showFeaturedCategories', 'قسم التصنيفات التعليمية'],
                ['showCourseFilters', 'شريط البحث وفلاتر الكورسات'],
                ['showLearningPaths', 'قسم المسارات التعليمية'],
                ['showFeaturedInstructors', 'قسم المدربون المميزون'],
                ['showWhyChooseUs', 'قسم لماذا تختار منصتنا؟'],
                ['showCertificatesSection', 'قسم الشهادات والتحقق'],
                ['showFaqSection', 'قسم الأسئلة الشائعة'],
                ['showNewsletter', 'قسم النشرة البريدية']
              ].map(([key, label]) => (
                <label key={key} className="checkbox-row">
                  <input type="checkbox" checked={homeCfg[key] !== false} onChange={(e) => toggleHomeFlag(key, e.target.checked)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="editor-fieldset">
            <legend>روابط صور المنصة (يمكنك وضع رابط صورة من مكتبة الوسائط)</legend>
            <div className="editor-grid-2">
              <div className="form-group">
                <label>صورة البانر الرئيسي (Hero)</label>
                <input type="url" dir="ltr" className="search-input" placeholder="https://..." value={imgs.heroBannerUrl || ''} onChange={(e) => updateSiteSettings({ images: { heroBannerUrl: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>صورة نموذج الشهادة</label>
                <input type="url" dir="ltr" className="search-input" placeholder="https://..." value={imgs.certificatePreviewUrl || ''} onChange={(e) => updateSiteSettings({ images: { certificatePreviewUrl: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>صورة صفحة نبذة عن الكورسات</label>
                <input type="url" dir="ltr" className="search-input" placeholder="https://..." value={imgs.aboutCoursesImageUrl || ''} onChange={(e) => updateSiteSettings({ images: { aboutCoursesImageUrl: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>صورة صفحة تواصل معنا</label>
                <input type="url" dir="ltr" className="search-input" placeholder="https://..." value={imgs.contactBannerUrl || ''} onChange={(e) => updateSiteSettings({ images: { contactBannerUrl: e.target.value } })} />
              </div>
            </div>
          </fieldset>
        </div>
      )}

      {section === 'footer_contact' && (
        <div>
          <fieldset className="editor-fieldset">
            <legend>رقم الواتساب وبيانات التواصل الرسمية</legend>
            <form onSubmit={handleSaveContact}>
              <div className="editor-grid-2">
                <div className="form-group">
                  <label>رقم الواتساب (يظهر الزر العائم تلقائياً عند إدخاله)</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="search-input"
                    placeholder="201027327095"
                    value={contactForm.whatsapp}
                    onChange={(e) => setContactForm((p) => ({ ...p, whatsapp: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>رقم الهاتف للعرض</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="search-input"
                    placeholder="+20 102 732 7095"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>البريد الإلكتروني الرسمي</label>
                <input
                  type="email"
                  dir="ltr"
                  className="search-input"
                  value={contactForm.email}
                  onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn-primary">حفظ بيانات التواصل وواتساب</button>
            </form>
          </fieldset>

          <fieldset className="editor-fieldset">
            <legend>تفعيل/إخفاء روابط الفوتر الـ 8</legend>
            <div className="editor-checks-grid">
              {[
                ['showAboutCourses', 'نبذة عن الكورسات'],
                ['showCertificateGuide', 'كيفية الحصول على الشهادة'],
                ['showVerifyCertificate', 'تحقق من صحة الشهادة'],
                ['showJoinInstructor', 'انضم إلينا كمحاضر'],
                ['showFaq', 'الأسئلة الشائعة'],
                ['showTerms', 'شروط الاستخدام'],
                ['showPrivacy', 'سياسة الخصوصية'],
                ['showContact', 'تواصل معنا']
              ].map(([key, label]) => (
                <label key={key} className="checkbox-row">
                  <input type="checkbox" checked={footerCfg[key] !== false} onChange={(e) => toggleFooterFlag(key, e.target.checked)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {section === 'inbox_certs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <fieldset className="editor-fieldset">
            <legend>+ إصدار شهادة إتمام جديدة</legend>
            <form onSubmit={handleIssueCertificate} className="editor-grid-4">
              <input type="text" dir="ltr" className="search-input" value={certForm.certificate_code} onChange={(e) => setCertForm((p) => ({ ...p, certificate_code: e.target.value }))} required />
              <input type="text" className="search-input" placeholder="اسم الطالب" value={certForm.student_name} onChange={(e) => setCertForm((p) => ({ ...p, student_name: e.target.value }))} required />
              <input type="text" className="search-input" placeholder="اسم الكورس" value={certForm.course_title} onChange={(e) => setCertForm((p) => ({ ...p, course_title: e.target.value }))} required />
              <button type="submit" className="btn-primary">إصدار الشهادة</button>
            </form>
            <p className="admin-article-meta" style={{ marginTop: '0.6rem', marginBottom: 0 }}>الشهادات الصادرة: {certs.length}</p>
          </fieldset>

          <div>
            <h3>رسائل تواصل معنا ({messages.length})</h3>
            {messages.length === 0 ? (
              <p className="admin-article-meta">لا توجد رسائل واردة بعد.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>المرسل</th>
                      <th>البريد</th>
                      <th>الموضوع والرسالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.sender_name}</strong></td>
                        <td dir="ltr">{m.sender_email}</td>
                        <td><strong>{m.subject}</strong> — {m.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <h3>طلبات الانضمام كمحاضر ({apps.length})</h3>
            {apps.length === 0 ? (
              <p className="admin-article-meta">لا توجد طلبات انضمام بعد.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>الاسم</th>
                      <th>البريد</th>
                      <th>التخصص</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apps.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.full_name}</strong></td>
                        <td dir="ltr">{a.email}</td>
                        <td>{a.specialty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    
      <JourneyAndCouponsControls />
    </div>
  );
}
