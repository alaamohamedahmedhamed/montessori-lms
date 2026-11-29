export const SETTINGS_STORAGE_KEY = 'montessori_platform_settings_v1';
export const LANG_STORAGE_KEY = 'montessori_lang';

export const THEME_PRESETS = {
  natural_montessori: {
    id: 'natural_montessori',
    name: 'المنتسوري الطبيعي الدافئ',
    defaultMode: 'light',
    tokens: {
      '--bg-page': '#FAF8F1',
      '--bg-surface': '#FFFFFF',
      '--bg-cream': '#F2EDE1',
      '--bg-beige': '#DCCDB7',
      '--bg-soft': '#F2EDE1',
      '--primary-sage': '#355E4B',
      '--primary-sage-dark': '#244638',
      '--secondary-sage': '#8FAF9A',
      '--primary-sage-light': '#EAF1E9',
      '--accent-wood': '#C77B5A',
      '--accent-wood-dark': '#A86143',
      '--text-main': '#26342D',
      '--text-muted': '#718076',
      '--border-subtle': '#E2E6DC',
      '--btn-primary-text': '#FFFFFF',
    },
    darkTokens: {
      '--bg-page': '#121A16',
      '--bg-surface': '#1A2620',
      '--bg-cream': '#22312A',
      '--bg-beige': '#2B3D34',
      '--bg-soft': '#22312A',
      '--primary-sage': '#4A7C64',
      '--primary-sage-dark': '#244638',
      '--secondary-sage': '#8FAF9A',
      '--primary-sage-light': '#1E3027',
      '--accent-wood': '#C77B5A',
      '--accent-wood-dark': '#A86143',
      '--text-main': '#E8EFEA',
      '--text-muted': '#9FB0A5',
      '--border-subtle': '#2E4037',
      '--btn-primary-text': '#FFFFFF',
    },
  },
  dark_gold_courssat: {
    id: 'dark_gold_courssat',
    name: 'الثيم الداكن الذهبي (Courssat Style)',
    defaultMode: 'light',
    tokens: {
      '--bg-primary': '#FAF7F2',
      '--bg-secondary': '#FFFFFF',
      '--bg-elevated': '#F1ECE1',
      '--header-bg': '#FFFFFF',
      '--text-primary': '#1F2937',
      '--text-secondary': '#4B5563',
      '--accent-primary': '#355E4B',
      '--accent-gold': '#C98A2C',
      '--border-color': 'rgba(31, 41, 55, 0.14)',
    },
    darkTokens: {
      '--bg-primary': '#131618',
      '--bg-secondary': '#1F2428',
      '--bg-elevated': '#2A3035',
      '--header-bg': '#24272A',
      '--text-primary': '#F3F4F6',
      '--text-secondary': '#B0B6BD',
      '--accent-primary': '#355E4B',
      '--accent-gold': '#F5A623',
      '--border-color': 'rgba(255, 255, 255, 0.14)',
    },
  },
  professional_blue: {
    id: 'professional_blue',
    name: 'الأزرق الأكاديمي الاحترافي',
    defaultMode: 'light',
    tokens: {
      '--bg-primary': '#F4F7FB',
      '--bg-secondary': '#FFFFFF',
      '--bg-elevated': '#E9EFF7',
      '--header-bg': '#FFFFFF',
      '--text-primary': '#102A43',
      '--text-secondary': '#486581',
      '--accent-primary': '#0D4C8F',
      '--accent-gold': '#E6A100',
      '--border-color': 'rgba(16, 42, 67, 0.12)',
    },
  },
  modern_turquoise: {
    id: 'modern_turquoise',
    name: 'الفيروزي الحديث',
    defaultMode: 'light',
    tokens: {
      '--bg-primary': '#F2F9F9',
      '--bg-secondary': '#FFFFFF',
      '--bg-elevated': '#E3F2F2',
      '--header-bg': '#FFFFFF',
      '--text-primary': '#123435',
      '--text-secondary': '#4F6F70',
      '--accent-primary': '#0E7C7B',
      '--accent-gold': '#E09F3E',
      '--border-color': 'rgba(18, 52, 53, 0.12)',
    },
  },
  warm_earth: {
    id: 'warm_earth',
    name: 'الألوان الترابية الدافئة',
    defaultMode: 'light',
    tokens: {
      '--bg-primary': '#F8F3EE',
      '--bg-secondary': '#FFFDFB',
      '--bg-elevated': '#EFE4D8',
      '--header-bg': '#FFFFFF',
      '--text-primary': '#2E2019',
      '--text-secondary': '#6E5A4F',
      '--accent-primary': '#8C4A27',
      '--accent-gold': '#D49A3A',
      '--border-color': 'rgba(46, 32, 25, 0.12)',
    },
  },
};

