import React, { useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

export default function InstructorCourseAndCohortsPanel({ user, courses, enrollments, onCoursesChanged }) {
  const [form, setForm] = useState({
    title: '',
    price: '0',
    level: 'beginner',
    description: '',
    moduleTitle: 'الوحدة الأولى: المقدمة التطبيقية',
    lessonTitle: 'الدرس 1: الشرح العملي',
  });
  const [cohorts, setCohorts] = useState(() => {
    try {
      const saved = localStorage.getItem('montessori_instructor_cohorts');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 'c1', name: 'دفعة معلمات القاهرة — نوفمبر', courseTitle: 'أساسيات منهج المونتيسوري', studentsCount: 18, avgProgress: 74 },
          ];
    } catch {
      return [];
    }
  });
  const [cohortName, setCohortName] = useState('');
  const [cohortCourse, setCohortCourse] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmitCourse = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const slug = `${form.title.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newCourse = {
      title: form.title.trim(),
      slug,
      price: Number(form.price || 0),
      level: form.level,
      description: form.description.trim(),
      instructor_id: user?.id || null,
      instructor_name: user?.user_metadata?.full_name || user?.email || 'مدرب المنصة',
      status: 'pending_review',
    };

    try {
      const { data, error } = await supabase.from('courses').insert(newCourse).select().single();
      if (!error && data && onCoursesChanged) {
        onCoursesChanged((prev) => [data, ...prev]);
      }
    } catch {
      // ignore
    }

    setForm({
      title: '',
      price: '0',
      level: 'beginner',
      description: '',
      moduleTitle: 'الوحدة الأولى: المقدمة التطبيقية',
      lessonTitle: 'الدرس 1: الشرح العملي',
    });
    setMsg('✓ تم إنشاء الكورس وإرساله للإدارة بحالة «بانتظار المراجعة» (pending_review).');
  };

  const handleResubmitCourse = async (course) => {
    try {
      await supabase.from('courses').update({ status: 'pending_review' }).eq('id', course.id);
      if (onCoursesChanged) {
        onCoursesChanged((prev) => prev.map((c) => (c.id === course.id ? { ...c, status: 'pending_review' } : c)));
      }
      setMsg(`✓ تم إعادة إرسال كورس «${course.title}» للمراجعة بعد التعديل.`);
    } catch {
      // ignore
    }
  };

  const handleAddCohort = (e) => {
    e.preventDefault();
    if (!cohortName.trim()) return;
    const next = [
      {
        id: `coh_${Date.now()}`,
        name: cohortName.trim(),
        courseTitle: cohortCourse || courses[0]?.title || 'أساسيات منهج المونتيسوري',
        studentsCount: enrollments.length || 1,
        avgProgress: 0,
      },
      ...cohorts,
    ];
    setCohorts(next);
    localStorage.setItem('montessori_instructor_cohorts', JSON.stringify(next));
    setCohortName('');
    setMsg('✓ تم إنشاء المجموعة التعليمية بنجاح.');
  };

  const needsFixes = (courses || []).filter((c) => c.status === 'needs_changes' || c.status === 'draft');

  return (
    <div style={{ display: 'grid', gap: '18px', marginTop: '18px' }}>
      {msg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '10px 14px', borderRadius: '12px', fontWeight: 800 }}>
          {msg}
        </div>
      )}

      {needsFixes.length > 0 && (
        <div className="admin-white-panel" style={{ borderTopColor: '#F59E0B' }}>
          <div className="admin-white-head">
            <h3>⚠️ كورسات تحتاج تعديل وإعادة إرسال ({needsFixes.length})</h3>
          </div>
          {needsFixes.map((c) => (
            <div key={c.id} className="admin-list-row" style={{ flexWrap: 'wrap' }}>
              <div>
                <strong>{c.title}</strong>
                {c.review_notes && (
                  <div style={{ fontSize: '0.8rem', color: '#B45309', marginTop: '2px' }}>ملاحظة الإدارة: {c.review_notes}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleResubmitCourse(c)}
                style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }}
              >
                إعادة إرسال للمراجعة ↑
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="admin-ov-split">
        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>➕ إنشاء كورس جديد وإرساله للاعتماد</h3>
          </div>
          <form onSubmit={handleSubmitCourse} style={{ display: 'grid', gap: '10px' }}>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان الكورس" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="السعر (0 للمجاني)" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
                <option value="beginner">مبتدئ</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">متقدم</option>
              </select>
            </div>
            <input type="text" value={form.moduleTitle} onChange={(e) => setForm({ ...form, moduleTitle: e.target.value })} placeholder="اسم الوحدة الأولى" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <input type="text" value={form.lessonTitle} onChange={(e) => setForm({ ...form, lessonTitle: e.target.value })} placeholder="اسم الدرس الأول" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <textarea rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="وصف مختصر للكورس..." style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <button type="submit" style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
              إرسال الكورس للاعتماد (Pending Review)
            </button>
          </form>
        </div>

        <div className="admin-white-panel">
          <div className="admin-white-head">
            <h3>👥 المجموعات التعليمية (Cohorts)</h3>
          </div>
          <form onSubmit={handleAddCohort} style={{ display: 'grid', gap: '8px', marginBottom: '12px' }}>
            <input type="text" required value={cohortName} onChange={(e) => setCohortName(e.target.value)} placeholder="اسم المجموعة (مثلاً: دفعة ديسمبر 2026)" style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
            <select value={cohortCourse} onChange={(e) => setCohortCourse(e.target.value)} style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}>
              {(courses || []).map((c) => <option key={c.id} value={c.title}>{c.title}</option>)}
            </select>
            <button type="submit" style={{ padding: '9px 14px', borderRadius: '10px', border: 'none', background: '#F5A623', color: '#111827', fontWeight: 900, cursor: 'pointer' }}>
              + إنشاء مجموعة جديدة
            </button>
          </form>

          {cohorts.map((coh) => (
            <div key={coh.id} className="admin-list-row">
              <div>
                <strong>{coh.name}</strong>
                <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{coh.courseTitle} • {coh.studentsCount} طالب</div>
              </div>
              <span className="admin-pill-blue">متوسط {coh.avgProgress}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}