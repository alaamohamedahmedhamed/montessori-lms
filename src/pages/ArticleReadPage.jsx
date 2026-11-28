import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const FALLBACK_ARTICLES = {
  'child-tantrums': {
    category: 'سلوك الطفل',
    title: 'كيف تتعامل مع نوبات غضب الطفل؟',
    author: 'أ. إيناس الأمين',
    authorRole: 'أخصائية منتسوري معتمدة',
    date: '10 أكتوبر 2024',
    readTime: '4 دقائق',
    image: '/images/cat-early-childhood.jpg',
    lead: 'نوبات الغضب ليست عناداً من الطفل، بل رسالة يعبر بها عن احتياج أو إحباط يفوق قدرته اللغوية الحالية. التعامل الهادئ يحول الموقف إلى فرصة لتعلم تنظيم المشاعر.',
    subhead: '📌 خطوات عملية هادئة أثناء نوبة الغضب',
    intro: 'عندما تبدأ النوبة، يحتاج الطفل إلى الأمان والاحتواء قبل أي توجيه لفظي طويل:',
    tips: [
      { title: 'الهدوء والنزول لمستوى نظر الطفل:', desc: 'حافظ على نبرة صوت منخفضة وهادئة دون صراخ أو تهديد.' },
      { title: 'تسمية الشعور بوضوح:', desc: 'قل له ببساطة: «أنا شايف إنك زعلان عشان اللعبة خلصت»، فهذا يساعده على فهم مشاعره.' },
      { title: 'الانتظار ثم التوجيه:', desc: 'بعد أن يهدأ الطفل تماماً، اشرح له البديل المقبول في جملة قصيرة وواضحة.' },
    ],
    ratingAvg: '4.8',
    ratingCount: 52,
  },
  'free-play-skills': {
    category: 'التعلم باللعب',
    title: 'أهمية اللعب الحر في تنمية المهارات',
    author: 'أ. إيناس الأمين',
    authorRole: 'أخصائية منتسوري معتمدة',
    date: '5 أكتوبر 2024',
    readTime: '5 دقائق',
    image: '/images/hero-montessori.jpg',
    lead: 'اللعب الحر الموجه ذاتياً هو العمل الحقيقي للطفل في سنواته الأولى؛ من خلاله يكتشف قوانين العالم ويطوّر التركيز والابتكار دون ضغط.',
    subhead: '📌 كيف ندعم اللعب الحر بفعالية؟',
    intro: 'دورنا كمعلمات وأمهات هو تهيئة البيئة المناسبة ثم منح الطفل مساحة آمنة للاستكشاف:',
    tips: [
      { title: 'توفير خامات مفتوحة النهاية:', desc: 'مثل المكعبات الخشبية والأدوات الطبيعية التي تسمح بأكثر من طريقة للعب.' },
      { title: 'تجنب المقاطعة المستمرة:', desc: 'اترك الطفل يكمل محاولته حتى لو استغرقت وقتاً أطول؛ التركيز يتكون بالاستمرارية.' },
      { title: 'تنظيم وقت يومي ثابت:', desc: 'تخصيص 30 إلى 45 دقيقة يومياً للعب الحر يصنع فارقاً واضحاً في استقلالية الطفل.' },
    ],
    ratingAvg: '4.7',
    ratingCount: 38,
  },
  'teacher-as-guide': {
    category: 'إدارة الصف',
    title: 'دور المعلم كمرشد في المونتيسوري',
    author: 'أ. إيناس الأمين',
    authorRole: 'أخصائية منتسوري معتمدة',
    date: '1 أكتوبر 2024',
    readTime: '6 دقائق',
    image: '/images/course-teacher-training.jpg',
    lead: 'في منهج المنتسوري ينتقل المعلم من دور الملقّن الذي يقف في مقدمة الفصل إلى دور المرشد والملاحظ الدقيق الذي يربط الطفل بالبيئة المعدّة.',
    subhead: '📌 ركائز المرشد الناجح داخل فصل المنتسوري',
    intro: 'النجاح في إدارة الصف يعتمد على ثلاث مهارات أساسية تكتسبها المعلمة بالممارسة:',
    tips: [
      { title: 'الملاحظة الهادئة قبل التدخل:', desc: 'راقب اهتمامات الطفل والفترات الحساسة التي يمر بها قبل تقديم النشاط الجديد.' },
      { title: 'العرض العملي البطيء:', desc: 'قدّم كل أداة بحركات بطيئة وواضحة وصمت مدروس حتى يلتقط الطفل التفاصيل بصرياً.' },
      { title: 'تجهيز البيئة باستمرار:', desc: 'تأكد من اكتمال كل أداة ونظافتها وملاءمتها لمستوى الأطفال في الركن.' },
    ],
    ratingAvg: '4.9',
    ratingCount: 44,
  },
};