export const NAV_CATEGORIES = [
  { id: 'courses', label: 'أحدث الكورسات التدريبية', labelEn: 'Latest Training Courses', href: '/#courses' },
  { id: 'paths', label: 'المسارات التعليمية', labelEn: 'Learning Paths', href: '/#paths' },
  { id: 'articles', label: 'مدونة منتسوري', labelEn: 'Montessori Blog', href: '/#articles' },
  { id: 'instructors', label: 'المدربون المميزون', labelEn: 'Featured Instructors', href: '/#instructors' },
  { id: 'certificates', label: 'الشهادات المعتمدة', labelEn: 'Verified Certificates', href: '/#certificates' },
  { id: 'why-us', label: 'لماذا تختار منصتنا؟', labelEn: 'Why Choose Us', href: '/#why-us' },
  { id: 'footer-contact', label: 'الدعم والتواصل', labelEn: 'Support & Contact', href: '/#footer-contact' },
];

export const HERO_DEFAULT_SLIDES = [
  {
    id: 'slide-1',
    image: '/images/hero-montessori.jpg',
    badge: 'التعليم التفاعلي الحديث',
    badgeEn: 'Modern Interactive Learning',
    title: 'بيئة منتسوري متكاملة لتأهيل المعلمات والمربين',
    titleEn: 'Complete Montessori Environment for Teacher & Educator Training',
    caption: 'تطبيق عملي لأدوات منتسوري في الفصول والمنزل',
    captionEn: 'Hands-on practice of Montessori materials at school and home',
  },
  {
    id: 'slide-2',
    image: '/images/cat-early-childhood.jpg',
    badge: 'الطفولة المبكرة',
    badgeEn: 'Early Childhood',
    title: 'تنمية مهارات الطفل الحسية والحركية بثقة',
    titleEn: 'Developing Sensory & Motor Skills with Confidence',
    caption: 'مناهج مصممة وفق أحدث معايير الطفولة المبكرة',
    captionEn: 'Curricula built on modern early childhood standards',
  },
  {
    id: 'slide-3',
    image: '/images/course-teacher-training.jpg',
    badge: 'إعداد المعلمات',
    badgeEn: 'Teacher Preparation',
    title: 'دبلومات احترافية بإشراف نخبة من المدربين',
    titleEn: 'Professional Diplomas Led by Top Educators',
    caption: 'شهادات معتمدة وخطط تطبيقية جاهزة للفصل',
    captionEn: 'Verified certificates and classroom-ready action plans',
  },
  {
    id: 'slide-4',
    image: '/images/course-nursery-mgmt.jpg',
    badge: 'إدارة الحضانات',
    badgeEn: 'Nursery Management',
    title: 'تأسيس وإدارة رياض الأطفال والحضانات باحترافية',
    titleEn: 'Founding & Managing Modern Nurseries Professionally',
    caption: 'أنظمة تشغيل وتقييم جودة متكاملة',
    captionEn: 'Complete operations & quality evaluation frameworks',
  },
];

