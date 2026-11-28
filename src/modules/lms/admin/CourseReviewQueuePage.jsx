import { sendPlatformNotification } from '../services/notificationService';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

const STATUS_META = {
  draft: { ar: 'مسودة', bg: '#F1F5F9', color: '#475569' },
  pending_review: { ar: 'بانتظار المراجعة', bg: '#FEF3C7', color: '#92400E' },
  needs_changes: { ar: 'يحتاج تعديلات', bg: '#FFEDD5', color: '#9A3412' },
  approved: { ar: 'معتمد (غير منشور)', bg: '#E0F2FE', color: '#0369A1' },
  published: { ar: 'منشور للطلاب', bg: '#ECFDF5', color: '#065F46' },
  rejected: { ar: 'مرفوض', bg: '#FEF2F2', color: '#B91C1C' },
  suspended: { ar: 'موقوف مؤقتاً', bg: '#F3F4F6', color: '#374151' },
};

export default function CourseReviewQueuePage() {
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('all');
  const [notesById, setNotesById] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      const { data } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
      if (active && Array.isArray(data)) setCourses(data);
    }
    load();
    return () => { active = false; };
  }, []);

  const updateStatus = async (course, nextStatus) => {
    const note = (notesById[course.id] || '').trim();
    setCourses((prev) =>
      prev.map((c) => (c.id === course.id ? { ...c, status: nextStatus, review_notes: note || c.review_notes } : c))
    );
    try {
      await supabase
        .from('courses')
        .update({ status: nextStatus, review_notes: note || course.review_notes || null })
        .eq('id', course.id);
      await supabase.from('audit_logs').insert({
        action: 'course_review_decision',
        resource: `course:${course.id}`,
        previous_value: course.status || 'draft',
        new_value: JSON.stringify({ status: nextStatus, note }),
      });
    } catch {
      // keep optimistic update
    }
    const label = STATUS_META[nextStatus]?.ar || nextStatus;
    setMsg(`✓ تم تحديث حالة كورس «${course.title}» إلى: ${label}`);
  };

  const visible = courses.filter((c) => {
    const st = c.status || 'published';
    if (filter === 'all') return true;
    return st === filter;
  });

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {msg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '10px 14px', borderRadius: '12px', fontWeight: 800 }}>
          {msg}
        </div>
      )}

      <div className="admin-white-panel">
        <div className="admin-white-head">
          <h3>✅ طابور مراجعة واعتماد الكورسات (7 حالات)</h3>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontWeight: 700 }}
          >
            <option value="all">كل الحالات ({courses.length})</option>
            {Object.entries(STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>{v.ar}</option>
            ))}
          </select>
        </div>

        {visible.length === 0 ? (
          <p style={{ color: '#64748B' }}>لا توجد كورسات في هذا التصنيف حالياً.</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {visible.map((c) => {
              const st = c.status || 'published';
              const meta = STATUS_META[st] || STATUS_META.draft;
              return (
                <div
                  key={c.id}
                  style={{
                    border: '1.5px solid #E2E8F0',
                    borderRadius: '14px',
                    padding: '16px',
                    background: '#F8FAFC',
                    display: 'grid',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong style={{ fontSize: '1.02rem', color: '#0F172A' }}>{c.title}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                        {Number(c.price || 0) === 0 ? 'مجاني' : `${c.price} ج.م`} • {c.instructor_name || 'منصة منتسوري'}
                      </div>
                    </div>
                    <span style={{ padding: '4px 12px', borderRadius: '999px', background: meta.bg, color: meta.color, fontWeight: 800, fontSize: '0.78rem' }}>
                      {meta.ar}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={notesById[c.id] ?? (c.review_notes || '')}
                    onChange={(e) => setNotesById((prev) => ({ ...prev, [c.id]: e.target.value }))}
                    placeholder="ملاحظات المراجعة للمدرب (تظهر له عند طلب تعديلات)..."
                    style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#FFFFFF' }}
                  />

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => updateStatus(c, 'published')} style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: '#059669', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }}>
                      اعتماد ونشر ✓
                    </button>
                    <button type="button" onClick={() => updateStatus(c, 'approved')} style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }}>
                      اعتماد فقط
                    </button>
                    <button type="button" onClick={() => updateStatus(c, 'needs_changes')} style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: '#F59E0B', color: '#111827', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }}>
                      طلب تعديلات
                    </button>
                    <button type="button" onClick={() => updateStatus(c, 'suspended')} style={{ padding: '7px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#374151', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }}>
                      إيقاف مؤقت
                    </button>
                    <button type="button" onClick={() => updateStatus(c, 'rejected')} style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: '#DC2626', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: '0.8rem' }}>
                      رفض
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}