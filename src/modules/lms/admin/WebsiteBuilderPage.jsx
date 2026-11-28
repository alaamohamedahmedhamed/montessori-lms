import React, { useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { logPlatformAudit } from '../services/granularAccessService';

const BUILDER_STORAGE_KEY = 'montessori_homepage_builder_v1';

const DEFAULT_SECTIONS = [
  { id: 'hero', title: 'قسم الترحيب العلوي (Hero)', visible: true, custom: false },
  { id: 'courses', title: 'أحدث الكورسات التدريبية', visible: true, custom: false },
  { id: 'paths', title: 'المسارات التعليمية المتكاملة', visible: true, custom: false },
  { id: 'instructors', title: 'فريق المدربين والخبراء', visible: true, custom: false },
  { id: 'certificate', title: 'قسم الشهادات والتحقق', visible: true, custom: false },
  { id: 'why', title: 'لماذا منصة منتسوري؟', visible: true, custom: false },
  { id: 'articles', title: 'أحدث المقالات التربوية', visible: true, custom: false },
  { id: 'faq', title: 'الأسئلة الشائعة والنشرة البريدية', visible: true, custom: false },
];

function loadSavedSections() {
  try {
    const raw = JSON.parse(localStorage.getItem(BUILDER_STORAGE_KEY) || 'null');
    if (Array.isArray(raw) && raw.length > 0) return raw;
  } catch {}
  return DEFAULT_SECTIONS;
}

export default function WebsiteBuilderPage() {
  const [sections, setSections] = useState(loadSavedSections);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [btnText, setBtnText] = useState('اعرف المزيد');
  const [linkPreset, setLinkPreset] = useState('/#courses');
  const [customLink, setCustomLink] = useState('/#courses');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const toggleVisible = (idx) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, visible: !s.visible } : s)));
  };

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const startEdit = (sec) => {
    setEditingId(sec.id);
    setEditingTitle(sec.title);
  };

  const saveEdit = (id) => {
    if (!editingTitle.trim()) return;
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, title: editingTitle.trim() } : s)));
    setEditingId(null);
    setEditingTitle('');
  };

  const removeCustom = (id) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    setStatusMsg('تم حذف القسم المخصص من القائمة. اضغط «نشر التعديلات على الموقع» لتأكيد الحفظ.');
  };

  const handleReset = () => {
    setSections(DEFAULT_SECTIONS);
    setStatusMsg('تم استعادة الترتيب الافتراضي للأقسام. اضغط «نشر التعديلات على الموقع» لحفظه.');
  };

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setErrorMsg('يُسمح فقط بصور PNG / JPG / WEBP.');
      e.target.value = '';
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('الحد الأقصى لحجم الصورة 4 ميجابايت.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `sections/custom_${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('public-media')
        .upload(path, file, { cacheControl: '3600', upsert: true, contentType: file.type });

      if (!upErr) {
        const { data: pub } = supabase.storage.from('public-media').getPublicUrl(path);
        if (pub?.publicUrl) {
          setImageUrl(pub.publicUrl);
          return;
        }
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } catch (ex) {
      setErrorMsg(ex?.message || 'تعذر رفع الصورة.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim()) {
      setErrorMsg('يرجى كتابة عنوان القسم الجديد أولاً.');
      return;
    }
    const finalLink = linkPreset === 'custom' ? (customLink.trim() || '/#courses') : linkPreset;
    const newSec = {
      id: `custom_${Date.now()}`,
      title: title.trim(),
      description: desc.trim(),
      buttonText: btnText.trim() || 'اعرف المزيد',
      buttonLink: finalLink,
      imageUrl: imageUrl || '',
      visible: true,
      custom: true,
    };
    setSections((prev) => [...prev, newSec]);
    setTitle('');
    setDesc('');
    setBtnText('اعرف المزيد');
    setLinkPreset('/#courses');
    setCustomLink('/#courses');
    setImageUrl('');
    setStatusMsg(`✅ تمت إضافة القسم المخصص «${newSec.title}» إلى القائمة فوراً! اضغط «نشر التعديلات على الموقع» لحفظه.`);
  };

  const handlePublish = async () => {
    setPublishing(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const prevSaved = loadSavedSections();
      localStorage.setItem(BUILDER_STORAGE_KEY, JSON.stringify(sections));
      window.dispatchEvent(new CustomEvent('montessori-settings-updated', { detail: { sections } }));
      await logPlatformAudit({
        section: 'website_builder',
        action: 'publish_homepage_layout',
        resourceType: 'homepage_sections',
        resourceId: 'home',
        beforeData: { count: prevSaved.length },
        afterData: { count: sections.length, visible: sections.filter((s) => s.visible).length },
      });
      setStatusMsg('✅ تم نشر تعديلات الصفحة الرئيسية بنجاح وتوثيقها في سجل النشاط.');
    } catch (err) {
      setErrorMsg(err?.message || 'حدث خطأ أثناء نشر التعديلات.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 900 }}>🧩 منشئ الصفحة الرئيسية بدون كود</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#475569' }}>
            قائمة واحدة منظمة بدون تكرار — رتب الأقسام، عدّل نصوصها، أو أضف قسماً مخصصاً بصورة ورابط في ثانية.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="table-action-btn" onClick={() => window.open('/', '_blank')}>
            👁️ معاينة الموقع
          </button>
          <button type="button" className="table-action-btn" onClick={handleReset}>
            ↺ الترتيب الافتراضي
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            style={{ padding: '9px 18px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}
          >
            {publishing ? 'جاري النشر...' : '✓ نشر التعديلات على الموقع'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: 12, borderRadius: 12, background: '#F0FDF4', color: '#15803D', border: '1px solid #BBF7D0', fontWeight: 800 }}>
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ padding: 12, borderRadius: 12, background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', fontWeight: 800 }}>
          {errorMsg}
        </div>
      )}

      {/* قائمة الأقسام الواحدة الموحدة (بدون أي تكرار) */}
      <div style={{ display: 'grid', gap: 10 }}>
        {sections.map((sec, idx) => (
          <div
            key={sec.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              padding: '12px 16px',
              borderRadius: 14,
              background: sec.custom ? '#FFFDF7' : '#FFFFFF',
              border: '1.5px solid #E2E8F0',
              borderRight: sec.custom ? '5px solid #F5A623' : '1.5px solid #E2E8F0',
              color: '#0F172A',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <input type="checkbox" checked={sec.visible !== false} onChange={() => toggleVisible(idx)} />
              {editingId === sec.id ? (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input value={editingTitle} onChange={(e) => setEditingTitle(e.target.value)} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid #93C5FD' }} />
                  <button type="button" className="table-action-btn" onClick={() => saveEdit(sec.id)}>حفظ</button>
                  <button type="button" className="table-action-btn" onClick={() => setEditingId(null)}>إلغاء</button>
                </div>
              ) : (
                <strong>{idx + 1}. {sec.title}</strong>
              )}
              {sec.custom && (
                <span style={{ padding: '2px 10px', borderRadius: 999, background: '#FEF3C7', color: '#92400E', fontSize: '0.74rem', fontWeight: 800 }}>
                  قسم مخصص
                </span>
              )}
              <span style={{ padding: '2px 10px', borderRadius: 999, background: sec.visible !== false ? '#DCFCE7' : '#F1F5F9', color: sec.visible !== false ? '#166534' : '#64748B', fontSize: '0.75rem', fontWeight: 800 }}>
                {sec.visible !== false ? 'ظاهر' : 'مخفي'}
              </span>
              {sec.imageUrl && (
                <img src={sec.imageUrl} alt={sec.title} style={{ width: 42, height: 28, objectFit: 'cover', borderRadius: 6, border: '1px solid #CBD5E1' }} />
              )}
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button type="button" className="table-action-btn" disabled={idx === 0} onClick={() => move(idx, -1)}>↑</button>
              <button type="button" className="table-action-btn" disabled={idx === sections.length - 1} onClick={() => move(idx, 1)}>↓</button>
              <button type="button" className="table-action-btn" onClick={() => startEdit(sec)}>✏️ تعديل النص</button>
              {sec.custom && (
                <button type="button" className="table-action-btn" style={{ color: '#B91C1C', borderColor: '#FECACA' }} onClick={() => removeCustom(sec.id)}>
                  🗑️ حذف
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* نموذج إضافة قسم مخصص جديد بصورة من الجهاز + وجهة زر واضحة */}
      <form onSubmit={handleAddCustom} style={{ padding: 20, borderRadius: 18, background: '#FFFBF0', border: '1.5px solid #FDE68A', borderTop: '4px solid #F5A623', color: '#0F172A', display: 'grid', gap: 14 }}>
        <h3 style={{ margin: 0, fontWeight: 900, color: '#92400E' }}>➕ إضافة قسم مخصص جديد للصفحة الرئيسية</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 5 }}>عنوان القسم الجديد *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: برنامج تدريب الحضانات المعتمد" style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 5 }}>وصف مختصر للقسم</label>
            <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="نبذة مختصرة تظهر للزائر تحت العنوان..." style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: 12, borderRadius: 12, background: '#FFFFFF', border: '1.5px dashed #93C5FD' }}>
          <label style={{ padding: '7px 14px', borderRadius: 10, background: '#EFF6FF', color: '#1D4ED8', border: '1.5px solid #93C5FD', fontWeight: 800, fontSize: '0.84rem', cursor: uploading ? 'wait' : 'pointer' }}>
            {uploading ? '⏳ جاري رفع الصورة...' : '📤 رفع صورة للقسم من الجهاز (اختياري)'}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} onChange={handleImagePick} style={{ display: 'none' }} />
          </label>
          {imageUrl && (
            <>
              <img src={imageUrl} alt="معاينة" style={{ width: 64, height: 44, objectFit: 'cover', borderRadius: 8, border: '1.5px solid #CBD5E1' }} />
              <button type="button" className="table-action-btn" onClick={() => setImageUrl('')}>إزالة الصورة</button>
            </>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 5 }}>نص الزر داخل القسم</label>
            <input value={btnText} onChange={(e) => setBtnText(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 5 }}>وجهة / رابط الزر (أين يذهب الزائر عند الضغط؟)</label>
            <select value={linkPreset} onChange={(e) => setLinkPreset(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontFamily: 'inherit', fontWeight: 700 }}>
              <option value="/#courses">📘 قسم الكورسات (/#courses)</option>
              <option value="/#paths">🗺️ المسارات التعليمية (/#paths)</option>
              <option value="/articles">📰 صفحة المقالات (/articles)</option>
              <option value="https://wa.me/201027327095">💬 تواصل واتساب مباشر</option>
              <option value="custom">🔗 رابط خارجي مخصص...</option>
            </select>
            {linkPreset === 'custom' && (
              <input value={customLink} onChange={(e) => setCustomLink(e.target.value)} dir="ltr" placeholder="https://..." style={{ width: '100%', marginTop: 6, padding: '9px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1' }} />
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={uploading} style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#0D4C8F', color: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
            ➕ إضافة القسم للقائمة الآن
          </button>
        </div>
      </form>
    </div>
  );
}
