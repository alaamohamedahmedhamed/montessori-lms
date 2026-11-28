import { useEffect, useState } from 'react';
import { usePlatform } from '../../../data/platformStore';

export const DEFAULT_BUILDER_SECTIONS = [
  { id: 'hero', type: 'builtin', label: 'قسم الترحيب العلوي (Hero)', enabled: true, titleAr: '', descAr: '' },
  { id: 'trust_stats', type: 'builtin', label: 'شريط الإحصائيات الموثّقة', enabled: true, titleAr: '', descAr: '' },
  { id: 'categories', type: 'builtin', label: 'التصنيفات التعليمية', enabled: true, titleAr: 'التصنيفات التعليمية', descAr: 'اختر التخصص المناسب لرحلتك التعليمية.' },
  { id: 'courses', type: 'builtin', label: 'أحدث الكورسات والفلاتر', enabled: true, titleAr: 'أحدث الكورسات', descAr: '' },
  { id: 'learning_paths', type: 'builtin', label: 'المسارات التعليمية', enabled: true, titleAr: 'المسارات التعليمية', descAr: '' },
  { id: 'instructors', type: 'builtin', label: 'المدربون المميزون', enabled: true, titleAr: 'المدربون المميزون', descAr: '' },
  { id: 'why_choose_us', type: 'builtin', label: 'لماذا تختار منصتنا؟', enabled: true, titleAr: 'لماذا تختار منصتنا؟', descAr: '' },
  { id: 'certificates', type: 'builtin', label: 'قسم الشهادات والتحقق', enabled: true, titleAr: '', descAr: '' },
  { id: 'articles', type: 'builtin', label: 'أحدث المقالات التربوية', enabled: true, titleAr: '', descAr: '' },
  { id: 'faq_newsletter', type: 'builtin', label: 'الأسئلة الشائعة والنشرة البريدية', enabled: true, titleAr: '', descAr: '' }
];

