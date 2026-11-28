import CourseCoverUploader from './CourseCoverUploader';
import { useState } from 'react';
import {
  COURSE_LEVEL_LABELS,
  COURSE_STATUS_LABELS,
  createCourseRemote,
  slugifyCourseTitle,
  updateCourseRemote
} from '../services/coursesService';
import CurriculumBuilder from './CurriculumBuilder';

const STEPS = [
  { id: 1, label: '1. المعلومات الأساسية' },
  { id: 2, label: '2. إعدادات التسعير' },
  { id: 3, label: '3. محتوى الكورس (الوحدات والدروس)' },
  { id: 4, label: '4. إعدادات الوصول' },
  { id: 5, label: '5. المراجعة والنشر' }
];

function buildInitialCourse(course, defaultInstructor = 'فريق المنصة') {
  if (!course) {
    return {
      title: '',
      slug: '',
      short_description: '',
      description: '',
      cover_image: '',
      thumbnail_url: '',
      intro_video_url: '',
      category_name: 'أساسيات المونتيسوري',
      subcategory: '',
      instructor_name: defaultInstructor,
      level: 'beginner',
      language: 'ar',
      tagsText: '',
      pricing_type: 'free',
      price: 0,
      compare_at_price: '',
      discount_percent: 0,
      offer_starts_at: '',
      offer_ends_at: '',
      allow_coupons: true,
      allow_free_enrollment: true,
      bundle_enabled: false,
      access_type: 'public',
      drip_enabled: false,
      access_starts_at: '',
      access_ends_at: '',
      allow_free_preview: true,
      status: 'draft',
      scheduled_publish_at: ''
    };
  }

  return {
    title: course.title || '',
    slug: course.slug || '',
    short_description: course.short_description || '',
    description: course.description || '',
    cover_image: course.cover_image || '',
    thumbnail_url: course.thumbnail_url || '',
    intro_video_url: course.intro_video_url || '',
    category_name: course.category_name || 'عام',
    subcategory: course.subcategory || '',
    instructor_name: course.instructor_name || defaultInstructor,
    level: course.level || 'beginner',
    language: course.language || 'ar',
    tagsText: Array.isArray(course.tags) ? course.tags.join(', ') : '',
    pricing_type: course.pricing_type || 'free',
    price: course.price ?? 0,
    compare_at_price: course.compare_at_price ?? '',
    discount_percent: course.discount_percent ?? 0,
    offer_starts_at: course.offer_starts_at ? course.offer_starts_at.slice(0, 10) : '',
    offer_ends_at: course.offer_ends_at ? course.offer_ends_at.slice(0, 10) : '',
    allow_coupons: course.allow_coupons !== false,
    allow_free_enrollment: course.allow_free_enrollment !== false,
    bundle_enabled: Boolean(course.bundle_enabled),
    access_type: course.access_type || 'public',
    drip_enabled: Boolean(course.drip_enabled),
    access_starts_at: course.access_starts_at ? course.access_starts_at.slice(0, 10) : '',
    access_ends_at: course.access_ends_at ? course.access_ends_at.slice(0, 10) : '',
    allow_free_preview: course.allow_free_preview !== false,
    status: course.status || 'draft',
    scheduled_publish_at: course.scheduled_publish_at ? course.scheduled_publish_at.slice(0, 16) : ''
  };
}

