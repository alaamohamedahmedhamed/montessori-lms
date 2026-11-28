import { Link } from 'react-router-dom';
import ArticleCard from './ArticleCard';
import { normalizeArticle } from '../data/articlesData';
import { usePlatform } from '../data/platformStore';

export default function Articles() {
  const { articles, canViewDrafts } = usePlatform();

  const visibleArticles = articles
    .map(normalizeArticle)
    .filter((article) => canViewDrafts || article.status === 'published')
    .slice(0, 3);

  return (
    <section id="articles" className="section-container section-panel">
      <h2 className="section-title">أحدث المقالات</h2>
      <div className="grid-cards">
        {visibleArticles.map((article) => (
          <ArticleCard key={article.id} article={article} showStatus={canViewDrafts} />
        ))}
      </div>
      <div className="section-footer-action">
        <a href="/articles" onClick={(e) => { e.preventDefault(); window.location.assign("/articles"); }} className="btn-secondary">
          عرض جميع المقالات
        </a>
      </div>
    </section>
  );
}
