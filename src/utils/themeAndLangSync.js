export const COLOR_MODE_KEY = 'montessori_color_mode';
export const LANG_KEY = 'montessori_lang';

export const AR_TO_EN_MAP = {
  'منصة منتسوري': 'Montessori Platform',
  'الرئيسية': 'Home',
  'الكورسات': 'Courses',
  'المسارات': 'Paths',
  'المقالات': 'Articles',
  'تسجيل الدخول': 'Sign In',
  'لوحة التحكم': 'Dashboard',
  'أحدث الكورسات التدريبية': 'Latest Training Courses',
  'برامج تدريبية عملية مصممة للمعلمات وأولياء الأمور ومديري الحضانات': 'Practical training programs designed for teachers, parents, and nursery directors',
  'مبتدئ': 'Beginner',
  'متوسط': 'Intermediate',
  'متقدم': 'Advanced',
  'مجاني': 'Free',
  'ج.م': 'EGP',
  'أضف للسلة': 'Add to Cart',
  'تفاصيل الكورس': 'Course Details',
  'المسارات التعليمية المتكاملة': 'Integrated Learning Paths',
  'خطة دراسية متسلسلة تأخذك من الأساسيات حتى الاحتراف والاعتماد': 'A structured learning roadmap taking you from fundamentals to mastery and certification',
  'ابدأ المسار الآن': 'Start Path Now',
  'عرض خطة المسار': 'Show Path Plan',
  'إخفاء خطة المسار': 'Hide Path Plan',
  'فريق المدربين والخبراء': 'Instructors & Experts Team',
  'تعلّم مباشرة على يد نخبة من المدربات والخبراء المعتمدين في منهج المنتسوري والطفولة المبكرة': 'Learn directly from certified Montessori and early childhood experts',
  'استكشف كورسات المدرب': 'Explore Instructor Courses',
  'شهادة إتمام معتمدة': 'Certified Completion Certificate',
  'شهادات رقمية موثقة برقم تحقق فوري': 'Verified Digital Certificates with Instant ID Lookup',
  'تصفح الكورسات المعتمدة': 'Browse Certified Courses',
  'تحقق من شهادة تجريبية': 'Verify Sample Certificate',
  'لماذا منصة منتسوري؟': 'Why Montessori Platform?',
  'أحدث المقالات': 'Latest Articles',
  'مقالات تطبيقية وأدلة عملية للمعلمات وأولياء الأمور': 'Practical articles and guides for teachers and parents',
  'اقرأ المقال': 'Read Article',
  'عرض جميع المقالات': 'View All Articles',
  'الأسئلة الشائعة': 'Frequently Asked Questions',
  'إجابات سريعة حول الكورسات، الشهادات، وطرق الاشتراك': 'Quick answers about courses, certificates, and enrollment',
  'اشترك في النشرة التربوية الأسبوعية': 'Subscribe to the Weekly Educational Newsletter',
  'احصل على أحدث المقالات وأنشطة المونتيسوري المجانية مباشرة في بريدك.': 'Get the latest articles and free Montessori activities straight to your inbox.',
  'أدخل بريدك الإلكتروني...': 'Enter your email...',
  'اشترك الآن': 'Subscribe Now',
  'انضم كمدرب': 'Join as Instructor',
};

const EN_TO_AR_MAP = Object.fromEntries(
  Object.entries(AR_TO_EN_MAP).map(([ar, en]) => [en, ar])
);

export function getInitialColorMode(siteSettings = {}) {
  const saved = localStorage.getItem(COLOR_MODE_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  if (siteSettings?.colorMode === 'dark' || siteSettings?.brand?.colorMode === 'dark') {
    return 'dark';
  }
  return 'light';
}

export function getInitialLanguage(siteSettings = {}) {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === 'en' || saved === 'ar') return saved;
  if (siteSettings?.language === 'en' || siteSettings?.brand?.language === 'en') {
    return 'en';
  }
  return 'ar';
}

export function translateVisibleText(lang) {
  if (typeof document === 'undefined' || !document.body) return;
  const dict = lang === 'en' ? AR_TO_EN_MAP : EN_TO_AR_MAP;
  const entries = Object.entries(dict).sort((a, b) => b[0].length - a[0].length);

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parentTag = node.parentElement?.tagName;
    if (parentTag === 'SCRIPT' || parentTag === 'STYLE') continue;
    let text = node.nodeValue;
    if (!text || !text.trim()) continue;
    let updated = text;
    for (const [from, to] of entries) {
      if (updated.includes(from)) {
        updated = updated.split(from).join(to);
      }
    }
    if (updated !== text) node.nodeValue = updated;
  }

  document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
    const ph = el.getAttribute('placeholder');
    if (ph && dict[ph]) el.setAttribute('placeholder', dict[ph]);
  });
}

export function applyThemeAndLangToDom(mode, lang, siteSettings = {}) {
  const safeMode = mode === 'dark' ? 'dark' : 'light';
  const safeLang = lang === 'en' ? 'en' : 'ar';
  const root = document.documentElement;
  const body = document.body;
  const b = siteSettings?.brand || {};
  const preset = b.themePreset || siteSettings?.themePreset || 'dark_gold';

  localStorage.setItem(COLOR_MODE_KEY, safeMode);
  localStorage.setItem(LANG_KEY, safeLang);

  root.dataset.themePreset = preset;
  root.dataset.themeMode = safeMode;
  root.setAttribute('data-mode', safeMode);
  root.setAttribute('data-theme', safeMode);
  root.dir = safeLang === 'en' ? 'ltr' : 'rtl';
  root.lang = safeLang;

  root.classList.toggle('theme-light', safeMode === 'light');
  root.classList.toggle('theme-dark', safeMode === 'dark');

  if (body) {
    body.dir = safeLang === 'en' ? 'ltr' : 'rtl';
    body.classList.toggle('theme-light', safeMode === 'light');
    body.classList.toggle('theme-dark', safeMode === 'dark');
  }

  if (safeMode === 'dark') {
    root.style.setProperty('--bg-page', '#131618');
    root.style.setProperty('--bg-surface', '#1B2025');
    root.style.setProperty('--bg-cream', '#22282E');
    root.style.setProperty('--bg-beige', '#2A3138');
    root.style.setProperty('--bg-soft', '#1F252B');
    root.style.setProperty('--text-main', '#F1F5F9');
    root.style.setProperty('--text-muted', '#CBD5E1');
    root.style.setProperty('--border-subtle', '#2E363F');
  } else {
    root.style.setProperty('--bg-page', b.pageBg || '#FAF8F1');
    root.style.setProperty('--bg-surface', '#FFFFFF');
    root.style.setProperty('--bg-cream', '#FEF9EB');
    root.style.setProperty('--bg-beige', '#F8FAFC');
    root.style.setProperty('--bg-soft', '#F1F5F9');
    root.style.setProperty('--text-main', '#020617');
    root.style.setProperty('--text-muted', '#1E293B');
    root.style.setProperty('--border-subtle', '#D5DFEC');
  }

  requestAnimationFrame(() => translateVisibleText(safeLang));
  window.dispatchEvent(new CustomEvent('montessori:lang-change', { detail: { lang: safeLang, mode: safeMode } }));
}