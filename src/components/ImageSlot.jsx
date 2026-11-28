import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlatform } from '../data/platformStore';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

function VariantIllustration({ variant }) {
  if (variant === 'certificate') {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <rect x="3" y="4" width="18" height="14" rx="2.5" />
        <path d="M7 9h10M7 13h6" />
        <circle cx="17" cy="15" r="3" />
        <path d="M16 17.5l-1 4 2-1.2 2 1.2-1-4" />
      </svg>
    );
  }
  if (variant === 'instructor') {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
      </svg>
    );
  }
  if (variant === 'hero' || variant === 'course' || variant === 'category') {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M3 7l9-4 9 4-9 4-9-4z" />
        <path d="M6 10.5v5.5c0 1.8 2.7 3 6 3s6-1.2 6-3v-5.5" />
        <path d="M21 9v6" />
      </svg>
    );
  }
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="M21 15l-5-5L5 20" />
    </svg>
  );
}

function normalizeImageInput(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean) || clean.startsWith('/') || clean.startsWith('data:image/')) {
    return clean;
  }
  return `/images/${clean}`;
}

function compressImageToDataUrl(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round((img.width || 800) * scale);
        canvas.height = Math.round((img.height || 500) * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('تعذر قراءة الصورة المختارة.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('تعذر فتح الملف.'));
    reader.readAsDataURL(file);
  });
}

export default function ImageSlot({
  src = '',
  alt = 'صورة توضيحية',
  aspectRatio = '16 / 9',
  className = '',
  placeholderText = '',
  variant = 'default',
  editPath = '/admin',
  settingKey = '',
  categoryId = '',
  courseId = '',
  onImageSaved = null
}) {
  const { siteSettings, canAccessAdmin, updateSiteSettings } = usePlatform();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [localSrc, setLocalSrc] = useState(src || '');
  const [hasError, setHasError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [urlInput, setUrlInput] = useState(src || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setLocalSrc(src || '');
    setUrlInput(src || '');
    setHasError(false);
  }, [src]);

  const cleanSrc = normalizeImageInput(localSrc);
  const isValidUrl = Boolean(cleanSrc) && !hasError;

  const isEn = siteSettings?.defaultLanguage === 'en';
  const fallbackLabel =
    placeholderText ||
    (isEn
      ? siteSettings?.images?.placeholderTextEn || 'Add Image Here'
      : siteSettings?.images?.placeholderTextAr || 'يُضاف هنا صورة');

  const canInlineSave = Boolean(settingKey || categoryId || courseId);

  async function persistImageUrl(rawUrl) {
    const cleanNext = normalizeImageInput(rawUrl);
    setSaving(true);
    setFeedback('');

    try {
      if (settingKey) {
        const res = await updateSiteSettings({ images: { [settingKey]: cleanNext } });
        if (res?.ok === false) throw new Error(res.error);
      } else if (categoryId) {
        const current = Array.isArray(siteSettings?.headerSettings?.exploreCategories)
          ? siteSettings.headerSettings.exploreCategories
          : [];
        const updated = current.map((cat) =>
          (cat.id || cat.slug) === categoryId ? { ...cat, imageUrl: cleanNext } : cat
        );
        const res = await updateSiteSettings({ headerSettings: { exploreCategories: updated } });
        if (res?.ok === false) throw new Error(res.error);
      } else if (courseId && isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('courses')
          .update({ cover_image: cleanNext })
          .eq('id', courseId);
        if (error) throw new Error(error.message);
      }

      setLocalSrc(cleanNext);
      setUrlInput(cleanNext);
      setHasError(false);
      if (typeof onImageSaved === 'function') onImageSaved(cleanNext);
      setIsEditing(false);
    } catch (err) {
      setFeedback(err?.message || 'تعذر حفظ رابط الصورة.');
    } finally {
      setSaving(false);
    }
  }

  async function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFeedback('');
    try {
      let finalUrl = '';

      if (isSupabaseConfigured && supabase) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filePath = `site-images/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('public-media')
          .upload(filePath, file, { upsert: true });

        if (!uploadError) {
          const { data: pub } = supabase.storage.from('public-media').getPublicUrl(filePath);
          finalUrl = pub?.publicUrl || '';
        }
      }

      // بديل مضمون لو الـ Storage غير متاح: ضغط الصورة وحفظها مباشرة
      if (!finalUrl) {
        finalUrl = await compressImageToDataUrl(file);
      }

      setUrlInput(finalUrl);
      await persistImageUrl(finalUrl);
    } catch (err) {
      setFeedback(err?.message || 'تعذر رفع الصورة.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleOpenEditor(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!canInlineSave) {
      navigate(editPath);
      return;
    }
    setFeedback('');
    setIsEditing((prev) => !prev);
  }

  function handleTriggerFilePicker(event) {
    event.preventDefault();
    event.stopPropagation();
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }

  return (
    <div
      className={`image-slot-frame image-slot-${variant} ${className}`.trim()}
      style={{ aspectRatio }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onClick={(e) => e.stopPropagation()}
        onChange={handleFileUpload}
      />

      {canAccessAdmin && (
        <button
          type="button"
          className="image-slot-edit-btn"
          onClick={handleOpenEditor}
          title={isEn ? 'Upload or paste image URL' : 'رفع صورة أو إضافة رابط'}
        >
          <span>✎</span>
          <span>{isEditing ? (isEn ? 'Close' : 'إغلاق') : isEn ? 'Edit Image' : 'تعديل / إضافة صورة'}</span>
        </button>
      )}

      {isValidUrl ? (
        <img
          src={cleanSrc}
          alt={alt}
          className="image-slot-img"
          loading="lazy"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="image-slot-placeholder" aria-label={fallbackLabel}>
          <span className="image-slot-illustration" aria-hidden="true">
            <VariantIllustration variant={variant} />
          </span>
          <span className="image-slot-label">{fallbackLabel}</span>
        </div>
      )}

      {isEditing && canAccessAdmin && (
        <div
          className="image-slot-inline-editor"
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
            <button
              type="button"
              className="image-upload-pill"
              style={{ border: 'none', width: '100%' }}
              disabled={uploading || saving}
              onClick={handleTriggerFilePicker}
            >
              {uploading ? 'جاري رفع وحفظ الصورة...' : '📤 اختر صورة من جهازك للرفع فوراً'}
            </button>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input
                type="text"
                dir="ltr"
                className="search-input"
                style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                placeholder="https://... أو /images/hero-montessori.jpg"
                value={urlInput}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setUrlInput(e.target.value)}
              />
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem', whiteSpace: 'nowrap' }}
                disabled={saving || uploading}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  persistImageUrl(urlInput);
                }}
              >
                {saving ? '...' : 'حفظ'}
              </button>
            </div>

            {feedback && (
              <span style={{ color: '#ffb4b4', fontSize: '0.78rem', fontWeight: 600 }}>{feedback}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}