export default function CourseWizard({
  course = null,
  categories = [],
  defaultInstructor = 'فريق المنصة',
  onSaved,
  onCancel
}) {
  const [step, setStep] = useState(1);
  const [savedCourseId, setSavedCourseId] = useState(course?.id || null);
  const [form, setForm] = useState(() => buildInitialCourse(course, defaultInstructor));
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  function toDbPayload(overrideStatus) {
    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    return {
      title: form.title.trim(),
      slug: form.slug.trim() || slugifyCourseTitle(form.title),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      cover_image: form.cover_image.trim(),
      thumbnail_url: form.thumbnail_url.trim(),
      intro_video_url: form.intro_video_url.trim(),
      category_name: form.category_name.trim() || 'عام',
      subcategory: form.subcategory.trim(),
      instructor_name: form.instructor_name.trim() || defaultInstructor,
      level: form.level,
      language: form.language,
      tags,
      pricing_type: form.pricing_type,
      price: form.pricing_type === 'paid' ? Number(form.price) || 0 : 0,
      compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      discount_percent: Number(form.discount_percent) || 0,
      offer_starts_at: form.offer_starts_at || null,
      offer_ends_at: form.offer_ends_at || null,
      allow_coupons: form.allow_coupons,
      allow_free_enrollment: form.allow_free_enrollment,
      bundle_enabled: form.bundle_enabled,
      access_type: form.access_type,
      drip_enabled: form.drip_enabled,
      access_starts_at: form.access_starts_at || null,
      access_ends_at: form.access_ends_at || null,
      allow_free_preview: form.allow_free_preview,
      status: overrideStatus || form.status,
      scheduled_publish_at: form.scheduled_publish_at || null
    };
  }

  async function persistCourse(overrideStatus, closeAfter = false) {
    if (!form.title.trim()) {
      setErrorMsg('يرجى إدخال اسم الكورس أولاً في المرحلة 1.');
      setStep(1);
      return null;
    }

    setErrorMsg('');
    setSaving(true);
    const payload = toDbPayload(overrideStatus);

    const res = savedCourseId
      ? await updateCourseRemote(savedCourseId, payload)
      : await createCourseRemote(payload);

    setSaving(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return null;
    }

    setSavedCourseId(res.course.id);
    setForm((prev) => ({ ...prev, slug: res.course.slug, status: res.course.status }));

    if (closeAfter && onSaved) {
      onSaved(res.course);
    }
    return res.course;
  }

  async function handleGoToStep(targetStep) {
    if (targetStep === 3 && !savedCourseId) {
      const created = await persistCourse('draft', false);
      if (!created) return;
    }
    setStep(targetStep);
  }

  return (
    <div className="admin-section-card">
      <div className="editor-header">
        <div>
          <h2 style={{ margin: '0 0 0.25rem' }}>
            {savedCourseId ? `تعديل الكورس: ${form.title || ''}` : 'إنشاء كورس جديد (معالج 5 مراحل)'}
          </h2>
          <p className="admin-article-meta" style={{ margin: 0 }}>
            تُحفظ البيانات مباشرة في Supabase مع فحص الصلاحيات من جهة الخادم.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          العودة لقائمة الكورسات
        </button>
      </div>

      <div className="admin-tabs-bar" style={{ marginBottom: '1.5rem' }}>
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`filter-btn ${step === s.id ? 'active' : ''}`}
            onClick={() => handleGoToStep(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {errorMsg && <div className="editor-error-box">{errorMsg}</div>}

      {step === 1 && (
        <div>
          <div className="editor-grid-2">
            <div className="form-group">
              <label>اسم الكورس *</label>
              <input
                type="text"
                className="search-input"
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title,
                    slug: savedCourseId ? p.slug : slugifyCourseTitle(title)
                  }));
                }}
                required
              />
            </div>
            <div className="form-group">
              <label>رابط URL (Slug)</label>
              <input
                type="text"
                dir="ltr"
                className="search-input"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label>وصف مختصر</label>
            <input
              type="text"
              className="search-input"
              value={form.short_description}
              onChange={(e) => setForm((p) => ({ ...p, short_description: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>وصف تفصيلي للكورس</label>
            <textarea
              rows="4"
              className="search-input"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="editor-grid-4">
            <div className="form-group">
              <label>التصنيف الرئيسي</label>
              <select
                className="search-input"
                value={form.category_name}
                onChange={(e) => setForm((p) => ({ ...p, category_name: e.target.value }))}
              >
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.name_ar}>
                      {cat.name_ar}
                    </option>
                  ))
                ) : (
                  <option value="أساسيات المونتيسوري">أساسيات المونتيسوري</option>
                )}
              </select>
            </div>

            <div className="form-group">
              <label>التصنيف الفرعي</label>
              <input
                type="text"
                className="search-input"
                value={form.subcategory}
                onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>مستوى الكورس</label>
              <select
                className="search-input"
                value={form.level}
                onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))}
              >
                {Object.entries(COURSE_LEVEL_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>اللغة</label>
              <select
                className="search-input"
                value={form.language}
                onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
              >
                <option value="ar">العربية</option>
                <option value="en">English</option>
                <option value="both">العربية والإنجليزية</option>
              </select>
            </div>
          </div>

          <div className="editor-grid-2">
            <div className="form-group">
              <label>المدرس المسؤول</label>
              <input
                type="text"
                className="search-input"
                value={form.instructor_name}
                onChange={(e) => setForm((p) => ({ ...p, instructor_name: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>الكلمات المفتاحية (Tags مفصولة بفاصلة)</label>
              <input
                type="text"
                className="search-input"
                placeholder="مونتيسوري, أطفال, تربية"
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
              />
            </div>
          </div>

          <div className="editor-grid-2">
            <div className="form-group">
              <label>رابط صورة الغلاف</label>
              <input
                type="url"
                dir="ltr"
                className="search-input"
                placeholder="https://..."
                value={form.cover_image}
                onChange={(e) => setForm((p) => ({ ...p, cover_image: e.target.value }))}
              />
                <CourseCoverUploader currentUrl={form.cover_image} onUploaded={(url) => ((e) => setForm((p) => ({ ...p, cover_image: e.target.value })))({ target: { value: url } })} />
            </div>
            <div className="form-group">
              <label>رابط الفيديو التعريفي</label>
              <input
                type="url"
                dir="ltr"
                className="search-input"
                placeholder="https://..."
                value={form.intro_video_url}
                onChange={(e) => setForm((p) => ({ ...p, intro_video_url: e.target.value }))}
              />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="editor-grid-4">
            <div className="form-group">
              <label>نوع التسعير</label>
              <select
                className="search-input"
                value={form.pricing_type}
                onChange={(e) => setForm((p) => ({ ...p, pricing_type: e.target.value }))}
              >
                <option value="free">كورس مجاني</option>
                <option value="paid">كورس مدفوع</option>
              </select>
            </div>

            <div className="form-group">
              <label>السعر الحالي</label>
              <input
                type="number"
                min="0"
                className="search-input"
                disabled={form.pricing_type === 'free'}
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>السعر قبل الخصم</label>
              <input
                type="number"
                min="0"
                className="search-input"
                disabled={form.pricing_type === 'free'}
                value={form.compare_at_price}
                onChange={(e) => setForm((p) => ({ ...p, compare_at_price: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>نسبة الخصم %</label>
              <input
                type="number"
                min="0"
                max="100"
                className="search-input"
                disabled={form.pricing_type === 'free'}
                value={form.discount_percent}
                onChange={(e) => setForm((p) => ({ ...p, discount_percent: e.target.value }))}
              />
            </div>
          </div>

          <div className="editor-grid-2">
            <div className="form-group">
              <label>تاريخ بداية العرض</label>
              <input
                type="date"
                className="search-input"
                disabled={form.pricing_type === 'free'}
                value={form.offer_starts_at}
                onChange={(e) => setForm((p) => ({ ...p, offer_starts_at: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>تاريخ نهاية العرض</label>
              <input
                type="date"
                className="search-input"
                disabled={form.pricing_type === 'free'}
                value={form.offer_ends_at}
                onChange={(e) => setForm((p) => ({ ...p, offer_ends_at: e.target.value }))}
              />
            </div>
          </div>

          <fieldset className="editor-fieldset">
            <legend>خيارات الاشتراك والخصومات</legend>
            <div className="editor-checks-grid">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.allow_coupons}
                  onChange={(e) => setForm((p) => ({ ...p, allow_coupons: e.target.checked }))}
                />
                <span>السماح بكوبونات الخصم</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.allow_free_enrollment}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, allow_free_enrollment: e.target.checked }))
                  }
                />
                <span>إمكانية التسجيل المجاني</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.bundle_enabled}
                  onChange={(e) => setForm((p) => ({ ...p, bundle_enabled: e.target.checked }))}
                />
                <span>متاح ضمن باقات الاشتراك</span>
              </label>
            </div>
          </fieldset>
        </div>
      )}

      {step === 3 && (
        <div>
          {savedCourseId ? (
            <CurriculumBuilder courseId={savedCourseId} />
          ) : (
            <div className="empty-state">
              <p>احفظ الكورس كمسودة أولاً لتتمكن من إضافة الوحدات والدروس.</p>
            </div>
          )}
        </div>
      )}

      {step === 4 && (
        <div>
          <div className="editor-grid-2">
            <div className="form-group">
              <label>صلاحية الوصول للكورس</label>
              <select
                className="search-input"
                value={form.access_type}
                onChange={(e) => setForm((p) => ({ ...p, access_type: e.target.value }))}
              >
                <option value="public">متاح للجميع</option>
                <option value="enrolled">للطلاب المسجلين فقط</option>
                <option value="bundle">للمشتركين في باقة محددة</option>
                <option value="paid">متاح بعد الشراء فقط</option>
              </select>
            </div>
            <div className="form-group">
              <label>جدولة فتح الدروس (Drip Content)</label>
              <label className="checkbox-row" style={{ marginTop: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={form.drip_enabled}
                  onChange={(e) => setForm((p) => ({ ...p, drip_enabled: e.target.checked }))}
                />
                <span>فتح الدروس تدريجياً حسب الجدول</span>
              </label>
            </div>
          </div>

          <div className="editor-grid-2">
            <div className="form-group">
              <label>تاريخ بداية الوصول</label>
              <input
                type="date"
                className="search-input"
                value={form.access_starts_at}
                onChange={(e) => setForm((p) => ({ ...p, access_starts_at: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>تاريخ انتهاء الوصول</label>
              <input
                type="date"
                className="search-input"
                value={form.access_ends_at}
                onChange={(e) => setForm((p) => ({ ...p, access_ends_at: e.target.value }))}
              />
            </div>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.allow_free_preview}
              onChange={(e) => setForm((p) => ({ ...p, allow_free_preview: e.target.checked }))}
            />
            <span>إتاحة الدروس المحددة كمعاينة مجانية للتجربة قبل الاشتراك</span>
          </label>
        </div>
      )}

      {step === 5 && (
        <div>
          <div className="editor-live-preview" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ marginTop: 0 }}>ملخص الكورس قبل النشر</h3>
            <p>
              <strong>العنوان:</strong> {form.title || '—'} | <strong>التصنيف:</strong>{' '}
              {form.category_name} | <strong>المستوى:</strong> {COURSE_LEVEL_LABELS[form.level]}
            </p>
            <p>
              <strong>التسعير:</strong>{' '}
              {form.pricing_type === 'paid' ? `${form.price} ج.م` : 'مجاني'} |{' '}
              <strong>الحالة الحالية:</strong> {COURSE_STATUS_LABELS[form.status] || form.status}
            </p>
          </div>

          <div className="form-group">
            <label>جدولة النشر (اختياري)</label>
            <input
              type="datetime-local"
              className="search-input"
              style={{ maxWidth: '300px' }}
              value={form.scheduled_publish_at}
              onChange={(e) => setForm((p) => ({ ...p, scheduled_publish_at: e.target.value }))}
            />
          </div>

          <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="btn-secondary"
              disabled={saving}
              onClick={() => persistCourse('draft', true)}
            >
              حفظ كمسودة
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={saving}
              onClick={() => persistCourse('in_review', true)}
            >
              إرسال للمراجعة
            </button>
            {form.scheduled_publish_at && (
              <button
                type="button"
                className="btn-secondary"
                disabled={saving}
                onClick={() => persistCourse('scheduled', true)}
              >
                جدولة النشر
              </button>
            )}
            <button
              type="button"
              className="btn-primary"
              disabled={saving}
              onClick={() => persistCourse('published', true)}
            >
              {saving ? 'جاري الحفظ...' : 'نشر فوري وتحديث الكورس'}
            </button>
          </div>
        </div>
      )}

      <div className="modal-actions" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
        {step > 1 && (
          <button type="button" className="btn-secondary" onClick={() => setStep(step - 1)}>
            السابق
          </button>
        )}
        {step < 5 && (
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => handleGoToStep(step + 1)}
          >
            {saving ? 'جاري الحفظ...' : 'التالي'}
          </button>
        )}
      </div>
    </div>
  );
}