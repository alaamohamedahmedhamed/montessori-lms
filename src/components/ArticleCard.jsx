import { Link } from 'react-router-dom';
import { getArticleDisplayEngagement, normalizeArticle } from '../data/articlesData';
import { usePlatform } from '../data/platformStore';

export default function ArticleCard({ article, showStatus = false }) {
  const { siteSettings } = usePlatform();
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
    <article className="card article-card" style={{ borderTopColor: accentBorderColor }}>
      {normalized.coverImage && (
        <div className="article-card-cover">
          <img src={normalized.coverImage} alt={normalized.title} loading="lazy" />
        </div>
      )}

      <div className="card-meta-top">
        <div className="card-badges-group">
          <span className="category-badge">{normalized.category}</span>
          {showStatus && normalized.status === 'draft' && (
            <span className="draft-badge">مسودة</span>
          )}
        </div>
        <span className="read-time">{normalized.readTime}</span>
      </div>

      <h3>{normalized.title}</h3>
      <p>{normalized.summary}</p>

      <div className="article-card-footer-meta">
        <span className="article-card-author">بقلم: {normalized.author.name}</span>
        <span className="date">{normalized.date}</span>
      </div>

      {(showRatings || showComments) && (
        <div className="article-card-stats">
          {showRatings && (
            <span className="card-stat-pill" title="متوسط التقييم">
              ★ {ratingStats.count > 0 ? `${ratingStats.average} (${ratingStats.count})` : 'جديد'}
            </span>
          )}
          {showComments && (
            <span className="card-stat-pill" title="عدد التعليقات">
              💬 {visibleComments.length} تعليق
            </span>
          )}
        </div>
      )}

      <a href={articleUrl} onClick={(e) => { e.preventDefault(); window.location.assign(articleUrl); }} className="read-more">
        اقرأ المقال ←
      </a>
    </article>
  );
}