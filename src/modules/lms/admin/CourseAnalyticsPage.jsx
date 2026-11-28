import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function CourseAnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [progress, setProgress] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    async function loadAnalytics() {
      if (!isSupabaseConfigured || !supabase) {
        setLoading(false);
        return;
      }

      const [cRes, lRes, eRes, pRes, rRes] = await Promise.all([
        supabase.from('courses').select('id, title, category_name, instructor_name, pricing_type, price, status'),
        supabase.from('course_lessons').select('id, course_id'),
        supabase.from('enrollments').select('id, course_id, user_id, status, payment_status'),
        supabase.from('lesson_progress').select('course_id, lesson_id, user_id, completed'),
        supabase.from('course_reviews').select('course_id, rating, status')
      ]);

      setCourses(cRes.data || []);
      setLessons(lRes.data || []);
      setEnrollments(eRes.data || []);
      setProgress(pRes.data || []);
      setReviews(rRes.data || []);
      setLoading(false);
    }

    loadAnalytics();
  }, []);

  const rows = useMemo(() => {
    return courses.map((course) => {
      const courseLessons = lessons.filter((l) => l.course_id === course.id);
      const courseEnrollments = enrollments.filter(
        (e) => e.course_id === course.id && e.status !== 'cancelled'
      );
      const courseProgress = progress.filter((p) => p.course_id === course.id && p.completed);
      const courseReviews = reviews.filter(
        (r) => r.course_id === course.id && r.status === 'approved'
      );

      const avgRating =
        courseReviews.length > 0
          ? (courseReviews.reduce((s, r) => s + Number(r.rating || 0), 0) / courseReviews.length).toFixed(1)
          : '—';

      const maxPossibleCompletions = courseLessons.length * courseEnrollments.length;
      const completionRate =
        maxPossibleCompletions > 0
          ? Math.round((courseProgress.length / maxPossibleCompletions) * 100)
          : 0;

      const paidCount = courseEnrollments.filter((e) => e.payment_status === 'paid').length;
      const revenue =
        course.pricing_type === 'paid' ? paidCount * Number(course.price || 0) : 0;

      return {
        id: course.id,
        title: course.title,
        instructor: course.instructor_name || 'فريق المنصة',
        lessonsCount: courseLessons.length,
        studentsCount: courseEnrollments.length,
        completionRate,
        avgRating,
        revenue
      };
    });
  }, [courses, lessons, enrollments, progress, reviews]);

  const totals = useMemo(() => {
    const totalStudents = new Set(enrollments.map((e) => e.user_id)).size;
    const totalRevenue = rows.reduce((s, r) => s + r.revenue, 0);
    const avgCompletion =
      rows.length > 0
        ? Math.round(rows.reduce((s, r) => s + r.completionRate, 0) / rows.length)
        : 0;
    return {
      totalStudents,
      totalEnrollments: enrollments.length,
      totalRevenue,
      avgCompletion
    };
  }, [enrollments, rows]);

  function handleExportCsv() {
    const header = ['الكورس', 'المدرس', 'عدد الدروس', 'عدد الطلاب', 'نسبة الإكمال %', 'التقييم', 'الإيرادات'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          `"${String(r.title).replace(/"/g, '""')}"`,
          `"${String(r.instructor).replace(/"/g, '""')}"`,
          r.lessonsCount,
          r.studentsCount,
          r.completionRate,
          r.avgRating,
          r.revenue
        ].join(',')
      )
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lms-course-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <div className="admin-section-card empty-state">جاري حساب التحليلات والتقارير...</div>;
  }

  return (
    <div>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-label">إجمالي الطلاب المسجلين</span>
          <strong className="admin-stat-value">{totals.totalStudents}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">إجمالي الاشتراكات</span>
          <strong className="admin-stat-value">{totals.totalEnrollments}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">متوسط إكمال الكورسات</span>
          <strong className="admin-stat-value">{totals.avgCompletion}%</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">إجمالي الإيرادات التقديرية</span>
          <strong className="admin-stat-value">{totals.totalRevenue} ج.م</strong>
        </div>
      </div>

      <div className="admin-section-card">
        <div className="admin-toolbar">
          <h2 style={{ margin: 0 }}>تقارير وأداء الكورسات (Course Analytics)</h2>
          <button type="button" className="btn-primary" onClick={handleExportCsv}>
            تصدير التقرير (CSV / Excel)
          </button>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>الكورس</th>
                <th>المدرس</th>
                <th>الدروس</th>
                <th>الطلاب</th>
                <th>نسبة الإكمال</th>
                <th>متوسط التقييم</th>
                <th>الإيرادات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.title}</strong>
                  </td>
                  <td>{row.instructor}</td>
                  <td>{row.lessonsCount}</td>
                  <td>{row.studentsCount}</td>
                  <td>
                    <span className="mini-badge badge-ok">{row.completionRate}%</span>
                  </td>
                  <td>★ {row.avgRating}</td>
                  <td>
                    <strong>{row.revenue} ج.م</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}