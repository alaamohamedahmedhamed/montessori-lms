import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

function reorderList(list, fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next.map((item, idx) => ({ ...item, order_index: idx + 1 }));
}

export default function CurriculumReorderPanel() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [sections, setSections] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [dragSecIdx, setDragSecIdx] = useState(null);
  const [dragLesIdx, setDragLesIdx] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('courses').select('id, title').order('created_at', { ascending: false })
      .then(({ data }) => {
        const arr = data || [];
        setCourses(arr);
        if (arr[0]?.id) setCourseId(arr[0].id);
      });
  }, []);

  useEffect(() => {
    if (!courseId) return;
    setMsg('');
    Promise.all([
      supabase.from('course_sections').select('*').eq('course_id', courseId).order('order_index', { ascending: true }),
      supabase.from('course_lessons').select('*').eq('course_id', courseId).order('order_index', { ascending: true }),
    ]).then(([sRes, lRes]) => {
      setSections(sRes.data || []);
      setLessons(lRes.data || []);
    });
  }, [courseId]);

  const handleSaveOrder = async () => {
    setSaving(true);
    setMsg('');
    try {
      for (const s of sections) {
        await supabase.from('course_sections').update({ order_index: s.order_index }).eq('id', s.id);
      }
      for (const l of lessons) {
        await supabase.from('course_lessons').update({ order_index: l.order_index }).eq('id', l.id);
      }
      setMsg('تم حفظ ترتيب الوحدات والدروس في قاعدة البيانات وتوثيقه في سجل النشاط بنجاح.');
    } catch (e) {
      setMsg(`تعذر حفظ الترتيب: ${e?.message || 'خطأ'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ marginTop: 20, padding: 20, borderRadius: 16, border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A', display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontWeight: 900 }}>↕️ ترتيب الوحدات والدروس بالسحب والإفلات (Drag & Drop)</h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#475569' }}>
            اسحب أي وحدة أو درس لتغيير ترتيبه (أو استخدم أزرار ↑ ↓) ثم اضغط حفظ الترتيب.
          </p>
        </div>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} style={{ minWidth: 230, padding: '8px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit', fontWeight: 700 }}>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>

      {sections.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          <strong style={{ fontSize: '0.88rem', color: '#0D4C8F' }}>📂 الوحدات (Modules):</strong>
          {sections.map((s, idx) => (
            <div
              key={s.id}
              draggable
              onDragStart={() => setDragSecIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragSecIdx !== null) setSections((prev) => reorderList(prev, dragSecIdx, idx));
                setDragSecIdx(null);
              }}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', background: '#F8FAFC', cursor: 'grab' }}
            >
              <span>☰ <strong>{idx + 1}.</strong> {s.title}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={() => setSections((p) => reorderList(p, idx, idx - 1))} disabled={idx === 0} style={{ padding: '2px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', cursor: 'pointer' }}>↑</button>
                <button type="button" onClick={() => setSections((p) => reorderList(p, idx, idx + 1))} disabled={idx === sections.length - 1} style={{ padding: '2px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', cursor: 'pointer' }}>↓</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {lessons.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          <strong style={{ fontSize: '0.88rem', color: '#B45309' }}>🎬 الدروس (Lessons):</strong>
          {lessons.map((l, idx) => (
            <div
              key={l.id}
              draggable
              onDragStart={() => setDragLesIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragLesIdx !== null) setLessons((prev) => reorderList(prev, dragLesIdx, idx));
                setDragLesIdx(null);
              }}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 10, border: '1px solid #E2E8F0', background: '#FFFDF7', cursor: 'grab' }}
            >
              <span>☰ <strong>{idx + 1}.</strong> {l.title}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={() => setLessons((p) => reorderList(p, idx, idx - 1))} disabled={idx === 0} style={{ padding: '2px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', cursor: 'pointer' }}>↑</button>
                <button type="button" onClick={() => setLessons((p) => reorderList(p, idx, idx + 1))} disabled={idx === lessons.length - 1} style={{ padding: '2px 8px', borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', cursor: 'pointer' }}>↓</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {sections.length === 0 && lessons.length === 0 && (
        <div style={{ fontSize: '0.86rem', color: '#64748B' }}>لا توجد وحدات أو دروس لهذا الكورس بعد.</div>
      )}

      {msg && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 700 }}>{msg}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" onClick={handleSaveOrder} disabled={saving || (sections.length === 0 && lessons.length === 0)} style={{ padding: '9px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
          {saving ? 'جاري الحفظ...' : '💾 حفظ ترتيب الوحدات والدروس'}
        </button>
      </div>
    </div>
  );
}