export default function WebsiteBuilderPage() {
  const { siteSettings, updateSiteSettings } = usePlatform();
  const [sections, setSections] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const [editingId, setEditingId] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [newSection, setNewSection] = useState({
    titleAr: '',
    descAr: '',
    ctaLabel: 'اعرف المزيد',
    ctaLink: '/#courses'
  });

  useEffect(() => {
    const saved = siteSettings?.homepageBuilder?.sections;
    if (Array.isArray(saved) && saved.length > 0) {
      setSections(saved);
    } else {
      setSections(DEFAULT_BUILDER_SECTIONS);
    }
  }, [siteSettings?.homepageBuilder?.sections]);

  function moveSection(fromIdx, toIdx) {
    if (toIdx < 0 || toIdx >= sections.length || fromIdx === toIdx) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setFeedback('');
  }

  function handleDragStart(idx) {
    setDragIndex(idx);
  }

  function handleDrop(targetIdx) {
    if (dragIndex === null || dragIndex === targetIdx) return;
    moveSection(dragIndex, targetIdx);
    setDragIndex(null);
  }

  function toggleEnabled(id) {
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, enabled: !sec.enabled } : sec))
    );
  }

  function updateSectionField(id, field, value) {
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, [field]: value } : sec))
    );
  }

  function handleAddCustomSection(event) {
    event.preventDefault();
    if (!newSection.titleAr.trim()) return;
    const customItem = {
      id: `custom-${Date.now()}`,
      type: 'custom',
      label: `قسم مخصص: ${newSection.titleAr.trim()}`,
      enabled: true,
      titleAr: newSection.titleAr.trim(),
      descAr: newSection.descAr.trim(),
      ctaLabel: newSection.ctaLabel.trim(),
      ctaLink: newSection.ctaLink.trim() || '/#courses'
    };
    setSections((prev) => [...prev, customItem]);
    setNewSection({ titleAr: '', descAr: '', ctaLabel: 'اعرف المزيد', ctaLink: '/#courses' });
    setFeedback('تمت إضافة القسم المخصص إلى المسودة. اضغط "نشر التعديلات" لحفظه على الموقع.');
  }

  function handleDeleteCustomSection(id) {
    setSections((prev) => prev.filter((sec) => sec.id !== id));
    if (editingId === id) setEditingId('');
  }

  function handleResetDefault() {
    setSections(DEFAULT_BUILDER_SECTIONS);
    setFeedback('تمت استعادة الترتيب الافتراضي في المسودة. اضغط "نشر التعديلات" لتأكيد الحفظ.');
  }

  async function handlePublish() {
    setSaving(true);
    setErrorMsg('');
    setFeedback('');
    const res = await updateSiteSettings({
      homepageBuilder: {
        sections,
        updatedAt: new Date().toISOString()
      }
    });
    setSaving(false);
    if (res?.ok === false) {
      setErrorMsg(res.error || 'تعذر حفظ إعدادات منشئ الموقع.');
      return;
    }
    setFeedback('✓ تم نشر الترتيب وتعديلات الأقسام على الصفحة الرئيسية بنجاح!');
  }

  return (
    <div className="admin-section-card">
      <div className="admin-toolbar">
        <div>
          <h2 style={{ margin: '0 0 0.25rem' }}>منشئ الصفحة الرئيسية بدون كود (Website Builder)</h2>
          <p className="admin-article-meta" style={{ margin: 0 }}>
            اسحب الأقسام لإعادة ترتيبها أو استخدم أزرار ↑ ↓، عدّل العناوين، أضف أقساماً مخصصة، ثم عاين وانشر.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? 'إغلاق المعاينة' : '👁 معاينة قبل النشر'}
          </button>
          <button type="button" className="btn-secondary" onClick={handleResetDefault}>
            ↺ الترتيب الافتراضي
          </button>
          <button type="button" className="btn-primary" disabled={saving} onClick={handlePublish}>
            {saving ? 'جاري النشر...' : '✓ نشر التعديلات على الموقع'}
          </button>
        </div>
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

      {showPreview && (
        <div
          className="editor-fieldset"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--primary-sage)' }}
        >
          <legend>
            معاينة الترتيب النهائي للصفحة الرئيسية ({sections.filter((s) => s.enabled).length} قسم ظاهر)
          </legend>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {sections
              .filter((s) => s.enabled)
              .map((sec, idx) => (
                <div
                  key={`preview-${sec.id}`}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    backgroundColor: sec.type === 'custom' ? 'var(--primary-sage-light)' : 'var(--bg-soft)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                >
                  <div>
                    <strong>
                      {idx + 1}. {sec.titleAr || sec.label}
                    </strong>
                    {sec.descAr && (
                      <div className="admin-article-meta" style={{ marginTop: '0.15rem' }}>
                        {sec.descAr}
                      </div>
                    )}
                  </div>
                  <span className="mini-badge badge-ok">
                    {sec.type === 'custom' ? 'قسم مخصص' : 'قسم أساسي'}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
        {sections.map((sec, idx) => {
          const isEditing = editingId === sec.id;
          return (
            <div
              key={sec.id}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className="admin-stat-card"
              style={{
                opacity: sec.enabled ? 1 : 0.6,
                borderColor: dragIndex === idx ? 'var(--primary-sage)' : undefined,
                cursor: 'grab'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span style={{ fontWeight: 800, color: 'var(--text-muted)' }}>☰ {idx + 1}</span>
                  <label className="checkbox-row" style={{ margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={sec.enabled}
                      onChange={() => toggleEnabled(sec.id)}
                    />
                    <strong>{sec.titleAr || sec.label}</strong>
                  </label>
                  <span className={`mini-badge ${sec.enabled ? 'badge-ok' : 'badge-muted'}`}>
                    {sec.enabled ? 'ظاهر' : 'مخفي'}
                  </span>
                </div>

                <div className="table-actions">
                  <button
                    type="button"
                    className="table-action-btn"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, idx - 1)}
                    title="تحريك لأعلى"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="table-action-btn"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, idx + 1)}
                    title="تحريك لأسفل"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="table-action-btn"
                    onClick={() => setEditingId(isEditing ? '' : sec.id)}
                  >
                    {isEditing ? 'إغلاق التعديل' : '✎ تعديل النص'}
                  </button>
                  {sec.type === 'custom' && (
                    <button
                      type="button"
                      className="table-action-btn danger"
                      onClick={() => handleDeleteCustomSection(sec.id)}
                    >
                      حذف
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <div
                  className="editor-grid-2"
                  style={{
                    marginTop: '0.9rem',
                    paddingTop: '0.9rem',
                    borderTop: '1px solid var(--border-subtle)'
                  }}
                >
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>عنوان القسم</label>
                    <input
                      type="text"
                      className="search-input"
                      placeholder={sec.label}
                      value={sec.titleAr || ''}
                      onChange={(e) => updateSectionField(sec.id, 'titleAr', e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>وصف مختصر للقسم (اختياري)</label>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="وصف يظهر أسفل عنوان القسم..."
                      value={sec.descAr || ''}
                      onChange={(e) => updateSectionField(sec.id, 'descAr', e.target.value)}
                    />
                  </div>
                  {sec.type === 'custom' && (
                    <>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>نص الزر (CTA)</label>
                        <input
                          type="text"
                          className="search-input"
                          value={sec.ctaLabel || ''}
                          onChange={(e) => updateSectionField(sec.id, 'ctaLabel', e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>رابط الزر</label>
                        <input
                          type="text"
                          dir="ltr"
                          className="search-input"
                          value={sec.ctaLink || ''}
                          onChange={(e) => updateSectionField(sec.id, 'ctaLink', e.target.value)}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <fieldset className="editor-fieldset">
        <legend>+ إضافة قسم مخصص جديد للصفحة الرئيسية</legend>
        <form onSubmit={handleAddCustomSection}>
          <div className="editor-grid-2">
            <div className="form-group">
              <label>عنوان القسم الجديد</label>
              <input
                type="text"
                className="search-input"
                placeholder="مثال: برنامج تدريب الحضانات المعتمد"
                value={newSection.titleAr}
                onChange={(e) => setNewSection((p) => ({ ...p, titleAr: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>الوصف</label>
              <input
                type="text"
                className="search-input"
                placeholder="نبذة مختصرة عن القسم..."
                value={newSection.descAr}
                onChange={(e) => setNewSection((p) => ({ ...p, descAr: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>نص الزر</label>
              <input
                type="text"
                className="search-input"
                value={newSection.ctaLabel}
                onChange={(e) => setNewSection((p) => ({ ...p, ctaLabel: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>رابط الزر</label>
              <input
                type="text"
                dir="ltr"
                className="search-input"
                value={newSection.ctaLink}
                onChange={(e) => setNewSection((p) => ({ ...p, ctaLink: e.target.value }))}
              />
            </div>
          </div>
          <button type="submit" className="btn-secondary">
            + إضافة القسم إلى المسودة
          </button>
        </form>
      </fieldset>
    </div>
  );
}