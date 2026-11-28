export const DEFAULT_ARTICLE_PERMISSIONS = {
  canEdit: true,
  canDelete: true,
  allowDownload: true,
  includeSiteBrandingOnDownload: true,
  allowRatings: true,
  showRatings: true,
  allowComments: true,
  showComments: true,
  canModerateComments: true
};

export const DEFAULT_ARTICLE_FORMATTING = {
  fontFamily: 'IBM Plex Sans Arabic',
  fontSize: 'normal',
  textAlign: 'right',
  accentColor: 'sage'
};

export const DEFAULT_AUTHOR = {
  id: 'admin-1',
  name: 'أ. إيناس الأمين',
  role: 'مشرفة تربوية ومطورة مناهج مونتيسوري',
  bio: 'متخصصة في إعداد البيئات الصفية وتدريب معلمات الطفولة المبكرة.',
  avatarText: 'إ'
};

export const initialArticles = [
  {
    id: 1,
    slug: 'tantrums-in-montessori',
    title: 'كيف تتعامل مع نوبات غضب الطفل؟',
    category: 'سلوك الطفل',
    status: 'published',
    date: '10 أكتوبر 2024',
    updatedAt: '12 أكتوبر 2024',
    readTime: '4 دقائق',
    coverImage: '',
    author: {
      id: 'admin-1',
      name: 'أ. إيناس الأمين',
      role: 'مشرفة تربوية ومطورة مناهج مونتيسوري',
      bio: 'متخصصة في إعداد البيئات الصفية وتدريب معلمات الطفولة المبكرة.',
      avatarText: 'إ'
    },
    summary:
      'خطوات عملية هادئة لفهم سبب نوبة الغضب ومساعدة الطفل على تنظيم مشاعره دون عقاب أو توتر.',
    content: [
      'نوبات الغضب عند الأطفال ليست عناداً مقصوداً في أغلب الأحيان، بل هي تعبير عن عجز الطفل المؤقت عن التعبير بالكلمات عن إحباط أو تعب أو رغبة لم تتحقق.',
      'في بيئة المونتيسوري نبدأ بالهدوء والثبات العاطفي؛ لأن هدوء المربي أو المعلم هو أول مرساة أمان يستند إليها الطفل ليهدأ.',
      'بعد انتهاء نوبة الغضب، نسمّي المشاعر للطفل بلغة بسيطة مثل: "كنت غاضباً لأن وقت اللعب انتهى"، ثم نمنحه مساحة آمنة ومهارات عملية للتعبير عن نفسه في المرات القادمة.'
    ],
    ratings: {
      totalScore: 24,
      count: 5
    },
    comments: [
      {
        id: 'c-101',
        authorName: 'أ. مريم السالم',
        text: 'مقال عملي جداً، خطوة تسمية المشاعر بعد هدوء الطفل فرقت معنا كثيراً داخل الفصل.',
        date: '14 أكتوبر 2024',
        rating: 5,
        approved: true
      },
      {
        id: 'c-102',
        authorName: 'ولية أمر - أم عمر',
        text: 'أسلوب الشرح هادئ ومطمئن ويساعدنا على تطبيق المونتيسوري في البيت.',
        date: '16 أكتوبر 2024',
        rating: 5,
        approved: true
      }
    ],
    permissions: {
      canEdit: true,
      canDelete: true,
      allowDownload: true,
      includeSiteBrandingOnDownload: true,
      allowRatings: true,
      showRatings: true,
      allowComments: true,
      showComments: true,
      canModerateComments: true
    },
    formatting: {
      fontFamily: 'IBM Plex Sans Arabic',
      fontSize: 'normal',
      textAlign: 'right',
      accentColor: 'sage'
    }
  },
  {
    id: 2,
    slug: 'importance-of-free-play',
    title: 'أهمية اللعب الحر في تنمية المهارات',
    category: 'التعلم باللعب',
    status: 'published',
    date: '5 أكتوبر 2024',
    updatedAt: '5 أكتوبر 2024',
    readTime: '5 دقائق',
    coverImage: '',
    author: {
      id: 'author-2',
      name: 'أ. إيناس الأمين',
      role: 'مدربة أنشطة حسية وحركية',
      bio: 'تهتم بتصميم الألعاب الحرة وتنمية الاستقلالية داخل المنزل والحضانة.',
      avatarText: 'ن'
    },
    summary:
      'لماذا يُعد اللعب الحر الموجّه ذاتياً حجر الأساس لتنمية التركيز والابتكار وحل المشكلات.',
    content: [
      'اللعب الحر هو الوقت الذي يختار فيه الطفل نشاطه بنفسه ويتحكم في خطواته ضمن حدود واضحة وآمنة تضعها البيئة الصفية أو المنزلية.',
      'خلال اللعب الحر يمارس الطفل التجربة والخطأ دون خوف من الفشل، مما يبني ثقته بنفسه ويطوّر مهاراته الحركية واللغوية والاجتماعية.',
      'دورنا كمعلمين وأولياء أمور هو تجهيز الأدوات المناسبة للمرحلة العمرية ثم المراقبة بهدوء دون مقاطعة غير ضرورية.'
    ],
    ratings: {
      totalScore: 18,
      count: 4
    },
    comments: [
      {
        id: 'c-201',
        authorName: 'أ. هدى الشمري',
        text: 'نقطة عدم مقاطعة تركيز الطفل أثناء اللعب الحر من أهم أسس نجاح ركن الاستكشاف.',
        date: '8 أكتوبر 2024',
        rating: 5,
        approved: true
      }
    ],
    permissions: {
      canEdit: true,
      canDelete: true,
      allowDownload: false,
      includeSiteBrandingOnDownload: true,
      allowRatings: true,
      showRatings: true,
      allowComments: true,
      showComments: true,
      canModerateComments: true
    },
    formatting: {
      fontFamily: 'Cairo',
      fontSize: 'large',
      textAlign: 'right',
      accentColor: 'wood'
    }
  },
  {
    id: 3,
    slug: 'role-of-montessori-guide',
    title: 'دور المعلم كمرشد في المونتيسوري',
    category: 'إدارة الصف',
    status: 'published',
    date: '1 أكتوبر 2024',
    updatedAt: '3 أكتوبر 2024',
    readTime: '6 دقائق',
    coverImage: '',
    author: {
      id: 'admin-1',
      name: 'أ. إيناس الأمين',
      role: 'مشرفة تربوية ومطورة مناهج مونتيسوري',
      bio: 'متخصصة في إعداد البيئات الصفية وتدريب معلمات الطفولة المبكرة.',
      avatarText: 'إ'
    },
    summary:
      'الانتقال من التلقين المباشر إلى الملاحظة الدقيقة وإعداد البيئة الداعمة لاستقلالية الطفل.',
    content: [
      'يُطلق على المعلم في فلسفة المونتيسوري اسم "المرشد"؛ لأنه يربط الطفل بالبيئة والأدوات بدلاً من أن يجعل نفسه مركز الاهتمام الوحيد.',
      'الملاحظة اليومية الدقيقة تساعد المعلم على اكتشاف اللحظة المناسبة لتقديم درس جديد أو ترك الطفل يكرر نشاطاً يتقنه.',
      'عندما يتقن المعلم فن التمهيد والملاحظة، تصبح الحضانة أكثر هدوءاً وتنظيماً ويعتمد الأطفال على أنفسهم بشكل ملحوظ.'
    ],
    ratings: {
      totalScore: 14,
      count: 3
    },
    comments: [
      {
        id: 'c-301',
        authorName: 'مديرة حضانة البراعم',
        text: 'مرجع ممتاز لتدريب المعلمات الجدد في بداية العام الدراسي.',
        date: '4 أكتوبر 2024',
        rating: 5,
        approved: true
      }
    ],
    permissions: {
      canEdit: true,
      canDelete: false,
      allowDownload: true,
      includeSiteBrandingOnDownload: true,
      allowRatings: true,
      showRatings: true,
      allowComments: false,
      showComments: true,
      canModerateComments: false
    },
    formatting: {
      fontFamily: 'IBM Plex Sans Arabic',
      fontSize: 'normal',
      textAlign: 'justify',
      accentColor: 'sage'
    }
  }
];

