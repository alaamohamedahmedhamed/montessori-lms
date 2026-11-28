import { useMemo, useState } from 'react';
import {
  getArticleRatingStats,
  readStoredFeedback,
  saveStoredFeedback
} from '../data/articlesData';
import { usePlatform } from '../data/platformStore';

export default function ArticleFeedback({ article }) {
  const { siteSettings, currentUser, isSupabaseMode, addComment } = usePlatform();
  const [feedback, setFeedback] = useState(() => readStoredFeedback(article.id));
  const [hoveredStar, setHoveredStar] = useState(0);
  const [authorName, setAuthorName] = useState(() => currentUser?.name || '');
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const permissions = article.permissions || {};
  const engagement = siteSettings.engagementSettings || {};

  const canShowRatings =
    engagement.enableRatings !== false && permissions.showRatings !== false;
  const canRate = canShowRatings && permissions.allowRatings !== false;

  const canShowComments =
    engagement.enableComments !== false && permissions.showComments !== false;
  const canComment = canShowComments && permissions.allowComments !== false;

  const ratingStats = useMemo(() => {
    return getArticleRatingStats({
      ratings: {
        totalScore: (article.ratings?.totalScore || 0) + feedback.extraScore,
        count: (article.ratings?.count || 0) + feedback.extraCount
      }
    });
  }, [article.ratings, feedback.extraScore, feedback.extraCount]);

  const visibleComments = useMemo(() => {
    const baseComments = Array.isArray(article.comments) ? article.comments : [];
    const combined = isSupabaseMode ? baseComments : [...feedback.comments, ...baseComments];
    return combined
      .filter((comment) => comment.approved !== false && comment.status !== 'hidden')
      .map((comment) => ({
        ...comment,
        authorName: comment.authorName || comment.author || 'زائر',
        text: comment.text || comment.content || ''
      }));
  }, [article.comments, feedback.comments, isSupabaseMode]);

  if (!canShowRatings && !canShowComments) {
    return null;
  }

  function handleSelectStar(stars) {
    if (!canRate) return;

    const previousUserRating = feedback.userRating || 0;
    const nextFeedback = {
      ...feedback,
      extraScore: feedback.extraScore - previousUserRating + stars,
      extraCount: previousUserRating > 0 ? feedback.extraCount : feedback.extraCount + 1,
      userRating: stars
    };

    setFeedback(nextFeedback);
    saveStoredFeedback(article.id, nextFeedback);
  }

  async function handleSubmitComment(event) {
    event.preventDefault();
    if (!canComment || isSubmitting) return;

    const cleanName = (authorName || currentUser?.name || '').trim();
    const cleanText = commentText.trim();

    if (!cleanName || !cleanText) {
      setErrorMessage('يرجى كتابة الاسم ونص التعليق قبل الإرسال.');
      setStatusMessage('');
      return;
    }

    const requiresApproval = Boolean(engagement.requireCommentApproval);
    setErrorMessage('');
    setStatusMessage('');
    setIsSubmitting(true);

    const result = await addComment(article.id, {
      authorName: cleanName,
      text: cleanText,
      requiresApproval
    });

    setIsSubmitting(false);

    if (result?.ok === false) {
      setErrorMessage(result.error || 'تعذر إرسال التعليق حالياً.');
      return;
    }

    if (!currentUser?.name) {
      setAuthorName('');
    }
    setCommentText('');
    setStatusMessage(
      requiresApproval
        ? 'تم استلام تعليقك وسيظهر بعد مراجعة المشرف.'
        : 'شكراً لك! تم نشر تعليقك بنجاح.'
    );
  }

  const activeStars = hoveredStar || feedback.userRating;

  return (
    <section className="article-feedback-section" aria-label="التقييم والتعليقات">
      {canShowRatings && (
        <div className="feedback-card rating-card">
          <div className="rating-header">
            <div>
              <h2>تقييم القراء للمقال</h2>
              <p className="feedback-subtitle">
                {ratingStats.count > 0
                  ? `متوسط التقييم: ${ratingStats.average} من 5 (${ratingStats.count} تقييم)`
                  : 'كن أول من يقيّم هذا المقال'}
              </p>
            </div>

            <div className="rating-score-pill" aria-label={`التقييم ${ratingStats.average} من 5`}>
              <span className="rating-star-icon" aria-hidden="true">★</span>
              <span>{ratingStats.average || '—'}</span>
            </div>
          </div>

          {canRate ? (
            <div className="rating-interactive">
              <span className="rating-prompt">
                {feedback.userRating > 0
                  ? `تقييمك الحالي: ${feedback.userRating} من 5 (يمكنك تعديله بالضغط على النجوم):`
                  : 'ما مدى استفادتك من هذا المقال؟'}
              </span>

              <div
                className="stars-picker"
                role="group"
                aria-label="اختر تقييمك من 1 إلى 5 نجوم"
                onMouseLeave={() => setHoveredStar(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-btn ${star <= activeStars ? 'filled' : ''}`}
                    aria-label={`تقييم ${star} من 5 نجوم`}
                    aria-pressed={feedback.userRating === star}
                    onMouseEnter={() => setHoveredStar(star)}
                    onClick={() => handleSelectStar(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="permission-muted-note">
              إضافة تقييمات جديدة مغلقة لهذا المقال حالياً.
            </p>
          )}
        </div>
      )}

      {canShowComments && (
        <div className="feedback-card comments-card">
          <div className="comments-header">
            <h2>التعليقات ({visibleComments.length})</h2>
          </div>

          {canComment ? (
            <form className="comment-form" onSubmit={handleSubmitComment}>
              <div className="form-field">
                <label htmlFor="comment-author">الاسم</label>
                <input
                  id="comment-author"
                  type="text"
                  className="comment-input"
                  placeholder="مثال: أ. فاطمة أو أم كريم"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-field">
                <label htmlFor="comment-text">تعليقك أو تجربتك</label>
                <textarea
                  id="comment-text"
                  rows="3"
                  className="comment-textarea"
                  placeholder="شاركنا رأيك أو سؤالك حول المقال..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              {errorMessage && <p className="form-feedback error">{errorMessage}</p>}
              {statusMessage && <p className="form-feedback success">{statusMessage}</p>}

              <button type="submit" className="btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'جاري الإرسال...' : 'إرسال التعليق'}
              </button>
            </form>
          ) : (
            <p className="permission-muted-note">
              إضافة تعليقات جديدة مغلقة لهذا المقال حالياً وفق إعدادات الصلاحيات.
            </p>
          )}

          {visibleComments.length === 0 ? (
            <p className="no-comments-note">لا توجد تعليقات منشورة بعد.</p>
          ) : (
            <ul className="comments-list">
              {visibleComments.map((comment) => (
                <li key={comment.id} className="comment-item">
                  <div className="comment-avatar" aria-hidden="true">
                    {comment.authorName.trim().charAt(0) || 'ق'}
                  </div>
                  <div className="comment-body">
                    <div className="comment-meta">
                      <strong>{comment.authorName}</strong>
                      <span className="comment-date">{comment.date}</span>
                      {comment.rating > 0 && (
                        <span className="comment-rating-badge">
                          ★ {comment.rating}/5
                        </span>
                      )}
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}