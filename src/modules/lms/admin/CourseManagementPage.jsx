import CourseActionsDropdown from './CourseActionsDropdown';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../../data/platformStore';
import ConfirmModal from '../../../components/ConfirmModal';
import {
  COURSE_LEVEL_LABELS,
  COURSE_STATUS_LABELS,
  deleteCourseRemote,
  duplicateCourseRemote,
  fetchAllCoursesForAdmin,
  updateCourseRemote
} from '../services/coursesService';
import CourseWizard from './CourseWizard';

export default function CourseManagementPage() {
  const { currentUser } = usePlatform();
  const [courses, setCourses] = useState([]);
  const [lessonsCountMap, setLessonsCountMap] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pricingFilter, setPricingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updated_at');

  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  async function loadCourses() {
    setLoading(true);
    setErrorMsg('');
    const res = await fetchAllCoursesForAdmin();
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setCourses(res.courses);
    setLessonsCountMap(res.lessonsCountMap);
    setCategories(res.categories);
  }

  useEffect(() => {
    loadCourses();
  }, []);

  const kpis = useMemo(() => {
    const totalLessons = Object.values(lessonsCountMap).reduce((sum, n) => sum + n, 0);
    return {
      total: courses.length,
      published: courses.filter((c) => c.status === 'published').length,
      drafts: courses.filter((c) => c.status === 'draft').length,
      inReview: courses.filter((c) => c.status === 'in_review').length,
      archived: courses.filter((c) => c.status === 'archived').length,
      free: courses.filter((c) => c.pricing_type === 'free').length,
      paid: courses.filter((c) => c.pricing_type === 'paid').length,
      totalLessons
    };
  }, [courses, lessonsCountMap]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = courses.filter((course) => {
      const matchStatus =
        statusFilter === 'all'
          ? course.status !== 'archived'
          : course.status === statusFilter;
      const matchPricing =
        pricingFilter === 'all' || course.pricing_type === pricingFilter;
      const matchQuery =
        !q ||
        course.title?.toLowerCase().includes(q) ||
        course.category_name?.toLowerCase().includes(q) ||
        course.instructor_name?.toLowerCase().includes(q);
      return matchStatus && matchPricing && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_desc') return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === 'title') return String(a.title || '').localeCompare(String(b.title || ''), 'ar');
      return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
    });
  }, [courses, searchQuery, statusFilter, pricingFilter, sortBy]);

  async function handleTogglePublish(course) {
    setErrorMsg('');
    const nextStatus = course.status === 'published' ? 'draft' : 'published';
    const res = await updateCourseRemote(course.id, { status: nextStatus });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(
      nextStatus === 'published'
        ? `تم نشر كورس "${course.title}" بنجاح.`
        : `تم إلغاء نشر كورس "${course.title}" وتحويله لمسودة.`
    );
    await loadCourses();
  }

  async function handleToggleArchive(course) {
    setErrorMsg('');
    const isArchived = course.status === 'archived';
    const res = await updateCourseRemote(course.id, {
      status: isArchived ? 'draft' : 'archived',
      archived_at: isArchived ? null : new Date().toISOString()
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(
      isArchived
        ? `تمت استعادة كورس "${course.title}" من الأرشيف كمسودة.`
        : `تمت أرشفة كورس "${course.title}".`
    );
    await loadCourses();
  }

  async function handleDuplicate(course) {
    setErrorMsg('');
    const res = await duplicateCourseRemote(course);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم نسخ كورس "${course.title}" مع وحداته ودروسه بنجاح.`);
    await loadCourses();
  }

  async function handleConfirmDelete() {
    if (!courseToDelete) return;
    setErrorMsg('');
    const res = await deleteCourseRemote(courseToDelete.id, courseToDelete.title);
    setCourseToDelete(null);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم حذف كورس "${courseToDelete.title}" نهائياً.`);
    await loadCourses();
  }

  if (wizardOpen) {
    return (
      <CourseWizard
        course={editingCourse}
        categories={categories}
        defaultInstructor={currentUser?.name || 'فريق المنصة'}
        onSaved={async (savedCourse) => {
          setWizardOpen(false);
          setEditingCourse(null);
          setStatusMsg(`تم حفظ كورس "${savedCourse.title}" بنجاح.`);
          await loadCourses();
        }}
        onCancel={() => {
          setWizardOpen(false);
          setEditingCourse(null);
        }}
      />
    );
  }

  return (
    <div>
      {/* لوحة الإحصائيات العامة للكورسات */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-label">إجمالي الكورسات</span>
          <strong className="admin-stat-value">{kpis.total}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">الكورسات المنشورة</span>
          <strong className="admin-stat-value">{kpis.published}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">مسودات / مراجعة</span>
          <strong className="admin-stat-value">
            {kpis.drafts} / {kpis.inReview}
          </strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">مجانية / مدفوعة</span>
          <strong className="admin-stat-value">
            {kpis.free} / {kpis.paid}
          </strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">إجمالي الدروس</span>
          <strong className="admin-stat-value">{kpis.totalLessons}</strong>
        </div>
      </div>

      <div className="admin-section-card">
        <div className="admin-toolbar">
          <div>
            <h2 style={{ margin: '0 0 0.2rem' }}>إدارة الكورسات (Course Management)</h2>
            <p className="admin-article-meta" style={{ margin: 0 }}>
              إنشاء وتعديل وأرشفة ونسخ الكورسات وبناء الوحدات والدروس بـ 12 نوع محتوى.
            </p>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setEditingCourse(null);
              setWizardOpen(true);
            }}
          >
            + إضافة كورس جديد
          </button>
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

        <div className="admin-toolbar" style={{ marginTop: '1rem' }}>
          <input
            type="search"
            className="search-input"
            placeholder="ابحث باسم الكورس أو التصنيف أو المدرس..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="category-filters">
            {[
              { id: 'all', label: 'النشطة' },
              { id: 'published', label: 'منشور' },
              { id: 'draft', label: 'مسودة' },
              { id: 'in_review', label: 'قيد المراجعة' },
              { id: 'archived', label: `الأرشيف (${kpis.archived})` }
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

            <select
              className="table-action-btn"
              value={pricingFilter}
              onChange={(e) => setPricingFilter(e.target.value)}
            >
              <option value="all">كل الأسعار</option>
              <option value="free">مجاني فقط</option>
              <option value="paid">مدفوع فقط</option>
            </select>

            <select
              className="table-action-btn"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="updated_at">الأحدث تحديثاً</option>
              <option value="price_desc">الأعلى سعراً</option>
              <option value="title">ترتيب أبجدي</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">جاري تحميل الكورسات من قاعدة البيانات...</div>
        ) : filteredCourses.length === 0 ? (
          <div className="empty-state">لا توجد كورسات تطابق البحث أو الفلتر الحالي.</div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الكورس</th>
                  <th>التصنيف والمستوى</th>
                  <th>المدرس</th>
                  <th>السعر</th>
                  <th>الدروس</th>
                  <th>الحالة</th>
                  <th>آخر تحديث</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <div className="admin-article-cell">
                        <strong className="admin-article-title">{course.title}</strong>
                        <span className="admin-article-meta" dir="ltr">
                          /{course.slug}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">{course.category_name || 'عام'}</span>
                      <div className="admin-article-meta" style={{ marginTop: '0.2rem' }}>
                        {COURSE_LEVEL_LABELS[course.level] || course.level}
                      </div>
                    </td>
                    <td>{course.instructor_name || 'فريق المنصة'}</td>
                    <td>
                      <strong>
                        {course.pricing_type === 'paid' && Number(course.price) > 0
                          ? `${course.price} ج.م`
                          : 'مجاني'}
                      </strong>
                    </td>
                    <td>{lessonsCountMap[course.id] || 0} درس</td>
                    <td>
                      <span
                        className={`status-pill ${
                          course.status === 'published' ? 'status-published' : 'status-draft'
                        }`}
                      >
                        {COURSE_STATUS_LABELS[course.status] || course.status}
                      </span>
                    </td>
                    <td className="admin-article-meta">
                      {course.updated_at
                        ? new Date(course.updated_at).toLocaleDateString('ar-EG')
                        : '—'}
                    </td>
                    <td>
<CourseActionsDropdown>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="table-action-btn"
                          onClick={() => {
                            setEditingCourse(course);
                            setWizardOpen(true);
                          }}
                        >
                          تعديل ومنهج
                        </button>
                        <Link
                          to={`/courses/${course.slug || course.id}`}
                          className="table-action-btn"
                        >
                          معاينة
                        </Link>
                        {course.status !== 'archived' && (
                          <button
                            type="button"
                            className="table-action-btn"
                            onClick={() => handleTogglePublish(course)}
                          >
                            {course.status === 'published' ? 'إلغاء النشر' : 'نشر'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="table-action-btn"
                          onClick={() => handleDuplicate(course)}
                        >
                          نسخ
                        </button>
                        <button
                          type="button"
                          className="table-action-btn"
                          onClick={() => handleToggleArchive(course)}
                        >
                          {course.status === 'archived' ? 'استعادة' : 'أرشفة'}
                        </button>
                        <button
                          type="button"
                          className="table-action-btn danger"
                          onClick={() => setCourseToDelete(course)}
                        >
                          حذف
                        </button>
                      </div>
                    </CourseActionsDropdown>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(courseToDelete)}
        title="تأكيد حذف الكورس نهائياً"
        message={`هل أنت متأكد من حذف كورس "${courseToDelete?.title || ''}" وجميع وحداته ودروسه؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="نعم، احذف الكورس"
        cancelLabel="تراجع"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCourseToDelete(null)}
      />
    </div>
  );
}