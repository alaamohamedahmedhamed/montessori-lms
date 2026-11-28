import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { getCourseAccessOverride, saveCourseAccessOverride } from '../services/granularAccessService';

export default function GranularAccessModal({ open, onClose, userId, learnerLabel, courseId, courseTitle, onSaved }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sections, setSections] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [accessMode, setAccessMode] = useState('full');
  const [selectedSections, setSelectedSections] = useState([]);
  const [selectedLessons, setSelectedLessons] = useState([]);
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!open || !userId || !courseId) return;
    let alive = true;
    setLoading(true);
    setError('');
    setSuccess('');

    Promise.all([
      supabase.from('course_sections').select('*').eq('course_id', courseId).order('order_index', { ascending: true }),
      supabase.from('course_lessons').select('*').eq('course_id', courseId).order('order_index', { ascending: true }),
      getCourseAccessOverride(userId, courseId),
    ])
      .then(([secRes, lesRes, ov]) => {
        if (!alive) return;
        setSections(secRes.data || []);
        setLessons(lesRes.data || []);
        if (ov) {
          setAccessMode(ov.access_mode || 'full');
          setSelectedSections((ov.allowed_section_ids || []).map(String));
          setSelectedLessons((ov.allowed_lesson_ids || []).map(String));
          setReason(ov.reason || '');
        } else {
          setAccessMode('full');
          setSelectedSections([]);
          setSelectedLessons([]);
          setReason('');
        }
      })
      .catch((e) => alive && setError(e?.message || 'تعذر تحميل محتوى الكورس'))
      .finally(() => alive && setLoading(false));

    return () => { alive = false; };
  }, [open, userId, courseId]);

  if (!open) return null;

  const toggleSection = (secId) => {
    const id = String(secId);
    setSelectedSections((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleLesson = (lesId) => {
    const id = String(lesId);
    setSelectedLessons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const saved = await saveCourseAccessOverride({
        userId,
        courseId,
        accessMode,
        allowedSectionIds: accessMode === 'partial' ? selectedSections : [],
        allowedLessonIds: accessMode === 'partial' ? selectedLessons : [],
        reason,
      });
      setSuccess('تم حفظ صلاحيات الوصول وتوثيقها في سجل النشاط بنجاح.');
      if (onSaved) onSaved(saved);
    } catch (err) {
      setError(err?.message || 'حدث خطأ أثناء حفظ الصلاحيات.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 680, maxHeight: '88vh', overflowY: 'auto', background: '#FFFFFF', color: '#020617', borderRadius: 20, border: '2px solid #F5A623', padding: 24, boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontWeight: 900 }}>🔐 صلاحيات الوصول الجزئي / الكامل</h3>
            <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: 4 }}>
              المتدرب: <strong>{learnerLabel || userId}</strong> • الكورس: <strong>{courseTitle || courseId}</strong>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ border: '1px solid #CBD5E1', background: '#F8FAFC', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontWeight: 800 }}>✕ إغلاق</button>
        </div>

        {loading ? (
          <div style={{ padding: 24, textAlign: 'center', fontWeight: 700 }}>جاري تحميل الوحدات والدروس...</div>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'grid', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>مستوى الوصول للكورس:</label>
              <select value={accessMode} onChange={(e) => setAccessMode(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit', fontWeight: 700 }}>
                <option value="full">✅ وصول كامل لكل الوحدات والدروس</option>
                <option value="partial">🧩 وصول جزئي (تحديد وحدات كاملة أو دروس معينة فقط)</option>
                <option value="suspended">⏸️ تعليق مؤقت للوصول</option>
                <option value="revoked">⛔ سحب صلاحية الوصول نهائياً</option>
              </select>
            </div>

            {accessMode === 'partial' && (
              <div style={{ border: '1.5px dashed #CBD5E1', borderRadius: 14, padding: 14, background: '#F8FAFC', display: 'grid', gap: 12 }}>
                <div style={{ fontWeight: 800, color: '#0D4C8F' }}>اختر الوحدات الكاملة أو الدروس المسموح بفتحها للمتدرب:</div>
                {sections.length === 0 && lessons.length === 0 ? (
                  <div style={{ fontSize: '0.86rem', color: '#64748B' }}>لا توجد وحدات أو دروس مسجلة في قاعدة البيانات لهذا الكورس حالياً.</div>
                ) : (
                  <>
                    {sections.map((sec) => {
                      const secId = String(sec.id);
                      const secChecked = selectedSections.includes(secId);
                      const secLessons = lessons.filter((l) => String(l.section_id) === secId);
                      return (
                        <div key={secId} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: 12 }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, cursor: 'pointer' }}>
                            <input type="checkbox" checked={secChecked} onChange={() => toggleSection(secId)} />
                            <span>📂 وحدة كاملة: {sec.title || `وحدة ${secId}`}</span>
                          </label>
                          {secLessons.length > 0 && (
                            <div style={{ marginTop: 8, paddingRight: 24, display: 'grid', gap: 6 }}>
                              {secLessons.map((les) => {
                                const lesId = String(les.id);
                                return (
                                  <label key={lesId} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={secChecked || selectedLessons.includes(lesId)} disabled={secChecked} onChange={() => toggleLesson(lesId)} />
                                    <span>🎬 درس: {les.title || `درس ${lesId}`}</span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {lessons.filter((l) => !l.section_id).map((les) => {
                      const lesId = String(les.id);
                      return (
                        <label key={lesId} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#FFFFFF', padding: 10, borderRadius: 10, border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                          <input type="checkbox" checked={selectedLessons.includes(lesId)} onChange={() => toggleLesson(lesId)} />
                          <span>🎬 درس مستقل: {les.title || `درس ${lesId}`}</span>
                        </label>
                      );
                    })}
                  </>
                )}
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>سبب التعديل (يُحفظ في سجل النشاط):</label>
              <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="مثال: سداد القسط الأول — فتح الوحدة الأولى فقط" style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit' }} />
            </div>

            {error && <div style={{ padding: 10, borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontWeight: 700 }}>{error}</div>}
            {success && <div style={{ padding: 10, borderRadius: 10, background: '#F0FDF4', color: '#15803D', fontWeight: 700 }}>{success}</div>}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" onClick={onClose} style={{ padding: '9px 18px', borderRadius: 10, border: '1.5px solid #CBD5E1', background: '#F8FAFC', fontWeight: 800, cursor: 'pointer' }}>إلغاء</button>
              <button type="submit" disabled={saving} style={{ padding: '9px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
                {saving ? 'جاري الحفظ...' : '💾 حفظ الصلاحيات'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
