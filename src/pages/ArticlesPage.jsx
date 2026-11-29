import { getPlatformIdentity } from '../modules/lms/services/identitySyncService';
import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import {
  extractArticleSearchText,
  normalizeArabicText,
  normalizeArticle
} from '../data/articlesData';
import { usePlatform } from '../data/platformStore';

export default function ArticlesPage() {
  const { articles, siteSettings, canViewDrafts } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || 'الكل';

  useEffect(() => {
    document.title = `مكتبة المقالات | ${getPlatformIdentity(siteSettings).name}`;
  }, [siteSettings.siteName]);

  const visibleArticles = useMemo(() => {
    return articles
      .map(normalizeArticle)
      .filter((article) => canViewDrafts || article.status === 'published');
  }, [articles, canViewDrafts]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(visibleArticles.map((article) => article.category))
    );
    return ['الكل', ...uniqueCategories];
  }, [visibleArticles]);

  const filteredArticles = useMemo(() => {
    const normalizedQuery = normalizeArabicText(searchQuery);

    return visibleArticles.filter((article) => {
      const matchesCategory =
        selectedCategory === 'الكل' || article.category === selectedCategory;

      const matchesQuery =
        !normalizedQuery ||
        extractArticleSearchText(article).includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [visibleArticles, searchQuery, selectedCategory]);

  function updateFilters(nextQuery, nextCategory) {
    const params = {};
    if (nextQuery) params.q = nextQuery;
    if (nextCategory && nextCategory !== 'الكل') params.category = nextCategory;
    setSearchParams(params, { replace: true });
  }

  return (
    <section className="section-container articles-page">
      <div className="page-header">
        <h1 className="section-title">مكتبة المقالات التربوية</h1>
        <p className="page-subtitle">
          ابحث بالعنوان أو الموضوع أو اسم الكاتب، واختر التصنيف المناسب لتصفية المقالات فوراً.
        </p>
      </div>

      <div className="articles-controls">
        <input
          type="search"
          className="search-input"
          placeholder="ابحث عن مقال أو موضوع أو كلمة داخل المقال..."
          aria-label="ابحث عن مقال"
          value={searchQuery}
          onChange={(e) => updateFilters(e.target.value, selectedCategory)}
        />

        <div className="category-filters" role="group" aria-label="تصفية حسب التصنيف">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => updateFilters(searchQuery, category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="articles-count-bar">
          <span>
            عرض {filteredArticles.length} من أصل {visibleArticles.length} مقال
          </span>
          {(searchQuery || selectedCategory !== 'الكل') && (
            <button
              type="button"
              className="reset-filters-link"
              onClick={() => setSearchParams({}, { replace: true })}
            >
              مسح الفلاتر
            </button>
          )}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="empty-state">
          <p>لا توجد مقالات مطابقة لبحثك أو للتصنيف المحدد حالياً.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSearchParams({}, { replace: true })}
          >
            إعادة ضبط البحث والفلترة
          </button>
        </div>
      ) : (
        <div className="grid-cards">
          {filteredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} showStatus={canViewDrafts} />
          ))}
        </div>
      )}
    </section>
  );
}
