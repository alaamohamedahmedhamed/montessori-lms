import { getArticleDisplayEngagement, normalizeArticle } from '../data/articlesData';
import { usePlatform } from '../data/platformStore';

export default function ArticleCard({ article, showStatus = false }) {
  const { siteSettings } = usePlatform();
  const isEn =
    (typeof document !== 'undefined' && document.documentElement.lang === 'en') ||
    siteSettings?.language === 'en';

  const normalized = normalizeArticle(article);
  const { ratingStats, visibleComments } = getArticleDisplayEngagement(normalized);

  const engagement = siteSettings.engagementSettings || {};
  const showRatings =
    engagement.enableRatings !== false && normalized.permissions.showRatings !== false;
  const showComments =
    engagement.enableComments !== false && normalized.permissions.showComments !== false;

  const accentBorderColor =
    normalized.formatting.accentColor === 'wood'
      ? 'var(--accent-wood)'
      : 'var(--primary-sage)';

  const articleUrl = `/articles/${normalized.slug || normalized.id}`;

  return (
    <article className="card article-card inner-card" style={{ borderTopColor: accentBorderColor }}>
      <div className="article-mobile-cover" aria-hidden="true">
        {(article?.image_url || article?.cover_image) && (
          <img src={article.image_url || article.cover_image} alt={article?.title || ''} className="amc-img" />
        )}
        {article?.category && <span className="amc-pill">{article.category}</span>}
      </div>
      {normalized.coverImage && (
        <div className="article-card-cover">
          <img src={normalized.coverImage} alt={normalized.title} loading="lazy" />
        </div>
      )}

      <div className="card-meta-top">
        <div className="card-badges-group">
          <span className="category-badge">{normalized.category}</span>
          {showStatus && normalized.status === 'draft' && (
            <span className="draft-badge">{isEn ? 'Draft' : 'مسودة'}</span>
          )}
        </div>
        <span className="read-time">{normalized.readTime}</span>
      </div>

      <h3>{normalized.title}</h3>
      <p>{normalized.summary}</p>

      <div className="article-card-footer-meta">
        <span className="article-card-author">
          {isEn ? `By: ${normalized.author.name}` : `بقلم: ${normalized.author.name}`}
        </span>
        <span className="date">{normalized.date}</span>
      </div>

      {(showRatings || showComments) && (
        <div className="article-card-stats">
          {showRatings && (
            <span className="card-stat-pill" title={isEn ? 'Average Rating' : 'متوسط التقييم'}>
              ★ {ratingStats.count > 0 ? `${ratingStats.average} (${ratingStats.count})` : isEn ? 'New' : 'جديد'}
            </span>
          )}
          {showComments && (
            <span className="card-stat-pill" title={isEn ? 'Comments Count' : 'عدد التعليقات'}>
              💬 {visibleComments.length} {isEn ? 'Comments' : 'تعليق'}
            </span>
          )}
        </div>
      )}

      <div className="article-read-center" style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
        <a
          href={articleUrl}
          onClick={(e) => {
            e.preventDefault();
            window.location.assign(articleUrl);
          }}
          className="read-more"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px 26px',
            borderRadius: '10px',
            background: 'linear-gradient(180deg, #1968C2 0%, #0D4C8F 100%)',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '0.86rem',
            border: '1px solid #093B70',
            borderBottom: '4px solid #052344',
            boxShadow: '0 6px 14px rgba(13, 76, 143, 0.25)',
            textDecoration: 'none',
          }}
        >
          {isEn ? 'Read Article →' : 'اقرأ المقال ←'}
        </a>
      </div>
    </article>
  );
}