export const DEFAULT_JOURNEY_CONTROLS = {
  showVideoPreview: true,
  showAddToCart: true,
  showSocialProof: true,
  enableCouponBox: true,
  enableCardPayment: true,
  enableVodafoneInstapay: true,
  enableFawry: true,
  enablePaymentReceiptUpload: true,
  showWhatsappReceiptNote: true,
  showProgressAndCertificate: true,
  enableMobileStickyBar: true,
};

export const UI_TEXT = {
  ar: {
    brandName: 'منصة منتسوري',
    tagline: 'منصة التعليم والتدريب التربوي',
    home: 'الرئيسية',
    categories: 'التصنيفات ▾',
    about: 'من نحن',
    searchPlaceholder: 'بحث في منصة منتسوري...',
    subscribeNow: '✨ اشترك الآن',
    login: 'تسجيل الدخول',
    logout: 'خروج',
    adminPanel: 'لوحة الإدارة',
    instructorPanel: 'لوحة المدرب',
    studentPanel: 'لوحة الطالب',
    heroBadge: 'منصة تعليمية وتدريبية متخصصة',
    heroTitle: 'تعلّم منهج منتسوري باحترافية… وابنِ مستقبلك التربوي',
    heroSubtitle:
      'كورسات تطبيقية، مسارات تأهيل معتمدة، ومدونة تربوية متخصصة بإشراف نخبة من المدربين في العالم العربي.',
    heroCta: '✨ اشترك الآن',
    heroSecondaryCta: 'تصفح المسارات',
    coursesTitle: 'أحدث الكورسات التدريبية',
    coursesSubtitle: 'برامج تدريبية عملية مصممة للمعلمات وأولياء الأمور ومديري الحضانات',
    articlesTitle: 'أحدث المقالات',
    viewAllArticles: 'عرض جميع المقالات',
    pathsTitle: 'المسارات التعليمية المتكاملة',
    pathsSubtitle: 'خطة دراسية متسلسلة تأخذك من الأساسيات حتى الاحتراف والاعتماد',
    startPath: 'ابدأ المسار الآن',
    instructorsTitle: 'المدربون المميزون',
    instructorsSubtitle: 'نخبة من خبراء التدريب التربوي وإدارة الحضانات في العالم العربي',
    certBadge: 'شهادة إتمام معتمدة',
    certTitle: 'احصل على شهادة معتمدة بعد إتمام المسار',
    certSubtitle:
      'عند إكمالك الدروس المتسلسلة واجتياز التقييمات، تحصل على شهادة إتمام رسمية يمكن لأي جهة التأكد من صحتها فوراً.',
    certCta: '✨ اشترك الآن وابدأ رحلتك',
    certVerify: 'تحقق من صحة الشهادة',
    certHowTo: 'كيفية الحصول على الشهادة',
    certHowToSteps: [
      'سجّل في الكورس أو المسار التعليمي المناسب لك.',
      'أكمل جميع الدروس واجتز التقييمات بنسبة النجاح المطلوبة.',
      'تُصدر شهادتك تلقائياً برمز تحقق فريد في لوحة الطالب مع إمكانية طباعتها PDF.',
    ],
    certIssuer: 'منصة منتسوري التعليمية',
    certSeal: '🏅 معتمد',
    certLabel: 'شهادة إتمام برنامج تدريبي',
    certRecipient: 'تُمنح للمتدرب المتميز',
    certProgram: 'دبلومة إعداد معلمات منتسوري والطفولة المبكرة',
    certSupervisorLabel: 'المدربة المشرفة',
    certCodeLabel: 'رمز التحقق',
    whyTitle: 'لماذا تختار منصتنا؟',
    openTicket: 'افتح تذكرة دعم',
    rights: 'جميع الحقوق محفوظة',
    notFoundTitle: 'الصفحة غير موجودة',
    notFoundDesc: 'الرابط الذي فتحته غير متاح. يمكنك العودة للرئيسية أو تصفح مكتبة المقالات.',
    backHome: 'العودة للرئيسية',
    browseArticles: 'تصفح المقالات',
    footerAbout:
      'منصة عربية متخصصة في تأهيل معلمات منتسوري، وتطوير مهارات التربية الحديثة، وإدارة الحضانات ورياض الأطفال.',
  },
  en: {
    brandName: 'Montessori Platform',
    tagline: 'Specialized Educational & Training Platform',
    home: 'Home',
    categories: 'Categories ▾',
    about: 'About Us',
    searchPlaceholder: 'Search Montessori Platform...',
    subscribeNow: '✨ Subscribe Now',
    login: 'Sign In',
    logout: 'Sign Out',
    adminPanel: 'Admin Panel',
    instructorPanel: 'Instructor Hub',
    studentPanel: 'Student Dashboard',
    heroBadge: 'Specialized Educational & Training Platform',
    heroTitle: 'Master Montessori Professionally… and Build Your Teaching Career',
    heroSubtitle:
      'Hands-on courses, accredited learning tracks, and a specialized educational blog led by top Arab educators.',
    heroCta: '✨ Subscribe & Unlock Courses',
    heroSecondaryCta: 'Browse Paths',
    coursesTitle: 'Latest Training Courses',
    coursesSubtitle: 'Practical training programs designed for teachers, parents, and nursery leaders',
    articlesTitle: 'Latest Articles',
    viewAllArticles: 'View All Articles',
    pathsTitle: 'Integrated Learning Paths',
    pathsSubtitle: 'Structured step-by-step tracks from fundamentals to certification',
    startPath: 'Start Track Now',
    instructorsTitle: 'Featured Instructors',
    instructorsSubtitle: 'Top experts in Montessori teacher training and nursery management',
    certBadge: 'Verified Completion Certificate',
    certTitle: 'Earn a Verified Certificate Upon Completing Your Path',
    certSubtitle:
      'Once you complete all sequential lessons and pass the assessments, you receive an official certificate verifiable anytime.',
    certCta: '✨ Subscribe & Start Now',
    certVerify: 'Verify Certificate',
    certHowTo: 'How to Earn It',
    certHowToSteps: [
      'Enroll in your chosen course or learning path.',
      'Complete all lessons and pass the required assessments.',
      'Your certificate is issued automatically with a unique verification code and PDF export.',
    ],
    certIssuer: 'Montessori Educational Platform',
    certSeal: '🏅 Verified',
    certLabel: 'Certificate of Completion',
    certRecipient: 'Awarded to Distinguished Learner',
    certProgram: 'Montessori Teacher Preparation & Early Childhood Diploma',
    certSupervisorLabel: 'Lead Instructor',
    certCodeLabel: 'Verification Code',
    whyTitle: 'Why Choose Montessori Platform?',
    openTicket: 'Open Support Ticket',
    rights: 'All rights reserved',
    notFoundTitle: 'Page Not Found',
    notFoundDesc: 'The requested page is unavailable. Return to the home page or explore articles.',
    backHome: 'Back to Home',
    browseArticles: 'Browse Articles',
    footerAbout:
      'An educational platform dedicated to Montessori teacher training, modern parenting skills, and nursery management.',
  },
};