export default function ArticleReadPage() {
  const { slug } = useParams();
  const [lang, setLang] = useState(() => localStorage.getItem('montessori_lang') || 'ar');
  const isEn = lang === 'en';

  const normalizedSlug = slug === 'tantrums-in-montessori' ? 'child-tantrums' : slug;
  const article = FALLBACK_ARTICLES[normalizedSlug] || Object.values(FALLBACK_ARTICLES)[0];
  const storageKey = `montessori_article_comments_${slug || 'default'}`;
  const ratingKey = `montessori_article_rating_${slug || 'default'}`;

  const [userRating, setUserRating] = useState(() => Number(localStorage.getItem(ratingKey) || 0));
  const [bookmarked, setBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [comments, setComments] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 1,
        author: 'أحمد محمود',
        time: 'منذ ساعتين',
        text: 'شكراً على النصائح العملية، طبقت الأفكار مع ابني وفرق جداً في تركيزه.',
        replies: [
          {
            id: 101,
            author: article.author,
            isAuthor: true,
            time: 'منذ ساعة',
            text: 'أهلاً بك أستاذ أحمد، الاستقلالية وتنظيم البيئة هما المفتاح فعلاً.',
          },
        ],
      },
    ];
  });

  useEffect(() => {
    const sync = () => setLang(localStorage.getItem('montessori_lang') || 'ar');
    window.addEventListener('storage', sync);
    window.addEventListener('montessori:lang-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('montessori:lang-change', sync);
    };
  }, []);

  const saveComments = (next) => {
    setComments(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleRate = (val) => {
    setUserRating(val);
    localStorage.setItem(ratingKey, String(val));
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean) return;
    const next = [
      ...comments,
      {
        id: Date.now(),
        author: isEn ? 'Platform Reader' : 'قارئ المنصة',
        time: isEn ? 'Just now' : 'الآن',
        text: clean,
        replies: [],
      },
    ];
    saveComments(next);
    setCommentText('');
  };

  const handleAddReply = (commentId) => {
    const clean = replyText.trim();
    if (!clean) return;
    const next = comments.map((c) =>
      c.id === commentId
        ? {
            ...c,
            replies: [
              ...(c.replies || []),
              {
                id: Date.now(),
                author: isEn ? 'Platform Reader' : 'قارئ المنصة',
                isAuthor: false,
                time: isEn ? 'Just now' : 'الآن',
                text: clean,
              },
            ],
          }
        : c
    );
    saveComments(next);
    setReplyText('');
    setReplyingTo(null);
  };

  return (
    <div dir={isEn ? 'ltr' : 'rtl'} style={{ padding: '28px 16px 60px' }}>
      <div className="article-page-shell">
        <div className="article-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); window.location.assign('/'); }}>
            {isEn ? 'Home' : 'الرئيسية'}
          </a>
          <span>›</span>
          <a href="/articles" onClick={(e) => { e.preventDefault(); window.location.assign('/articles'); }}>
            {isEn ? 'Educational Articles' : 'مقالات تربوية'}
          </a>
          <span>›</span>
          <span>{article.category}</span>
        </div>

        <div className="article-hero-grid">
          <div>
            <h1 className="article-main-title">{article.title}</h1>
            <div className="article-author-bar">
              <div className="article-author-info">
                <div className="article-author-avatar">إ أ</div>
                <div>
                  <div className="article-author-name">{article.author}</div>
                  <span className="article-author-badge">{article.authorRole}</span>
                  <div className="article-author-meta">
                    {article.date} • {isEn ? 'Read in' : 'قراءة في'} {article.readTime}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="article-bookmark-btn"
                onClick={() => setBookmarked((b) => !b)}
                title={isEn ? 'Save Article' : 'حفظ المقال'}
              >
                {bookmarked ? '🔖' : '📑'}
              </button>
            </div>
          </div>

          <div className="article-cover-box">
            <img
              src={article.image}
              alt={article.title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>

        <div className="article-prose-box">
          <p className="article-lead-p">{article.lead}</p>
          <h3 className="article-subhead-h3">{article.subhead}</h3>
          <p className="article-body-p">{article.intro}</p>
          <ul className="article-tips-list">
            {article.tips.map((t, idx) => (
              <li key={idx}>
                <span>✅</span>
                <div>
                  <strong>{t.title} </strong>
                  <span>{t.desc}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rating-box-compact">
          <div>
            <h3>{isEn ? 'What do you think of this article?' : 'ما رأيك في هذا المقال؟'}</h3>
            <div className="rating-sub-text">
              {userRating > 0
                ? (isEn ? `Thanks! You rated ${userRating} / 5` : `شكراً لتقييمك! اخترت ${userRating} / 5 نجوم`)
                : (isEn ? `Rating: ${article.ratingAvg} / 5 (${article.ratingCount} readers)` : `تقييم المقال: ${article.ratingAvg} / 5 (من ${article.ratingCount} قارئ)`)}
            </div>
          </div>
          <div className="rating-stars-row">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="rating-star-btn"
                onClick={() => handleRate(star)}
                aria-label={`Rate ${star}`}
              >
                {star <= (userRating || 4) ? '★' : '☆'}
              </button>
            ))}
          </div>
        </div>

        <div className="article-comments-wrap">
          <h3>
            {isEn ? 'Comments' : 'التعليقات'} ({comments.length})
          </h3>

          {comments.map((c) => (
            <div key={c.id} className="article-comment-item">
              <div className="article-comment-head">
                <strong>{c.author}</strong>
                <span>{c.time}</span>
              </div>
              <p className="article-comment-text">{c.text}</p>
              <button
                type="button"
                className="article-reply-trigger"
                onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
              >
                ↩ {isEn ? 'Reply' : 'رد'}
              </button>

              {replyingTo === c.id && (
                <div className="article-reply-form">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={isEn ? 'Write a reply...' : 'اكتب ردك هنا...'}
                  />
                  <button type="button" onClick={() => handleAddReply(c.id)}>
                    {isEn ? 'Send' : 'إرسال'}
                  </button>
                </div>
              )}

              {(c.replies || []).map((r) => (
                <div key={r.id} className="article-comment-reply">
                  <div className="article-comment-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ color: '#0D4C8F' }}>{r.author}</strong>
                      {r.isAuthor && (
                        <span className="article-writer-tag">{isEn ? 'Author' : 'الكاتب'}</span>
                      )}
                    </div>
                    <span>{r.time}</span>
                  </div>
                  <p className="article-comment-text">{r.text}</p>
                </div>
              ))}
            </div>
          ))}

          <form className="article-comment-input-box" onSubmit={handleAddComment}>
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={isEn ? 'Write your comment here...' : 'اكتب تعليقك هنا...'}
              required
            />
            <button type="submit">{isEn ? 'Post Comment' : 'إرسال التعليق'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}