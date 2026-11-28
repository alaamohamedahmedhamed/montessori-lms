import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../../../lib/supabaseClient';
import {
  COURSE_STATUS_META,
  fetchCourseReviewHistory,
  transitionCourseStatus
} from '../services/courseReviewService';

export default function CourseReviewQueuePage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [history, setHistory] = useState([]);
  const [notes, setNotes] = useState('');
  const [finalPrice, setFinalPrice] = useState('');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadCourses() {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('updated_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      setCourses(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function handleSelectCourse(course) {
    setSelectedCourse(course);
    setNotes(course.review_notes || '');
    setFinalPrice(course.price ?? course.proposed_price ?? 0);
    setFeedback('');
    setErrorMsg('');
    const h = await fetchCourseReviewHistory(course.id);
    setHistory(h);
  }

  async function handleDecision(nextStatus) {
    if (!selectedCourse || busy) return;
    if ((nextStatus === 'needs_changes' || nextStatus === 'rejected') && !notes.trim()) {
      setErrorMsg('يرجى كتابة ملاحظات واضحة للمدرب عند طلب تعديلات أو الرفض.');
      return;
    }
    setBusy(true);
    setErrorMsg('');
    setFeedback('');
    const res = await transitionCourseStatus({
      courseId: selectedCourse.id,
      nextStatus,
      notes: notes.trim(),
      finalPrice
    });
    setBusy(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    const label = COURSE_STATUS_META[nextStatus]?.labelAr || nextStatus;
    setFeedback(`تم تحديث حالة الكورس إلى "${label}" وتسجيل القرار في السجل.`);
    await loadCourses();
    const updatedHistory = await fetchCourseReviewHistory(selectedCourse.id);
    setHistory(updatedHistory);
    setSelectedCourse((prev) => (prev ? { ...prev, status: nextStatus, price: Number(finalPrice) || prev.price } : null));
  }

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return courses;
    return courses.filter((c) => c.status === statusFilter);
  }, [courses, statusFilter]);

  return (
    <div className="admin-section-card">
      <div className="admin-toolbar">
        <div>
          <h2 style={{ margin: '0 0 0.25rem' }}>طابور مراجعة واعتماد الكورسات</h2>
          <p className="admin-article-meta" style={{ margin: 0 }}>
            راجع كورسات المدربين، حدد السعر النهائي، ووافق أو اطلب تعديلات مع حفظ السجل الكامل.
          </p>
        </div>

        <select
          className="search-input"
          style={{ maxWidth: '240px', fontWeight: 700 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">كل الحالات ({courses.length})</option>
          {Object.entries(COURSE_STATUS_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.labelAr}
            </option>
          ))}
        </select>
      </div>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
      {feedback && (
        <div className="admin-feedback-banner">
          <span>{feedback}</span>
          <button type="button" className="table-action-btn" onClick={() => setFeedback('')}>
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="empty-state">جاري تحميل الكورسات...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">لا توجد كورسات في هذه الحالة حالياً.</div>
      ) : (
        <div className="admin-table-wrapper" style={{ marginBottom: '1.5rem' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>الكورس</th>
                <th>الحالة</th>
                <th>السعر المقترح / النهائي</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((course) => {
                const meta = COURSE_STATUS_META[course.status] || {
                  labelAr: course.status,
                  badgeClass: 'badge-muted'
                };
                return (
                  <tr key={course.id}>
                    <td>
                      <strong>{course.title}</strong>
                      <div className="admin-article-meta">{course.instructor_name || 'المنصة'}</div>
                    </td>
                    <td>
                      <span className={`mini-badge ${meta.badgeClass}`}>{meta.labelAr}</span>
                    </td>
                    <td>
                      {Number(course.price) > 0 ? `${course.price} ج.م` : 'مجاني'}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="table-action-btn"
                          onClick={() => handleSelectCourse(course)}
                        >
                          مراجعة واتخاذ قرار
                        </button>
                        <Link to={`/courses/${course.slug || course.id}`} className="table-action-btn">
                          معاينة
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedCourse && (
        <div className="editor-fieldset">
          <legend>قرار المراجعة: {selectedCourse.title}</legend>
          <div className="editor-grid-2">
            <div className="form-group">
              <label>السعر النهائي المعتمد (ج.م — 0 يعني مجاني)</label>
              <input
                type="number"
                min="0"
                step="1"
                className="search-input"
                value={finalPrice}
                onChange={(e) => setFinalPrice(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>ملاحظات الإدارة للمدرب</label>
              <input
                type="text"
                className="search-input"
                placeholder="اكتب سبب الطلب أو ملاحظات التعديل..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="table-actions" style={{ marginTop: '0.75rem' }}>
            <button type="button" className="btn-primary" disabled={busy} onClick={() => handleDecision('published')}>
              ✓ موافقة ونشر فوراً
            </button>
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => handleDecision('approved')}>
              موافقة (جاهز للنشر)
            </button>
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => handleDecision('needs_changes')}>
              طلب تعديلات
            </button>
            <button type="button" className="table-action-btn danger" disabled={busy} onClick={() => handleDecision('rejected')}>
              رفض الكورس
            </button>
            <button type="button" className="table-action-btn danger" disabled={busy} onClick={() => handleDecision('suspended')}>
              إيقاف مؤقت
            </button>
          </div>

          <div style={{ marginTop: '1.25rem' }}>
            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>
              سجل قرارات المراجعة ({history.length})
            </strong>
            {history.length === 0 ? (
              <p className="admin-article-meta">لا توجد قرارات مسجلة لهذا الكورس بعد.</p>
            ) : (
              <ul style={{ margin: 0, paddingInlineStart: '1.25rem', fontSize: '0.88rem' }}>
                {history.map((item) => (
                  <li key={item.id} style={{ marginBottom: '0.35rem' }}>
                    <strong>{item.actor_name}</strong>: {item.from_status || '—'} ←{' '}
                    <strong>{COURSE_STATUS_META[item.to_status]?.labelAr || item.to_status}</strong>
                    {item.notes ? ` — "${item.notes}"` : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}