export function getUiText(lang = 'ar') {
  return UI_TEXT[lang === 'en' ? 'en' : 'ar'];
}

let spotlightTimer = null;
export function jumpToSectionWith3D(sectionId) {
  if (typeof document === 'undefined' || !sectionId) return false;
  const target = document.getElementById(sectionId);
  if (!target) return false;

  document.querySelectorAll('.section-spotlight-3d').forEach((el) => {
    el.classList.remove('section-spotlight-3d');
  });

  const rect = target.getBoundingClientRect();
  const headerOffset = 108;
  const vh = window.innerHeight || 800;
  const scrollTop =
    rect.height < vh - headerOffset - 40
      ? rect.top + window.scrollY - Math.max(headerOffset, (vh - rect.height) / 2)
      : rect.top + window.scrollY - headerOffset;

  window.scrollTo({ top: Math.max(0, scrollTop), behavior: 'smooth' });
  target.classList.add('section-spotlight-3d');
  if (spotlightTimer) clearTimeout(spotlightTimer);
  spotlightTimer = setTimeout(() => {
    target.classList.remove('section-spotlight-3d');
  }, 3000);

  return true;
}

export const DEFAULT_SITE_SETTINGS = {
  themePreset: 'natural_montessori',
  colorMode: 'light',
  language: 'ar',
  siteName: UI_TEXT.ar.brandName,
  tagline: UI_TEXT.ar.tagline,
  brandName: UI_TEXT.ar.brandName,
  brandTagline: UI_TEXT.ar.tagline,
  announcementEnabled: false,
  announcementText: '🎉 دفعة جديدة متاحة الآن في دبلومة منتسوري الشاملة — سجل اليوم!',
  announcementLink: '/#courses',
  heroBadge: UI_TEXT.ar.heroBadge,
  heroTitle: UI_TEXT.ar.heroTitle,
  heroSubtitle: UI_TEXT.ar.heroSubtitle,
  heroCtaText: UI_TEXT.ar.heroCta,
  heroSecondaryCtaText: UI_TEXT.ar.heroSecondaryCta,
  heroSlides: HERO_DEFAULT_SLIDES,
  coursesTitle: UI_TEXT.ar.coursesTitle,
  coursesSubtitle: UI_TEXT.ar.coursesSubtitle,
  pathsTitle: UI_TEXT.ar.pathsTitle,
  pathsSubtitle: UI_TEXT.ar.pathsSubtitle,
  articlesTitle: UI_TEXT.ar.articlesTitle,
  instructorsTitle: UI_TEXT.ar.instructorsTitle,
  instructorsSubtitle: UI_TEXT.ar.instructorsSubtitle,
  certificateBadge: UI_TEXT.ar.certBadge,
  certificateTitle: UI_TEXT.ar.certTitle,
  certificateSubtitle: UI_TEXT.ar.certSubtitle,
  whyChooseTitle: UI_TEXT.ar.whyTitle,
  whatsappNumber: '201027327095',
  whatsappDisplay: '01027327095',
  phoneDisplay: '+20 102 732 7095',
  supportEmail: 'info@montessori.com',
  footerAbout: UI_TEXT.ar.footerAbout,
  sectionsVisibility: {
    hero: true,
    courses: true,
    learningPaths: true,
    articles: true,
    instructors: true,
    reviews: true,
    certificates: true,
    whyChooseUs: true,
    newsletter: true,
  },
  journeyControls: DEFAULT_JOURNEY_CONTROLS,
};

