import GranularAccessModal from './GranularAccessModal';
import { exportToExcelCsv, exportToPdfReport } from '../services/reportExportService';
import { useEffect, useMemo, useState } from 'react';
import {
  ENROLLMENT_STATUS_LABELS,
  adminDeleteEnrollment,
  adminEnrollStudent,
  adminUpdateEnrollmentStatus,
  fetchAllEnrollmentsForAdmin
} from '../services/enrollmentsService';

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [accessModal, setAccessModal] = useState(null);
  const [form, setForm] = useState({
    userId: '',
    courseId: '',
    status: 'active',
    paymentStatus: 'paid',
    accessEndsAt: ''
  });

  async function loadAll() {
    setLoading(true);
    setErrorMsg('');
    const res = await fetchAllEnrollmentsForAdmin();
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'تعذر تحميل التسجيلات.');
      return;
    }

    setEnrollments(res.enrollments || []);
    setCourses(res.courses || []);
    setUsers(res.users || []);

    setForm((prev) => ({
      ...prev,
      userId: prev.userId || res.users?.[0]?.user_id || '',
      courseId: prev.courseId || res.courses?.[0]?.id || ''
    }));
  }

  useEffect(() => {
    loadAll();
  }, []);

  const userMap = useMemo(() => {
    const map = new Map();
    users.forEach((u) => map.set(u.user_id, u));
    return map;
  }, [users]);

  const courseMap = useMemo(() => {
    const map = new Map();
    courses.forEach((c) => map.set(c.id, c));
    return map;
  }, [courses]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return enrollments;
    return enrollments.filter((e) => e.status === statusFilter);
  }, [enrollments, statusFilter]);

  async function handleManualEnroll(event) {
    event.preventDefault();
    if (!form.userId || !form.courseId) return;

    setErrorMsg('');
    setStatusMsg('');
    const res = await adminEnrollStudent({
      userId: form.userId,
      courseId: form.courseId,
      status: form.status,
      paymentStatus: form.paymentStatus,
      accessEndsAt: form.accessEndsAt || null
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setStatusMsg('تم تسجيل الطالب في الكورس بنجاح.');
    await loadAll();
  }

  async function handleStatusChange(enrollmentId, nextStatus) {
    setErrorMsg('');
    const res = await adminUpdateEnrollmentStatus(enrollmentId, nextStatus);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg('تم تحديث حالة الاشتراك.');
    await loadAll();
  }

  async function handleDelete(enrollmentId) {
    setErrorMsg('');
    const res = await adminDeleteEnrollment(enrollmentId);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg('تم إلغاء الاشتراك وحذفه.');
    await loadAll();
  }

  return (
    <div>
      <div className="admin-section-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
        <h2 style={{ margin: 0 }}>إدارة التسجيلات والاشتراكات (Enrollments)</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="table-action-btn" onClick={() => exportToExcelCsv('enrollments_report.csv', ['المتدرب', 'الكورس', 'الحالة', 'حالة الدفع'], filtered.map((e) => [userMap.get(e.user_id)?.name || e.user_id, courseMap.get(e.course_id)?.title || e.course_id, e.status || '', e.payment_status || '']))}>📊 تصدير Excel</button>
          <button type="button" className="table-action-btn" onClick={() => exportToPdfReport({ title: 'تقرير الاشتراكات والتسجيلات', subtitle: 'منصة منتسوري', headers: ['المتدرب', 'الكورس', 'الحالة', 'الدفع'], rows: filtered.map((e) => [userMap.get(e.user_id)?.name || e.user_id, courseMap.get(e.course_id)?.title || e.course_id, e.status || '', e.payment_status || '']) })}>📄 تصدير PDF</button>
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

        <fieldset className="editor-fieldset">
          <legend>+ تسجيل طالب يدوياً في كورس</legend>
          <form onSubmit={handleManualEnroll} className="editor-grid-4">
            <div className="form-group">
              <label>الطالب / المستخدم</label>
              <select
                className="search-input"
                value={form.userId}
                onChange={(e) => setForm((p) => ({ ...p, userId: e.target.value }))}
                required
              >
                {users.map((u) => (
                  <option key={u.user_id} value={u.user_id}>
                    {u.name || u.user_id.slice(0, 8)} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>الكورس</label>
              <select
                className="search-input"
                value={form.courseId}
                onChange={(e) => setForm((p) => ({ ...p, courseId: e.target.value }))}
                required
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>حالة الاشتراك والدفع</label>
              <select
                className="search-input"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                {Object.entries(ENROLLMENT_STATUS_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>انتهاء الوصول (اختياري)</label>
              <input
                type="date"
                className="search-input"
                value={form.accessEndsAt}
                onChange={(e) => setForm((p) => ({ ...p, accessEndsAt: e.target.value }))}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1', alignItems: 'flex-start' }}>
              <button type="submit" className="btn-primary">
                تسجيل الطالب الآن
              </button>
            </div>
          </form>
        </fieldset>

        <div className="admin-toolbar">
          <div className="category-filters">
            {[
              { id: 'all', label: `الكل (${enrollments.length})` },
              { id: 'active', label: 'نشط' },
              { id: 'pending', label: 'قيد الانتظار' },
              { id: 'completed', label: 'مكتمل' },
              { id: 'expired', label: 'منتهي' },
              { id: 'cancelled', label: 'ملغى' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`filter-btn ${statusFilter === tab.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="empty-state">جاري تحميل التسجيلات...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">لا توجد اشتراكات مطابقة حالياً.</div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>الكورس</th>
                  <th>حالة الاشتراك</th>
                  <th>تاريخ التسجيل</th>
                  <th>انتهاء الوصول</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{userMap.get(item.user_id)?.name || item.user_id.slice(0, 8)}</strong>
                    </td>
                    <td>
                    <div>{courseMap.get(item.course_id)?.title || item.course_id}</div>
                    <button type="button" className="table-action-btn" style={{ marginTop: 4, fontSize: '0.76rem' }} onClick={() => setAccessModal({ userId: item.user_id, learnerLabel: userMap.get(item.user_id)?.name || item.user_id, courseId: item.course_id, courseTitle: courseMap.get(item.course_id)?.title || item.course_id })}>🔐 وصول جزئي / وحدات</button>
                  </td>
                    <td>
                      <select
                        className="table-action-btn"
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      >
                        {Object.entries(ENROLLMENT_STATUS_LABELS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="admin-article-meta">
                      {new Date(item.enrolled_at).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="admin-article-meta">
                      {item.access_ends_at
                        ? new Date(item.access_ends_at).toLocaleDateString('ar-EG')
                        : 'مفتوح'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="table-action-btn danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        إلغاء وحذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    
      <GranularAccessModal
        open={Boolean(accessModal)}
        onClose={() => setAccessModal(null)}
        userId={accessModal?.userId}
        learnerLabel={accessModal?.learnerLabel}
        courseId={accessModal?.courseId}
        courseTitle={accessModal?.courseTitle}
        onSaved={() => setStatusMsg('تم حفظ صلاحيات الوصول الجزئي وتوثيقها في سجل النشاط.')}
      />
    </div>
  );
}