/**
 * تطبيع بيانات المقال لضمان وجود قيم افتراضية آمنة
 * سواء جاء المقال من البيانات المحلية أو من لوحة التحكم أو Supabase لاحقاً.
 */
export function normalizeArticle(rawArticle = {}) {
  const authorSource = rawArticle.author || {};
  const authorName = authorSource.name || DEFAULT_AUTHOR.name;
  const rawRatings = rawArticle.ratings || {};

  return {
    ...rawArticle,
    status: rawArticle.status === 'draft' ? 'draft' : 'published',
    coverImage: rawArticle.coverImage || '',
    updatedAt: rawArticle.updatedAt || rawArticle.date || '',
    author: {
      ...DEFAULT_AUTHOR,
      ...authorSource,
      name: authorName,
      avatarText: authorSource.avatarText || authorName.trim().charAt(0) || 'م'
    },
    content: Array.isArray(rawArticle.content) ? rawArticle.content : [],
    ratings: {
      totalScore: Number(rawRatings.totalScore) || 0,
      count: Number(rawRatings.count) || 0
    },
    comments: Array.isArray(rawArticle.comments) ? rawArticle.comments : [],
    permissions: {
      ...DEFAULT_ARTICLE_PERMISSIONS,
      ...(rawArticle.permissions || {})
    },
    formatting: {
      ...DEFAULT_ARTICLE_FORMATTING,
      ...(rawArticle.formatting || {})
    }
  };
}