export const siteConfig = {
  ...DEFAULT_SITE_SETTINGS,
  platformName: DEFAULT_SITE_SETTINGS.brandName,
  phone: DEFAULT_SITE_SETTINGS.phoneDisplay,
  email: DEFAULT_SITE_SETTINGS.supportEmail,
  whatsapp: DEFAULT_SITE_SETTINGS.whatsappNumber,
  navCategories: NAV_CATEGORIES,
  themePresets: THEME_PRESETS,
  defaultImages: {
    hero: '/images/hero-montessori.jpg',
    montessori: '/images/cat-montessori.jpg',
    earlyChildhood: '/images/cat-early-childhood.jpg',
    teacherTraining: '/images/course-teacher-training.jpg',
    nurseryMgmt: '/images/course-nursery-mgmt.jpg',
  },
};

export function getSiteSettings() {
  try {
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SITE_SETTINGS,
        language: savedLang === 'en' ? 'en' : DEFAULT_SITE_SETTINGS.language,
      };
    }
    const parsed = JSON.parse(raw);
    const resolvedLang = savedLang === 'en' || savedLang === 'ar' ? savedLang : parsed?.language || 'ar';
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
      language: resolvedLang,
      colorMode: parsed?.colorMode === 'dark' ? 'dark' : 'light',
      sectionsVisibility: {
        ...DEFAULT_SITE_SETTINGS.sectionsVisibility,
        ...(parsed?.sectionsVisibility || {}),
      },
      journeyControls: {
        ...DEFAULT_JOURNEY_CONTROLS,
        ...(parsed?.journeyControls || {}),
      },
      heroSlides:
        Array.isArray(parsed?.heroSlides) && parsed.heroSlides.length > 0
          ? parsed.heroSlides
          : DEFAULT_SITE_SETTINGS.heroSlides,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function getJourneyControls() {
  return getSiteSettings().journeyControls || DEFAULT_JOURNEY_CONTROLS;
}

