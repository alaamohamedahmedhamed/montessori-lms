import React, { useEffect, useRef, useState } from 'react';
import {
  HERO_DEFAULT_SLIDES,
  getSiteSettings,
  getUiText,
  jumpToSectionWith3D,
} from '../siteConfig';

const SLIDE_DEFAULT_LINKS = [
  { url: '/courses/montessori-basics-course', label: 'عرض كورس أساسيات المونتيسوري', labelEn: 'View Montessori Basics' },
  { url: '/courses/practical-life-course', label: 'عرض كورس الحياة العملية', labelEn: 'View Practical Life' },
  { url: '/#paths', label: 'استعراض المسارات التعليمية', labelEn: 'View Learning Paths' },
  { url: '/courses/classroom-environment-course', label: 'عرض كورس البيئة الصفية', labelEn: 'View Classroom Setup' },
];

export default function Hero({
  siteSettings = {},
  isAdmin = false,
  onUpdateSettings,
  isEditing = false,
}) {
  const [liveSettings, setLiveSettings] = useState(() => ({
    ...getSiteSettings(),
    ...siteSettings,
  }));

  useEffect(() => {
    setLiveSettings((prev) => ({ ...prev, ...siteSettings }));
  }, [siteSettings]);

  useEffect(() => {
    const onSettingsUpdated = (e) => {
      if (e.detail) setLiveSettings((prev) => ({ ...prev, ...e.detail }));
    };
    window.addEventListener('montessori-settings-updated', onSettingsUpdated);
    return () => window.removeEventListener('montessori-settings-updated', onSettingsUpdated);
  }, []);

  const lang = liveSettings?.language || 'ar';
  const txt = getUiText(lang);

  const slides =
    Array.isArray(liveSettings?.heroSlides) && liveSettings.heroSlides.length > 0
      ? liveSettings.heroSlides
      : HERO_DEFAULT_SLIDES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showImageEditor, setShowImageEditor] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customLinkUrl, setCustomLinkUrl] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (activeIndex >= slides.length) setActiveIndex(0);
  }, [slides.length, activeIndex]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const currentSlide = slides[activeIndex] || slides[0];
  const defaultSlide = HERO_DEFAULT_SLIDES[activeIndex] || HERO_DEFAULT_SLIDES[0];
  const defaultLink = SLIDE_DEFAULT_LINKS[activeIndex % SLIDE_DEFAULT_LINKS.length];
  const targetUrl = currentSlide?.linkUrl || defaultLink.url;
  const targetLabel =
    lang === 'en'
      ? currentSlide?.linkLabelEn || defaultLink.labelEn
      : currentSlide?.linkLabel || defaultLink.label;

  const handleSlideClick = () => {
    if (!targetUrl) return;
    if (targetUrl.startsWith('/#') || targetUrl.startsWith('#')) {
      const id = targetUrl.replace(/^\/?#/, '');
      jumpToSectionWith3D(id);
    } else {
      window.location.assign(targetUrl);
    }
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && onUpdateSettings) {
        const updatedSlides = slides.map((s, idx) =>
          idx === activeIndex ? { ...s, image: reader.result } : s
        );
        onUpdateSettings({ ...liveSettings, heroSlides: updatedSlides });
        setShowImageEditor(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCustomSlide = (e) => {
    e.preventDefault();
    if (!onUpdateSettings) return;
    const updatedSlides = slides.map((s, idx) =>
      idx === activeIndex
        ? {
            ...s,
            image: customImageUrl.trim() || s.image,
            title: customTitle.trim() || s.title,
            linkUrl: customLinkUrl.trim() || s.linkUrl,
          }
        : s
    );
    onUpdateSettings({ ...liveSettings, heroSlides: updatedSlides });
    setCustomImageUrl('');
    setCustomTitle('');
    setCustomLinkUrl('');
    setShowImageEditor(false);
  };

  const handleAddSlide = () => {
    if (!onUpdateSettings || !customImageUrl.trim()) return;
    const newSlide = {
      id: `slide-${Date.now()}`,
      image: customImageUrl.trim(),
      badge: 'صورة مضافة',
      badgeEn: 'Added Slide',
      title: customTitle.trim() || 'تجربة تعليمية متكاملة',
      titleEn: customTitle.trim() || 'Complete Learning Experience',
      caption: 'محتوى مرئي تفاعلي في منصة منتسوري',
      captionEn: 'Interactive visual content at Montessori Platform',
      linkUrl: customLinkUrl.trim() || '/#courses',
    };
    const updatedSlides = [...slides, newSlide];
    onUpdateSettings({ ...liveSettings, heroSlides: updatedSlides });
    setActiveIndex(updatedSlides.length - 1);
    setCustomImageUrl('');
    setCustomTitle('');
    setCustomLinkUrl('');
    setShowImageEditor(false);
  };

  const heroCtaDisplay =
    lang === 'en'
      ? txt.heroCta
      : liveSettings?.heroCtaText && liveSettings.heroCtaText !== 'استكشف الكورسات'
      ? liveSettings.heroCtaText
      : txt.heroCta;

  return (
    <section id="hero" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-content">
          <span className="hero-badge">
            {lang === 'en' ? txt.heroBadge : liveSettings?.heroBadge || txt.heroBadge}
          </span>

          <h1 className="hero-title">
            {lang === 'en' ? txt.heroTitle : liveSettings?.heroTitle || txt.heroTitle}
          </h1>

          <p className="hero-subtitle">
            {lang === 'en' ? txt.heroSubtitle : liveSettings?.heroSubtitle || txt.heroSubtitle}
          </p>

          <div className="hero-actions">
            <button
              type="button"
              onClick={() => jumpToSectionWith3D('courses')}
              className="btn btn-primary hero-btn-primary"
            >
              {String(heroCtaDisplay || '').replace(/\s*وافتح الكورسات/g, '')}
            </button>
            <button
              type="button"
              onClick={() => jumpToSectionWith3D('paths')}
              className="btn btn-outline hero-btn-secondary"
            >
              {lang === 'en'
                ? txt.heroSecondaryCta
                : liveSettings?.heroSecondaryCtaText || txt.heroSecondaryCta}
            </button>
          </div>
        </div>

        <div
          className="hero-slider-wrapper"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            className="hero-slider-card hero-slider-clickable"
            onClick={handleSlideClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSlideClick();
            }}
          >
            <img
              src={currentSlide?.image || '/images/hero-montessori.jpg'}
              alt={currentSlide?.title || 'منصة منتسوري'}
              className="hero-slider-image"
            />
            <div className="hero-slider-overlay" />

            <span className="hero-slide-link-pill">🔗 {targetLabel} ←</span>

            <div className="hero-slider-caption">
              <span className="hero-slide-badge">
                {lang === 'en'
                  ? currentSlide?.badgeEn || defaultSlide?.badgeEn || currentSlide?.badge
                  : currentSlide?.badge}
              </span>
              <h3 className="hero-slide-title">
                {lang === 'en'
                  ? currentSlide?.titleEn || defaultSlide?.titleEn || currentSlide?.title
                  : currentSlide?.title}
              </h3>
              <p className="hero-slide-desc">
                {lang === 'en'
                  ? currentSlide?.captionEn || defaultSlide?.captionEn || currentSlide?.caption
                  : currentSlide?.caption}
              </p>
            </div>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  className="hero-arrow hero-arrow-right"
                  onClick={handlePrev}
                  aria-label="الصورة السابقة"
                >
                  ›
                </button>
                <button
                  type="button"
                  className="hero-arrow hero-arrow-left"
                  onClick={handleNext}
                  aria-label="الصورة التالية"
                >
                  ‹
                </button>
              </>
            )}

            {(isAdmin || isEditing) && (
              <button
                type="button"
                className="hero-admin-edit-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowImageEditor((prev) => !prev);
                }}
              >
                {lang === 'en' ? '✎ Edit / Add Image' : '✎ تعديل / إضافة صورة'}
              </button>
            )}
          </div>

          {slides.length > 1 && (
            <div className="hero-slider-dots">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  type="button"
                  className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`شريحة ${idx + 1}`}
                />
              ))}
            </div>
          )}

          {(isAdmin || isEditing) && showImageEditor && (
            <div className="hero-image-editor-popover" onClick={(e) => e.stopPropagation()}>
              <form onSubmit={handleSaveCustomSlide} className="hero-editor-form">
                <div className="hero-editor-row">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    رفع صورة من الجهاز
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageFileChange}
                  />
                </div>
                <input
                  type="text"
                  placeholder="رابط الصورة (URL)"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  className="hero-editor-input"
                />
                <input
                  type="text"
                  placeholder="عنوان الشريحة (اختياري)"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="hero-editor-input"
                />
                <input
                  type="text"
                  placeholder="رابط التحويل عند الضغط (مثال: /courses/montessori-basics-course)"
                  value={customLinkUrl}
                  onChange={(e) => setCustomLinkUrl(e.target.value)}
                  className="hero-editor-input"
                  dir="ltr"
                />
                <div className="hero-editor-actions">
                  <button type="submit" className="btn btn-sm btn-primary">
                    تحديث الشريحة الحالية
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={handleAddSlide}
                  >
                    + إضافة شريحة جديدة
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}