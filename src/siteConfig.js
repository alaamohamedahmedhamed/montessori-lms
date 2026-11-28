export const SETTINGS_STORAGE_KEY = 'montessori_platform_settings_v1';

export const THEME_PRESETS = {
  dark_gold_courssat: {
    id: 'dark_gold_courssat',
    name: 'الثيم الداكن الذهبي (Courssat Style)',
    defaultMode: 'dark',
    tokens: {
      '--bg-primary': '#131618',
      '--bg-secondary': '#1F2428',
      '--bg-elevated': '#2A3035',
      '--header-bg': '#24272A',
      '--text-primary': '#F3F4F6',
      '--text-secondary': '#B0B6BD',
      '--accent-primary': '#0D4C8F',
      '--accent-gold': '#F5A623',
      '--border-color': 'rgba(255, 255, 255, 0.14)',
    },
    lightTokens: {
      '--bg-primary': '#FAF7F2',
      '--bg-secondary': '#FFFFFF',
      '--bg-elevated': '#F1ECE1',
      '--header-bg': '#FFFFFF',
      '--text-primary': '#1F2937',
      '--text-secondary': '#4B5563',
      '--accent-primary': '#0D4C8F',
      '--accent-gold': '#C98A2C',
      '--border-color': 'rgba(31, 41, 55, 0.14)',
    },
  },
  natural_montessori: {
    id: 'natural_montessori',
    name: 'المنتسوري الطبيعي الدافئ',
    defaultMode: 'light',
    tokens: {
      '--bg-primary': '#FAF7F2',
      '--bg-secondary': '#FFFFFF',
      '--bg-elevated': '#F1ECE1',
      '--header-bg': '#FFFFFF',
      '--text-primary': '#2D2A26',
      '--text-secondary': '#6B655E',
      '--accent-primary': '#3B6E52',
      '--accent-gold': '#C98A2C',
      '--border-color': 'rgba(45, 42, 38, 0.12)',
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
      '--header-bg': '#0F2942',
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
      '--header-bg': '#0F3D3E',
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
      '--header-bg': '#3E2C23',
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
  { id: 'learning-paths', label: 'المسارات التعليمية', labelEn: 'Learning Paths', href: '/#learning-paths' },
  { id: 'articles', label: 'مدونة منتسوري', labelEn: 'Montessori Blog', href: '/#articles' },
  { id: 'instructors', label: 'المدربون المميزون', labelEn: 'Featured Instructors', href: '/#instructors' },
  { id: 'reviews', label: 'ماذا يقول متدربينا', labelEn: 'Student Reviews', href: '/#reviews' },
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
    heroCta: '✨ اشترك الآن وافتح الكورسات',
    heroSecondaryCta: 'تصفح المسارات',
    pathsTitle: 'المسارات التعليمية المتكاملة',
    pathsSubtitle: 'خطة دراسية متسلسلة تأخذك من الأساسيات حتى الاحتراف والاعتماد',
    startPath: 'ابدأ المسار الآن',
    instructorsTitle: 'المدربون المميزون',
    instructorsSubtitle: 'نخبة من خبراء التدريب التربوي وإدارة الحضانات في العالم العربي',
    coursesLabel: 'برامج تدريبية',
    reviewsTitle: 'ماذا يقول متدربينا عن تجربة التعلم عبر منصة منتسوري',
    reviewsSubtitle: 'تجارب حقيقية لخريجي المنصة من المعلمات وأولياء الأمور',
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
    whySubtitle: 'مزايا تعليمية وتقنية تجعل رحلتك أسهل وأكثر تأثيراً',
    newsletterTitle: 'ابدأ رحلتك التعليمية',
    newsletterSubtitle: 'اشترك في نشرتنا التعليمية وتابع أحدث البرامج والكورسات والمقالات.',
    emailPlaceholder: 'البريد الإلكتروني',
    subscribeBtn: 'اشترك الآن',
    subscribedMsg: '✅ تم اشتراكك بنجاح! ستصلك أحدث الدورات والمقالات قريباً.',
    footerAbout:
      'منصة عربية متخصصة في تأهيل معلمات منتسوري، وتطوير مهارات التربية الحديثة، وإدارة الحضانات ورياض الأطفال.',
    importantLinks: 'روابط مهمة',
    supportContact: 'الدعم والتواصل',
    whatsappLabel: '📱 واتساب مباشر:',
    emailLabel: '✉️ البريد الإلكتروني:',
    openTicket: 'افتح تذكرة دعم',
    rights: 'جميع الحقوق محفوظة',
  },
  en: {
    brandName: 'Montessori Platform',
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
    pathsTitle: 'Integrated Learning Paths',
    pathsSubtitle: 'Structured step-by-step tracks from fundamentals to certification',
    startPath: 'Start Path Now',
    instructorsTitle: 'Featured Instructors',
    instructorsSubtitle: 'Top experts in Montessori teacher training and nursery management',
    coursesLabel: 'Training Programs',
    reviewsTitle: 'What Our Learners Say About Montessori Platform',
    reviewsSubtitle: 'Real feedback from graduates, teachers, and parents',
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
    whyTitle: 'Why Choose Our Platform?',
    whySubtitle: 'Educational and technical advantages designed for real impact',
    newsletterTitle: 'Start Your Learning Journey',
    newsletterSubtitle: 'Subscribe to our newsletter for the latest programs, courses, and articles.',
    emailPlaceholder: 'Email address',
    subscribeBtn: 'Subscribe Now',
    subscribedMsg: '✅ Subscribed successfully! You will receive our latest courses and updates soon.',
    footerAbout:
      'An educational platform dedicated to Montessori teacher training, modern parenting skills, and nursery management.',
    importantLinks: 'Important Links',
    supportContact: 'Support & Contact',
    whatsappLabel: '📱 Direct WhatsApp:',
    emailLabel: '✉️ Email:',
    openTicket: 'Open Support Ticket',
    rights: 'All rights reserved',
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
  let scrollTop;
  if (rect.height < vh - headerOffset - 40) {
    scrollTop = rect.top + window.scrollY - Math.max(headerOffset, (vh - rect.height) / 2);
  } else {
    scrollTop = rect.top + window.scrollY - headerOffset;
  }
  window.scrollTo({ top: Math.max(0, scrollTop), behavior: 'smooth' });

  target.classList.add('section-spotlight-3d');
  if (spotlightTimer) clearTimeout(spotlightTimer);
  spotlightTimer = setTimeout(() => {
    target.classList.remove('section-spotlight-3d');
  }, 3000);

  return true;
}

function normalizeAr(str = '') {
  return str
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

const RAW_AR_TO_EN = {
  'أحدث الكورسات': 'Latest Courses',
  'أحدث الكورسات التدريبية': 'Latest Training Courses',
  'أحدث المقالات': 'Montessori Blog',
  'أحدث المقالات التربوية': 'Montessori Blog',
  'مدونة منتسوري': 'Montessori Blog',
  'اكتشف أحدث المقالات والأفكار والنصائح الملهمة في عالم المنتسوري والتعليم المبكر!':
    'Discover the latest articles, ideas, and inspiring tips in Montessori and early childhood!',
  'عرض جميع المقالات': 'View All Articles',
  'اقرأ المقال كاملاً': 'Read Full Article',
  '← اقرأ المقال كاملاً': 'Read Full Article →',
  'اقرأ المقال كاملاً ←': 'Read Full Article →',
  'اقرأ المزيد': 'Read More',
  'تفاصيل الكورس': 'Course Details',
  'مجاني': 'Free',
  'كل التصنيفات': 'All Categories',
  'كل المستويات': 'All Levels',
  'مجاني ومدفوع': 'Free & Paid',
  'مبتدئ': 'Beginner',
  'متوسط': 'Intermediate',
  'متقدم': 'Advanced',
  'تواصل واتساب': 'WhatsApp Support',
  'تعديل / إضافة صورة': 'Edit / Add Image',
  '✎ تعديل / إضافة صورة': '✎ Edit / Add Image',
  'أساسيات المونتيسوري': 'Montessori Basics',
  'أساسيات منهج المونتيسوري': 'Montessori Method Fundamentals',
  'تعلم المبادئ الأساسية لبيئة المونتيسوري وتطبيقها عملياً مع الأطفال.':
    'Learn the core principles of the Montessori environment and apply them practically with children.',
  'أنشطة الحياة العملية': 'Practical Life Activities',
  'تطبيقات عملية لتنمية استقلالية الطفل والتركيز والتآزر الحركي.':
    'Hands-on activities to build child independence, focus, and motor coordination.',
  'إعداد البيئة الصفية': 'Classroom Environment Setup',
  'كيفية تجهيز الفصل ليكون محفزاً ومنظماً ومناسباً لاستقلالية الطفل.':
    'How to prepare an organized, stimulating classroom tailored for child independence.',
  'سلوك الطفل': 'Child Behavior',
  'التعلم باللعب': 'Learning by Play',
  'إدارة الصف': 'Classroom Management',
  'كيف تتعامل مع نوبات غضب الطفل؟': 'How to Handle Toddler Tantrums Calmly?',
  'خطوات عملية هادئة لفهم سبب نوبة الغضب ومساعدة الطفل على تنظيم مشاعره دون عقاب أو توتر.':
    'Calm, practical steps to understand tantrum triggers and help children regulate emotions without punishment.',
  'أهمية اللعب الحر في تنمية المهارات': 'The Power of Free Play in Skill Development',
  'لماذا يعد اللعب الحر الموجه ذاتيا حجر الأساس لتنمية التركيز والابتكار وحل المشكلات.':
    'Why self-directed free play is the cornerstone of focus, creativity, and problem solving.',
  'دور المعلم كمرشد في المونتيسوري': 'The Teacher as a Guide in Montessori',
  'الانتقال من التلقين المباشر إلى الملاحظة الذكية وإعداد البيئة الداعمة لاستقلالية الطفل.':
    'Shifting from direct lecturing to mindful observation and preparing an independence-supporting environment.',
};

const NORMALIZED_AR_TO_EN = Object.fromEntries(
  Object.entries(RAW_AR_TO_EN).map(([k, v]) => [normalizeAr(k), v])
);

function translateFragment(raw, lang) {
  if (lang !== 'en') return raw;
  const norm = normalizeAr(raw);
  if (NORMALIZED_AR_TO_EN[norm]) return NORMALIZED_AR_TO_EN[norm];

  for (const [kNorm, enVal] of Object.entries(NORMALIZED_AR_TO_EN)) {
    if (kNorm.length > 18 && (norm.includes(kNorm.slice(0, 22)) || kNorm.includes(norm.slice(0, 22)))) {
      return enVal;
    }
  }

  let out = raw;
  out = out.replace(/اقرأ المقال كاملاً/g, 'Read Full Article');
  out = out.replace(/بقلم:\s*أ\.\s*إيناس الأمين/g, 'By: Ms. Enas El-Amin · ');
  out = out.replace(/أ\.\s*إيناس الأمين/g, 'Ms. Enas El-Amin');
  out = out.replace(/(\d+)\s*دقائق?/g, '$1 min');
  out = out.replace(/دقائق\s*(\d+)/g, '$1 min');
  out = out.replace(/(\d+)\s*أكتوبر\s*(\d+)/g, 'Oct $1, $2');
  out = out.replace(/تعليق/g, 'comments');
  out = out.replace(/ج\.م/g, 'EGP');
  out = out.replace(/تعديل \/ إضافة صورة/g, 'Edit / Add Image');
  out = out.replace(/←/g, '→');
  return out;
}

export function applyDomTranslations(lang = 'ar') {
  if (typeof document === 'undefined') return;
  const targets = document.querySelectorAll(
    '#courses *, #articles *, .hero-admin-edit-btn, .floating-whatsapp-btn span'
  );
  targets.forEach((el) => {
    if (el.children.length > 0) return;
    const current = (el.textContent || '').trim();
    if (!current) return;

    if (!el.getAttribute('data-ar-orig')) {
      el.setAttribute('data-ar-orig', current);
    }
    const orig = el.getAttribute('data-ar-orig');
    if (!orig) return;

    if (lang === 'en') {
      const translated = translateFragment(orig, 'en');
      if (translated !== current) el.textContent = translated;
    } else {
      if (orig !== current) el.textContent = orig;
    }
  });

  const searchInputs = document.querySelectorAll(
    '#courses input[type="search"], #courses input[type="text"]'
  );
  searchInputs.forEach((inp) => {
    const origPh = inp.getAttribute('data-ar-ph') || inp.getAttribute('placeholder') || '';
    if (!inp.getAttribute('data-ar-ph') && origPh) {
      inp.setAttribute('data-ar-ph', origPh);
    }
    if (lang === 'en') {
      inp.setAttribute('placeholder', 'Search courses or instructors...');
    } else if (inp.getAttribute('data-ar-ph')) {
      inp.setAttribute('placeholder', inp.getAttribute('data-ar-ph'));
    }
  });
}

export const DEFAULT_SITE_SETTINGS = {
  themePreset: 'dark_gold_courssat',
  colorMode: 'dark',
  language: 'ar',
  brandName: 'منصة منتسوري',
  brandTagline: 'منصة التعليم والتدريب التربوي',
  announcementEnabled: false,
  announcementText: '🎉 دفعة جديدة متاحة الآن في دبلومة منتسوري الشاملة — سجل اليوم!',
  announcementLink: '/#courses',
  heroBadge: UI_TEXT.ar.heroBadge,
  heroTitle: UI_TEXT.ar.heroTitle,
  heroSubtitle: UI_TEXT.ar.heroSubtitle,
  heroCtaText: UI_TEXT.ar.heroCta,
  heroSecondaryCtaText: UI_TEXT.ar.heroSecondaryCta,
  heroSlides: HERO_DEFAULT_SLIDES,
  coursesTitle: 'أحدث الكورسات التدريبية',
  coursesSubtitle: 'برامج تدريبية عملية مصممة للمعلمات وأولياء الأمور ومديري الحضانات',
  pathsTitle: UI_TEXT.ar.pathsTitle,
  pathsSubtitle: UI_TEXT.ar.pathsSubtitle,
  articlesTitle: 'مدونة منتسوري',
  articlesSubtitle:
    'اكتشف أحدث المقالات والأفكار والنصائح الملهمة في عالم المنتسوري والتعليم المبكر!',
  instructorsTitle: UI_TEXT.ar.instructorsTitle,
  instructorsSubtitle: UI_TEXT.ar.instructorsSubtitle,
  reviewsTitle: UI_TEXT.ar.reviewsTitle,
  reviewsSubtitle: UI_TEXT.ar.reviewsSubtitle,
  certificateBadge: UI_TEXT.ar.certBadge,
  certificateTitle: UI_TEXT.ar.certTitle,
  certificateSubtitle: UI_TEXT.ar.certSubtitle,
  whyChooseTitle: UI_TEXT.ar.whyTitle,
  whyChooseSubtitle: UI_TEXT.ar.whySubtitle,
  newsletterTitle: UI_TEXT.ar.newsletterTitle,
  newsletterSubtitle: UI_TEXT.ar.newsletterSubtitle,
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
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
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
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('montessori-settings-updated', { detail: nextSettings })
      );
    }
  } catch {
    // ignore storage errors
  }
}

export function applyThemeSettings(settings = DEFAULT_SITE_SETTINGS) {
  if (typeof document === 'undefined') return;
  const preset = THEME_PRESETS[settings.themePreset] || THEME_PRESETS.dark_gold_courssat;
  const mode = settings.colorMode || preset.defaultMode || 'dark';
  const root = document.documentElement;

  root.setAttribute('data-theme', preset.id);
  root.setAttribute('data-mode', mode);
  root.dir = settings.language === 'en' ? 'ltr' : 'rtl';
  root.lang = settings.language === 'en' ? 'en' : 'ar';

  const activeTokens =
    mode === 'light'
      ? preset.lightTokens || THEME_PRESETS.dark_gold_courssat.lightTokens
      : preset.tokens;

  Object.entries(activeTokens).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  setTimeout(() => applyDomTranslations(settings.language || 'ar'), 60);
}

export default siteConfig;