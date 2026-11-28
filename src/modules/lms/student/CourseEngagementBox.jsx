import { useEffect, useMemo, useState } from 'react';
import { usePlatform } from '../../../data/platformStore';
import {
  addCourseCommentRemote,
  fetchCourseEngagement,
  submitCourseReviewRemote
} from '../services/assessmentsService';

export default function CourseEngagementBox({ courseId }) {
  const { currentUser, isAuthenticated } = usePlatform();
  const [reviews, setReviews] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [replyToId, setReplyToId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  async function loadEngagement() {
    if (!courseId) return;
    setLoading(true);
    const data = await fetchCourseEngagement(courseId);
    setReviews(data.reviews || []);
    setComments(data.comments || []);
    setLoading(false);
  }

  useEffect(() => {
    loadEngagement();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'approved'),
    [reviews]
  );

  const reviewStats = useMemo(() => {
    const count = approvedReviews.length;
    const avg =
      count > 0
        ? (approvedReviews.reduce((s, r) => s + Number(r.rating || 0), 0) / count).toFixed(1)
        : '—';
    const dist = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: approvedReviews.filter((r) => Number(r.rating) === star).length
    }));
    return { count, avg, dist };
  }, [approvedReviews]);

  const rootComments = useMemo(
    () => comments.filter((c) => !c.parent_id && c.status === 'approved'),
    [comments]
  );

  function getReplies(parentId) {
    return comments.filter((c) => c.parent_id === parentId && c.status === 'approved');
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();
    if (!isAuthenticated) return;
    setErrorMsg('');
    setStatusMsg('');

    const res = await submitCourseReviewRemote({
      courseId,
      authorName: currentUser?.name || 'طالب',
      rating,
      reviewText
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setReviewText('');
    setStatusMsg('تم حفظ تقييمك ومراجعتك بنجاح.');
    await loadEngagement();
  }

  async function handleCommentSubmit(event) {
    event.preventDefault();
    if (!isAuthenticated || !commentText.trim()) return;
    setErrorMsg('');
    setStatusMsg('');

    const res = await addCourseCommentRemote({
      courseId,
      authorName: currentUser?.name || 'طالب',
      content: commentText
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setCommentText('');
    setStatusMsg('تمت إضافة تعليقك بنجاح.');
    await loadEngagement();
  }

  async function handleReplySubmit(parentId) {
    if (!isAuthenticated || !replyText.trim()) return;
    setErrorMsg('');

    const res = await addCourseCommentRemote({
      courseId,
      parentId,
      authorName: currentUser?.name || 'طالب',
      content: replyText
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setReplyToId(null);
    setReplyText('');
    await loadEngagement();
  }

  if (loading) {
    return <div className="feedback-card empty-state">جاري تحميل التقييمات والمناقشات...</div>;
  }

  return (
    <div className="article-feedback-section" style={{ marginTop: '1.5rem' }}>
      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {statusMsg && <div className="admin-feedback-banner">{statusMsg}</div>}

      {/* قسم التقييمات والمراجعات */}
      <div className="feedback-card">
        <div className="rating-header">
          <div>
            <h2>تقييمات ومراجعات الكورس ({reviewStats.count})</h2>
            <p className="feedback-subtitle">
              {reviewStats.count > 0
                ? `متوسط التقييم: ${reviewStats.avg} من 5`
                : 'كن أول من يقيّم هذا الكورس'}
            </p>
          </div>
          <div className="rating-score-pill">
            <span className="rating-star-icon">★</span>
            <span>{reviewStats.avg}</span>
          </div>
        </div>

        {/* توزيع النجوم */}
        {reviewStats.count > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1.25rem' }}>
            {reviewStats.dist.map((row) => {
              const pct = Math.round((row.count / reviewStats.count) * 100);
              return (
                <div key={row.star} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem' }}>
                  <span style={{ width: '48px' }}>★ {row.star}</span>
                  <div style={{ flex: 1, height: '8px', backgroundColor: 'var(--bg-soft)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: 'var(--star-gold)' }} />
                  </div>
                  <span style={{ width: '36px', textAlign: 'left' }}>{row.count}</span>
                </div>
              );
            })}
          </div>
        )}

        {isAuthenticated ? (
          <form onSubmit={handleReviewSubmit} className="comment-form">
            <div className="rating-interactive">
              <span className="rating-prompt">اختر تقييمك للكورس:</span>
              <div className="stars-picker">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-btn ${star <= rating ? 'filled' : ''}`}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="form-field">
              <textarea
                rows="2"
                className="comment-textarea"
                placeholder="اكتب مراجعتك حول محتوى الكورس..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              إرسال التقييم
            </button>
          </form>
        ) : (
          <p className="permission-muted-note">سجّل دخولك لتتمكن من تقييم الكورس وكتابة مراجعة.</p>
        )}

        {approvedReviews.length > 0 && (
          <ul className="comments-list">
            {approvedReviews.map((rev) => (
              <li key={rev.id} className="comment-item">
                <div className="comment-avatar">{rev.author_name?.charAt(0) || 'ط'}</div>
                <div className="comment-body">
                  <div className="comment-meta">
                    <strong>{rev.author_name}</strong>
                    <span className="comment-rating-badge">★ {rev.rating}/5</span>
                    <span className="comment-date">
                      {new Date(rev.created_at).toLocaleDateString('ar-EG')}
                    </span>
                  </div>
                  {rev.review_text && <p className="comment-text">{rev.review_text}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* قسم الأسئلة والمناقشات المتداخلة */}
      <div className="feedback-card">
        <div className="comments-header">
          <h2>الأسئلة والمناقشات ({rootComments.length})</h2>
        </div>

        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <div className="form-field">
              <textarea
                rows="2"
                className="comment-textarea"
                placeholder="اكتب سؤالك أو تعليقك حول الكورس..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary">
              إضافة تعليق
            </button>
          </form>
        ) : (
          <p className="permission-muted-note">سجّل دخولك للمشاركة في الأسئلة والمناقشات.</p>
        )}

        {rootComments.length === 0 ? (
          <p className="no-comments-note">لا توجد مناقشات بعد. ابدأ بأول سؤال!</p>
        ) : (
          <ul className="comments-list">
            {rootComments.map((c) => {
              const replies = getReplies(c.id);
              return (
                <li key={c.id} className="comment-item" style={{ flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'flex', gap: '0.85rem', width: '100%' }}>
                    <div className="comment-avatar">{c.author_name?.charAt(0) || 'ط'}</div>
                    <div className="comment-body">
                      <div className="comment-meta">
                        <strong>{c.author_name}</strong>
                        <span className="comment-date">
                          {new Date(c.created_at).toLocaleDateString('ar-EG')}
                        </span>
                      </div>
                      <p className="comment-text">{c.content}</p>
                      {isAuthenticated && (
                        <button
                          type="button"
                          className="table-action-btn"
                          style={{ marginTop: '0.4rem' }}
                          onClick={() => setReplyToId(replyToId === c.id ? null : c.id)}
                        >
                          رد
                        </button>
                      )}
                    </div>
                  </div>

                  {replyToId === c.id && (
                    <div style={{ display: 'flex', gap: '0.5rem', width: '100%', paddingInlineStart: '3rem' }}>
                      <input
                        type="text"
                        className="search-input"
                        placeholder="اكتب ردك هنا..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleReplySubmit(c.id)}
                      >
                        إرسال
                      </button>
                    </div>
                  )}

                  {replies.length > 0 && (
                    <ul className="comments-list" style={{ width: '100%', paddingInlineStart: '3rem' }}>
                      {replies.map((rep) => (
                        <li key={rep.id} className="comment-item" style={{ backgroundColor: 'var(--bg-soft)' }}>
                          <div className="comment-avatar">{rep.author_name?.charAt(0) || 'م'}</div>
                          <div className="comment-body">
                            <div className="comment-meta">
                              <strong>{rep.author_name}</strong>
                              <span className="comment-date">
                                {new Date(rep.created_at).toLocaleDateString('ar-EG')}
                              </span>
                            </div>
                            <p className="comment-text">{rep.content}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}