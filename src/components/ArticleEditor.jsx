import { useState } from 'react';
import { usePlatform } from '../data/platformStore';

const DEFAULT_FORMATTING = {
  fontFamily: 'Cairo',
  fontSize: 'normal',
  textAlign: 'right',
  accentColor: 'sage'
};

const DEFAULT_PERMISSIONS = {
  canEdit: true,
  canDelete: true,
  allowDownload: true,
  includeSiteBrandingOnDownload: true
};

function createSlugFromTitle(title = '') {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatTodayDate() {
  const now = new Date();
  return now.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function buildInitialFormState(article, defaultAuthorName) {
  if (article) {
    return {
      title: article.title || '',
      slug: article.slug || '',
      category: article.category || 'سلوك الطفل',
      status: article.status || 'published',
      authorName: article.authorName || defaultAuthorName,
      date: article.date || formatTodayDate(),
      readTime: article.readTime || '4 دقائق',
      summary: article.summary || '',
      contentText: Array.isArray(article.content)
        ? article.content.join('\n\n')
        : article.content || '',
      formatting: {
        ...DEFAULT_FORMATTING,
        ...(article.formatting || {})
      },
      permissions: {
        ...DEFAULT_PERMISSIONS,
        ...(article.permissions || {})
      }
    };
  }

  return {
    title: '',
    slug: '',
    category: 'سلوك الطفل',
    status: 'published',
    authorName: defaultAuthorName,
    date: formatTodayDate(),
    readTime: '4 دقائق',
    summary: '',
    contentText: '',
    formatting: { ...DEFAULT_FORMATTING },
    permissions: { ...DEFAULT_PERMISSIONS }
  };
}

export default function ArticleEditor({ article = null, onSave, onCancel }) {
  const { currentUser, siteSettings } = usePlatform();
  const defaultAuthor = currentUser?.name || 'فريق التحرير';

  const [formState, setFormState] = useState(() =>
    buildInitialFormState(article, defaultAuthor)
  );
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(article?.slug));
  const [errorMessage, setErrorMessage] = useState('');

  function handleFieldChange(field, value) {
    setFormState((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'title' && !slugManuallyEdited) {
        next.slug = createSlugFromTitle(value);
      }
      return next;
    });
  }

  function handleSlugChange(value) {
    setSlugManuallyEdited(true);
    setFormState((prev) => ({
      ...prev,
      slug: createSlugFromTitle(value)
    }));
  }

  function handleFormattingChange(key, value) {
    setFormState((prev) => ({
      ...prev,
      formatting: {
        ...prev.formatting,
        [key]: value
      }
    }));
  }

  function handlePermissionChange(key, checked) {
    setFormState((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: checked
      }
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanTitle = formState.title.trim();
    const cleanSummary = formState.summary.trim();
    const paragraphs = formState.contentText
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (!cleanTitle) {
      setErrorMessage('يرجى إدخال عنوان المقال.');
      return;
    }

    if (!cleanSummary) {
      setErrorMessage('يرجى إدخال ملخص قصير للمقال.');
      return;
    }

    if (paragraphs.length === 0) {
      setErrorMessage('يرجى إدخال فقرة واحدة على الأقل في محتوى المقال.');
      return;
    }

    const finalSlug =
      formState.slug.trim() || createSlugFromTitle(cleanTitle) || `article-${Date.now()}`;

    const payload = {
      ...(article || {}),
      title: cleanTitle,
      slug: finalSlug,
      category: formState.category.trim() || 'عام',
      status: formState.status,
      authorName: formState.authorName.trim() || defaultAuthor,
      date: formState.date.trim() || formatTodayDate(),
      readTime: formState.readTime.trim() || '4 دقائق',
      summary: cleanSummary,
      content: paragraphs,
      formatting: {
        ...(article?.formatting || {}),
        ...formState.formatting
      },
      permissions: {
        ...(article?.permissions || {}),
        ...formState.permissions
      }
    };

    setErrorMessage('');
    onSave(payload);
  }

  const previewAccentColor =
    formState.formatting.accentColor === 'wood' ? 'var(--accent-wood)' : 'var(--primary-sage)';

  return (
    <div className="admin-section-card editor-card">
      <div className="editor-header">
        <div>
          <span className="category-badge">
            {article ? 'تعديل مقال قائم' : 'إنشاء مقال جديد'}
          </span>
          <h2>{article ? `تعديل: ${article.title}` : 'إضافة مقال تربوي جديد'}</h2>
        </div>

        <button type="button" className="btn-secondary" onClick={onCancel}>
          إغلاق المحرر
        </button>
      </div>

      {errorMessage && (
        <div className="editor-error-box" role="alert">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="editor-form">
        <div className="editor-grid-2">
          <div className="form-group">
            <label htmlFor="article-title">عنوان المقال *</label>
            <input
              id="article-title"
              type="text"
              className="search-input"
              value={formState.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="مثال: تنمية الاستقلالية في سن ما قبل المدرسة"
            />
          </div>

          <div className="form-group">
            <label htmlFor="article-slug">الرابط المختصر (Slug)</label>
            <input
              id="article-slug"
              type="text"
              className="search-input"
              dir="ltr"
              value={formState.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="independence-preschool"
            />
          </div>
        </div>

        <div className="editor-grid-4">
          <div className="form-group">
            <label htmlFor="article-category">التصنيف</label>
            <input
              id="article-category"
              type="text"
              className="search-input"
              value={formState.category}
              onChange={(e) => handleFieldChange('category', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="article-status">حالة النشر</label>
            <select
              id="article-status"
              className="search-input"
              value={formState.status}
              onChange={(e) => handleFieldChange('status', e.target.value)}
            >
              <option value="published">منشور (يظهر للزوار)</option>
              <option value="draft">مسودة (مخفي عن الزوار)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="article-author">اسم الكاتب</label>
            <input
              id="article-author"
              type="text"
              className="search-input"
              value={formState.authorName}
              onChange={(e) => handleFieldChange('authorName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="article-readtime">مدة القراءة</label>
            <input
              id="article-readtime"
              type="text"
              className="search-input"
              value={formState.readTime}
              onChange={(e) => handleFieldChange('readTime', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="article-summary">ملخص المقال *</label>
          <textarea
            id="article-summary"
            rows="2"
            className="search-input"
            value={formState.summary}
            onChange={(e) => handleFieldChange('summary', e.target.value)}
            placeholder="ملخص موجز يظهر في بطاقات المقالات..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="article-content">محتوى المقال (كل فقرة في سطر مستقل) *</label>
          <textarea
            id="article-content"
            rows="7"
            className="search-input"
            value={formState.contentText}
            onChange={(e) => handleFieldChange('contentText', e.target.value)}
            placeholder="اكتب الفقرة الأولى هنا...&#10;&#10;اكتب الفقرة الثانية هنا..."
          />
        </div>

        <fieldset className="editor-fieldset">
          <legend>تنسيق القراءة والتصدير (formatting)</legend>

          <div className="editor-grid-4">
            <div className="form-group">
              <label htmlFor="fmt-font">نوع الخط (fontFamily)</label>
              <select
                id="fmt-font"
                className="search-input"
                value={formState.formatting.fontFamily}
                onChange={(e) => handleFormattingChange('fontFamily', e.target.value)}
              >
                <option value="Cairo">Cairo</option>
                <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="fmt-size">حجم الخط (fontSize)</label>
              <select
                id="fmt-size"
                className="search-input"
                value={formState.formatting.fontSize}
                onChange={(e) => handleFormattingChange('fontSize', e.target.value)}
              >
                <option value="normal">عادي (normal)</option>
                <option value="large">كبير (large)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="fmt-align">محاذاة النص (textAlign)</label>
              <select
                id="fmt-align"
                className="search-input"
                value={formState.formatting.textAlign}
                onChange={(e) => handleFormattingChange('textAlign', e.target.value)}
              >
                <option value="right">يمين (right)</option>
                <option value="justify">ضبط الأسطر (justify)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="fmt-accent">لون التمييز (accentColor)</label>
              <select
                id="fmt-accent"
                className="search-input"
                value={formState.formatting.accentColor}
                onChange={(e) => handleFormattingChange('accentColor', e.target.value)}
              >
                <option value="sage">أخضر مريمي (sage)</option>
                <option value="wood">خشبي دافئ (wood)</option>
              </select>
            </div>
          </div>

          <div
            className="editor-live-preview"
            style={{
              fontFamily: `"${formState.formatting.fontFamily}", sans-serif`,
              fontSize: formState.formatting.fontSize === 'large' ? '1.15rem' : '1rem',
              textAlign: formState.formatting.textAlign,
              borderRightColor: previewAccentColor
            }}
          >
            <strong style={{ color: previewAccentColor }}>
              معاينة مباشرة للتنسيق:
            </strong>{' '}
            <span>
              {formState.summary ||
                'هكذا سيظهر نص المقال وتنسيقه في صفحة القراءة وملف PDF المصدّر.'}
            </span>
          </div>
        </fieldset>

        <fieldset className="editor-fieldset">
          <legend>صلاحيات المقال والتصدير (permissions)</legend>

          <div className="editor-checks-grid">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={Boolean(formState.permissions.canEdit)}
                onChange={(e) => handlePermissionChange('canEdit', e.target.checked)}
              />
              <span>السماح بتعديل المقال (canEdit)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={Boolean(formState.permissions.canDelete)}
                onChange={(e) => handlePermissionChange('canDelete', e.target.checked)}
              />
              <span>السماح بحذف المقال (canDelete)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={Boolean(formState.permissions.allowDownload)}
                onChange={(e) => handlePermissionChange('allowDownload', e.target.checked)}
              />
              <span>السماح بتحميل/تصدير PDF (allowDownload)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={Boolean(formState.permissions.includeSiteBrandingOnDownload)}
                disabled={!formState.permissions.allowDownload}
                onChange={(e) =>
                  handlePermissionChange('includeSiteBrandingOnDownload', e.target.checked)
                }
              />
              <span>
                إدراج هوية الموقع في PDF (includeSiteBrandingOnDownload) —{' '}
                <small>{siteSettings?.brand?.name || siteSettings?.siteName || 'منصة منتسوري'}</small>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            إلغاء
          </button>
          <button type="submit" className="btn-primary">
            {article ? 'حفظ التعديلات' : 'نشر / حفظ المقال'}
          </button>
        </div>
      </form>
    </div>
  );
}