/**
 * حساب متوسط التقييم وعدد المقيمين بشكل آمن.
 */
export function getArticleRatingStats(article) {
  const ratings = article?.ratings || {};
  const totalScore = Number(ratings.totalScore) || 0;
  const count = Number(ratings.count) || 0;

  return {
    average: count > 0 ? Number((totalScore / count).toFixed(1)) : 0,
    count
  };
}

const EMPTY_STORED_FEEDBACK = {
  extraScore: 0,
  extraCount: 0,
  userRating: 0,
  comments: []
};

function getFeedbackStorageKey(articleId) {
  return `montessori_article_feedback_${articleId}`;
}

export function readStoredFeedback(articleId) {
  try {
    const raw = localStorage.getItem(getFeedbackStorageKey(articleId));
    if (!raw) return EMPTY_STORED_FEEDBACK;
    const parsed = JSON.parse(raw);
    return {
      extraScore: Number(parsed.extraScore) || 0,
      extraCount: Number(parsed.extraCount) || 0,
      userRating: Number(parsed.userRating) || 0,
      comments: Array.isArray(parsed.comments) ? parsed.comments : []
    };
  } catch {
    return EMPTY_STORED_FEEDBACK;
  }
}

export function saveStoredFeedback(articleId, feedback) {
  try {
    localStorage.setItem(getFeedbackStorageKey(articleId), JSON.stringify(feedback));
  } catch {
    // تجاهل أخطاء التخزين في وضع التصفح الخاص
  }
}

/**
 * دمج التقييمات والتعليقات الأساسية للمقال مع التفاعل المحفوظ محلياً.
 */
export function getArticleDisplayEngagement(article) {
  const normalized = normalizeArticle(article);
  const stored = readStoredFeedback(normalized.id);

  const ratingStats = getArticleRatingStats({
    ratings: {
      totalScore: normalized.ratings.totalScore + stored.extraScore,
      count: normalized.ratings.count + stored.extraCount
    }
  });

  const visibleComments = [...stored.comments, ...normalized.comments].filter(
    (comment) => comment.approved !== false
  );

  return {
    stored,
    ratingStats,
    visibleComments
  };
}

/**
 * تطبيع النص العربي لتسهيل البحث (توحيد الهمزات والتاء المربوطة وإزالة التشكيل).
 */
export function normalizeArabicText(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

/**
 * استخراج النص الكامل من محتوى المقال سواء كان فقرات نصية أو كتلاً غنية.
 */
export function extractArticleSearchText(article) {
  const normalized = normalizeArticle(article);
  const contentText = normalized.content
    .map((block) => {
      if (typeof block === 'string') return block;
      if (block && typeof block === 'object') {
        const itemsText = Array.isArray(block.items) ? block.items.join(' ') : '';
        return `${block.text || ''} ${block.caption || ''} ${itemsText}`;
      }
      return '';
    })
    .join(' ');

  return normalizeArabicText(
    `${normalized.title} ${normalized.summary} ${normalized.category} ${normalized.author.name} ${contentText}`
  );
}

/**
 * جلب مقالات ذات صلة بنفس التصنيف أولاً ثم من بقية المقالات المنشورة.
 */
export function getRelatedArticles(articles, currentArticle, limit = 2) {
  if (!Array.isArray(articles) || !currentArticle) return [];

  const others = articles
    .map(normalizeArticle)
    .filter((item) => item.id !== currentArticle.id && item.status === 'published');

  const sameCategory = others.filter((item) => item.category === currentArticle.category);
  const differentCategory = others.filter((item) => item.category !== currentArticle.category);

  return [...sameCategory, ...differentCategory].slice(0, limit);
}

/**
 * البحث عن مقال باستخدام المعرّف الرقمي (id) أو الرابط المقروء (slug).
 */
export function findArticleByIdOrSlug(articles, identifier) {
  if (!Array.isArray(articles) || identifier === undefined || identifier === null) {
    return null;
  }

  const target = String(identifier).trim();
  const matched = articles.find(
    (item) => String(item.id) === target || item.slug === target
  );

  return matched ? normalizeArticle(matched) : null;
}