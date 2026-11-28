import { getCourseAccessOverride, evaluateLessonAccess, verifyLessonAccessOnServer } from '../services/granularAccessService';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usePlatform } from '../../../data/platformStore';
import { LESSON_TYPE_LABELS } from '../services/coursesService';
import {
  fetchCourseDetailBySlugOrId,
  upsertLessonProgress
} from '../services/enrollmentsService';

function getEmbedUrl(provider, rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) return null;

  if (provider === 'youtube' || url.includes('youtube.com') || url.includes('youtu.be')) {
    const match =
      url.match(/[?&]v=([^&]+)/) ||
      url.match(/youtu\.be\/([^?&]+)/) ||
      url.match(/embed\/([^?&]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  }

  if (provider === 'vimeo' || url.includes('vimeo.com')) {
    const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    return match ? `https://player.vimeo.com/video/${match[1]}` : url;
  }

  return url;
}

export default function LessonPlayerPage() {
  const { slug, lessonId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, canAccessAdmin, currentUser } = usePlatform();
  const [accessOverride, setAccessOverride] = useState(null);
  const [serverAllowed, setServerAllowed] = useState(null);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [progressMap, setProgressMap] = useState({});

  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [togglingComplete, setTogglingComplete] = useState(false);

  async function loadAll() {
    setLoading(true);
    setErrorMsg('');
    const res = await fetchCourseDetailBySlugOrId(slug);
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setCourse(res.course);
    setSections(res.sections);
    setLessons(res.lessons);
    setEnrollment(res.enrollment);
    setProgressMap(res.progressMap);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const activeLesson = useMemo(
    () => lessons.find((l) => String(l.id) === String(lessonId)) || lessons[0] || null,
    [lessons, lessonId]
  );

  const activeIndex = useMemo(
    () => lessons.findIndex((l) => activeLesson && l.id === activeLesson.id),
    [lessons, activeLesson]
  );

  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson = activeIndex >= 0 && activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : null;

  useEffect(() => {
    if (activeLesson) {
      setNoteDraft(progressMap[activeLesson.id]?.student_note || '');
      setStatusMsg('');
    }
  }, [activeLesson, progressMap]);

  useEffect(() => {
    const uid = currentUser?.id || currentUser?.user_id || enrollment?.user_id;
    if (!uid || !course?.id) return;
    getCourseAccessOverride(uid, course.id).then((ov) => setAccessOverride(ov)).catch(() => {});
  }, [currentUser, enrollment, course?.id]);

  const isEnrolled = enrollment?.status === 'active' || enrollment?.status === 'completed';
  useEffect(() => {
    let alive = true;
    const uid = currentUser?.id || currentUser?.user_id || enrollment?.user_id;
    if (!uid || !course?.id || !activeLesson?.id) {
      setServerAllowed(null);
      return;
    }
    verifyLessonAccessOnServer(uid, course.id, activeLesson.section_id, activeLesson.id)
      .then((res) => { if (alive) setServerAllowed(res); })
      .catch(() => { if (alive) setServerAllowed(null); });
    return () => { alive = false; };
  }, [currentUser, enrollment, course?.id, activeLesson?.id, activeLesson?.section_id]);

  const granularCheck = evaluateLessonAccess({
    override: accessOverride,
    isEnrolled,
    isFreePreview: Boolean(activeLesson?.is_free_preview || (course?.pricing_type === 'free' && course?.access_type === 'public')),
    isAdmin: canAccessAdmin,
    sectionId: activeLesson?.section_id,
    lessonId: activeLesson?.id,
  });
  const hasFullAccess =
    (serverAllowed === false ? false : serverAllowed === true ? true : granularCheck.allowed);
  const canViewActiveLesson = activeLesson ? hasFullAccess || activeLesson.is_free_preview : false;

  const progressStats = useMemo(() => {
    const completedCount = lessons.filter((l) => progressMap[l.id]?.completed).length;
    const percent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;
    return { completedCount, percent };
  }, [lessons, progressMap]);

  async function handleToggleComplete() {
    if (!activeLesson || !course) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/courses/${slug}/learn/${activeLesson.id}` } } });
      return;
    }

    const currentCompleted = Boolean(progressMap[activeLesson.id]?.completed);
    setTogglingComplete(true);
    const res = await upsertLessonProgress({
      courseId: course.id,
      lessonId: activeLesson.id,
      completed: !currentCompleted
    });
    setTogglingComplete(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setProgressMap((prev) => ({ ...prev, [activeLesson.id]: res.progress }));
    setStatusMsg(!currentCompleted ? 'رائع! تم تحديد الدرس كمكتمل.' : 'تم إلغاء علامة إكمال الدرس.');
  }

  async function handleSaveNote(event) {
    event.preventDefault();
    if (!activeLesson || !course || !isAuthenticated) return;

    setSavingNote(true);
    const res = await upsertLessonProgress({
      courseId: course.id,
      lessonId: activeLesson.id,
      studentNote: noteDraft
    });
    setSavingNote(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setProgressMap((prev) => ({ ...prev, [activeLesson.id]: res.progress }));
    setStatusMsg('تم حفظ ملاحظتك الشخصية بنجاح.');
  }

  if (loading) {
    return (
      <section className="section-container empty-state">
        <p>جاري تجهيز قاعة الدرس...</p>
      </section>
    );
  }

  if (!course || !activeLesson) {
    return (
      <section className="section-container empty-state">
        <h2>الدرس غير متاح</h2>
        <p>{errorMsg || 'تعذر العثور على هذا الدرس.'}</p>
        <Link to={`/courses/${slug}`} className="btn-primary">
          العودة لصفحة الكورس
        </Link>
      </section>
    );
  }

  const embedUrl = getEmbedUrl(activeLesson.video_provider, activeLesson.video_url);
  const isCompleted = Boolean(progressMap[activeLesson.id]?.completed);

  return (
    <section className="section-container" style={{ maxWidth: '1240px', paddingBlock: '1.75rem 3rem' }}>
      {/* الشريط العلوي لقاعة الدرس */}
      <div className="article-read-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to={`/courses/${course.slug}`} className="back-link">
            → {course.title}
          </Link>
          <span className="mini-badge badge-ok">
            تقدمك: {progressStats.percent}% ({progressStats.completedCount}/{lessons.length})
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {prevLesson && (
            <Link to={`/courses/${course.slug}/learn/${prevLesson.id}`} className="btn-secondary">
              الدرس السابق
            </Link>
          )}
          {nextLesson && (
            <Link to={`/courses/${course.slug}/learn/${nextLesson.id}`} className="btn-primary">
              الدرس التالي
            </Link>
          )}
        </div>
      </div>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {statusMsg && (
        <div className="admin-feedback-banner">
          <span>{statusMsg}</span>
          <button type="button" className="table-action-btn" onClick={() => setStatusMsg('')}>
            ✕
          </button>
        </div>
      )}

      {/* تخطيط قاعة الدرس: المشغّل والمحتوى + قائمة الوحدات الجانبية */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 340px',
          gap: '1.5rem',
          alignItems: 'start'
        }}
      >
        {/* الجزء الرئيسي: مشغل الدرس والمعلومات */}
        <div className="article-sheet" style={{ marginBottom: 0, padding: '1.75rem' }}>
          {!canViewActiveLesson ? (
            <div className="empty-state" style={{ padding: '3rem 1.5rem' }}>
              <h2>🔒 هذا الدرس مخصص للمشتركين في الكورس</h2>
              <p>اشترك في الكورس للوصول إلى جميع الدروس والمرفقات وحفظ تقدمك.</p>
              <Link to={`/courses/${course.slug}`} className="btn-primary">
                العودة للاشتراك في الكورس
              </Link>
            </div>
          ) : (
            <>
              <div className="card-meta-top">
                <span className="category-badge">
                  {LESSON_TYPE_LABELS[activeLesson.lesson_type] || activeLesson.lesson_type}
                </span>
                {activeLesson.duration_minutes > 0 && (
                  <span className="read-time">{activeLesson.duration_minutes} دقيقة</span>
                )}
              </div>

              <h1 className="article-read-title" style={{ fontSize: '1.65rem' }}>
                {activeLesson.title}
              </h1>

              {/* مشغّل الفيديو إن وجد رابط */}
              {embedUrl && (
                <div
                  style={{
                    position: 'relative',
                    paddingTop: '56.25%',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    backgroundColor: '#111',
                    margin: '1.25rem 0'
                  }}
                >
                  <iframe
                    src={embedUrl}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      border: 'none'
                    }}
                  />
                </div>
              )}

              {/* أهداف الدرس */}
              {activeLesson.objectives && (
                <div className="article-lead" style={{ marginTop: '1rem' }}>
                  <strong>أهداف الدرس:</strong> {activeLesson.objectives}
                </div>
              )}

              {/* المحتوى النصي للدرس */}
              {activeLesson.content_text && (
                <div className="article-body-paragraphs" style={{ marginBottom: '1.5rem' }}>
                  <p style={{ whiteSpace: 'pre-line' }}>{activeLesson.content_text}</p>
                </div>
              )}

              {/* ملاحظات المدرس للطالب */}
              {activeLesson.student_notes && (
                <div className="article-quote">
                  <strong>ملاحظة المدرس:</strong> {activeLesson.student_notes}
                </div>
              )}

              {/* المرفقات وزر الإكمال */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  paddingTop: '1.25rem',
                  marginTop: '1.5rem',
                  borderTop: '1px solid var(--border-subtle)'
                }}
              >
                <button
                  type="button"
                  className={isCompleted ? 'btn-secondary' : 'btn-primary'}
                  disabled={togglingComplete}
                  onClick={handleToggleComplete}
                >
                  {isCompleted ? '✅ تم إكمال الدرس (اضغط للإلغاء)' : 'تحديد الدرس كمكتمل ✓'}
                </button>

                {activeLesson.attachment_url && activeLesson.allow_download && (
                  <a
                    href={activeLesson.attachment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                  >
                    تحميل المرفق 📎
                  </a>
                )}
              </div>

              {/* الملاحظات الشخصية للطالب */}
              {isAuthenticated && (
                <form
                  onSubmit={handleSaveNote}
                  className="comment-form"
                  style={{ marginTop: '1.75rem', marginBottom: 0 }}
                >
                  <div className="form-field">
                    <label htmlFor="student-lesson-note">ملاحظاتي الشخصية على هذا الدرس</label>
                    <textarea
                      id="student-lesson-note"
                      rows="3"
                      className="comment-textarea"
                      placeholder="اكتب ملخصك أو النقاط التي تريد تذكرها من هذا الدرس..."
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-primary" disabled={savingNote}>
                    {savingNote ? 'جاري الحفظ...' : 'حفظ الملاحظة'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        {/* الشريط الجانبي: قائمة الوحدات والدروس */}
        <aside className="feedback-card" style={{ padding: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>محتوى الكورس</h2>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: 'var(--bg-soft)',
              borderRadius: '999px',
              overflow: 'hidden',
              marginBottom: '1rem'
            }}
          >
            <div
              style={{
                width: `${progressStats.percent}%`,
                height: '100%',
                backgroundColor: 'var(--primary-sage)'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {sections.map((sec, idx) => {
              const secLessons = lessons.filter((l) => l.section_id === sec.id);
              return (
                <div key={sec.id}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      color: 'var(--primary-sage-dark)',
                      marginBottom: '0.4rem'
                    }}
                  >
                    {idx + 1}. {sec.title}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {secLessons.map((les) => {
                      const isCurrent = les.id === activeLesson.id;
                      const done = Boolean(progressMap[les.id]?.completed);
                      const openable = hasFullAccess || les.is_free_preview;
                      return (
                        <Link
                          key={les.id}
                          to={openable ? `/courses/${course.slug}/learn/${les.id}` : `/courses/${course.slug}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.5rem 0.65rem',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.86rem',
                            fontWeight: isCurrent ? 700 : 500,
                            backgroundColor: isCurrent ? 'var(--primary-sage-light)' : 'var(--bg-soft)',
                            color: isCurrent ? 'var(--primary-sage-dark)' : 'var(--text-main)',
                            border: isCurrent
                              ? '1px solid var(--primary-sage)'
                              : '1px solid transparent'
                          }}
                        >
                          <span>
                            {done ? '✅ ' : openable ? '▶ ' : '🔒 '}
                            {les.title}
                          </span>
                          {les.duration_minutes > 0 && (
                            <span className="admin-article-meta">{les.duration_minutes}د</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}