export function saveSiteSettings(nextSettings) {
  try {
    const incoming = arguments[0] || {};
    const prevId = JSON.parse(localStorage.getItem('montessori_platform_identity_v1') || '{}');
    if (incoming.brandName) prevId.platformName = incoming.brandName;
    if (incoming.supportEmail) prevId.officialEmail = incoming.supportEmail;
    localStorage.setItem('montessori_platform_identity_v1', JSON.stringify(prevId));
    if (typeof document !== 'undefined' && incoming.brandName) {
      try { const _savedId = JSON.parse(localStorage.getItem('montessori_platform_identity_v1') || '{}'); const _n = _savedId.name || incoming.brandName; const _t = _savedId.tagline || incoming.tagline || 'منصة تعليمية وتدريبية'; document.title = _t ? (_n + ' | ' + _t) : _n; } catch { document.title = incoming.brandName + ' | منصة تعليمية وتدريبية'; }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('montessori:identity-updated', { detail: prevId }));
    }
  } catch {}
  try {
    const normalizedLang = nextSettings?.language === 'en' ? 'en' : 'ar';
    const normalizedMode = nextSettings?.colorMode === 'dark' ? 'dark' : 'light';
    const payload = {
      ...nextSettings,
      language: normalizedLang,
      colorMode: normalizedMode,
    };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
    localStorage.setItem(LANG_STORAGE_KEY, normalizedLang);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('montessori-settings-updated', { detail: payload }));
      window.dispatchEvent(new CustomEvent('montessori:lang-change', { detail: { lang: normalizedLang } }));
    }
  } catch {
    // ignore storage errors
  }
}

export function applyThemeSettings(settings = DEFAULT_SITE_SETTINGS) {
  if (typeof document === 'undefined') return;
  const preset = THEME_PRESETS[settings.themePreset] || THEME_PRESETS.natural_montessori;
  const mode = settings.colorMode === 'dark' ? 'dark' : 'light';
  const lang = settings.language === 'en' ? 'en' : 'ar';
  const root = document.documentElement;
  const body = document.body;

  root.setAttribute('data-theme', preset.id);
  root.setAttribute('data-mode', mode);
  root.setAttribute('data-theme-mode', mode);
  root.setAttribute('data-theme-preset', preset.id);
  root.dir = lang === 'en' ? 'ltr' : 'rtl';
  root.lang = lang;

  if (body) {
    body.dir = lang === 'en' ? 'ltr' : 'rtl';
    body.classList.toggle('theme-light', mode === 'light');
    body.classList.toggle('theme-dark', mode === 'dark');
  }
  root.classList.toggle('theme-light', mode === 'light');
  root.classList.toggle('theme-dark', mode === 'dark');

  const activeTokens =
    mode === 'dark'
      ? preset.darkTokens || THEME_PRESETS.natural_montessori.darkTokens
      : preset.tokens;

  Object.entries(activeTokens || {}).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

export default siteConfig;