import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import { getJourneyControls, getSiteSettings } from '../../../siteConfig';

const OWNER_EMAILS = ['3laadonkol@gmail.com'];
const CART_KEY = 'montessori_cart_items';

function formatArLevel(lvl = '') {
  const low = String(lvl || '').trim().toLowerCase();
  if (low === 'beginner' || low === 'مبتدئ') return '🌱 مبتدئ';
  if (low === 'intermediate' || low === 'متوسط') return '🚀 متوسط';
  if (low === 'advanced' || low === 'متقدم') return '🏆 متقدم';
  return lvl ? `🌱 ${lvl}` : '🌱 مبتدئ';
}

const FALLBACK_COURSES = {
  'montessori-basics-course': {
    id: 'montessori-basics-course',
    slug: 'montessori-basics-course',
    title: 'أساسيات منهج المونتيسوري',
    description: 'تعلم المبادئ الأساسية لبيئة المونتيسوري وتطبيقها عملياً مع الأطفال.',
    overview: 'دورة تأسيسية شاملة تشرح فلسفة ماريا منتسوري، المراحل الحساسة، ودور المعلم كمرشد داخل الصف مع تطبيقات عملية جاهزة.',
    category: 'أساسيات المونتيسوري',
    level: 'مبتدئ',
    price: 0,
    instructor_name: 'أ. إيناس الأمين',
    preview_video_url: '',
  },
  'practical-life-course': {
    id: 'practical-life-course',
    slug: 'practical-life-course',
    title: 'أنشطة الحياة العملية',
    description: 'تطبيقات عملية لتنمية استقلالية الطفل والتركيز والتآزر الحركي.',
    overview: 'تطبيقات عملية متدرجة لأنشطة الحياة العملية لتعزيز التركيز والاستقلالية لدى الطفل.',
    category: 'أنشطة الحياة العملية',
    level: 'مبتدئ',
    price: 0,
    instructor_name: 'أ. إيناس الأمين',
    preview_video_url: '',
  },
  'classroom-environment-course': {
    id: 'classroom-environment-course',
    slug: 'classroom-environment-course',
    title: 'إعداد البيئة الصفية',
    description: 'كيفية تجهيز الفصل ليكون محفزاً ومنظماً ومناسباً لاستقلالية الطفل.',
    overview: 'خطوات تجهيز الفصل والأرفف والأركان وفق معايير منتسوري العالمية.',
    category: 'إعداد البيئة الصفية',
    level: 'متوسط',
    price: 450,
    instructor_name: 'أ. إيناس الأمين',
    preview_video_url: '',
  },
};

export default function CourseDetailPage() {
  const { slug } = useParams();
  const [settings, setSettings] = useState(() => getSiteSettings());
  const controls = settings.journeyControls || getJourneyControls();
  const layoutStyle = settings.courseLayoutStyle || 'open';

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  const [isOwner, setIsOwner] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [openUnit, setOpenUnit] = useState(0);

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showVideoEdit, setShowVideoEdit] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [enrollingNow, setEnrollingNow] = useState(false);
  const videoFileRef = useRef(null);

  useEffect(() => {
    const onUpdate = () => setSettings(getSiteSettings());
    window.addEventListener('montessori-settings-updated', onUpdate);
    return () => window.removeEventListener('montessori-settings-updated', onUpdate);
  }, []);

  useEffect(() => {
    let alive = true;
    const loadAll = async () => {
      setLoading(true);
      try {
        const { data: sess } = await supabase.auth.getSession();
        const u = sess?.session?.user || null;
        const viewAs = sessionStorage.getItem('montessori_admin_view_as');
        if (alive) setCurrentUser(viewAs === 'guest' ? null : u);

        if (u && (!viewAs || viewAs === 'real')) {
          const emailLow = String(u.email || '').toLowerCase();
          let role = String(u.user_metadata?.role || '').toLowerCase();
          if (!OWNER_EMAILS.includes(emailLow)) {
            const { data: prof } = await supabase.from('profiles').select('role').eq('user_id', u.id).maybeSingle();
            if (prof?.role) role = String(prof.role).toLowerCase();
          }
          if (alive) setIsOwner(OWNER_EMAILS.includes(emailLow) || role === 'admin' || role === 'super_admin');
        } else if (alive) {
          setIsOwner(false);
        }

        let foundCourse = null;
        const { data: bySlug } = await supabase.from('courses').select('*').eq('slug', slug).maybeSingle();
        if (bySlug) foundCourse = bySlug;
        if (!foundCourse) {
          const { data: byId } = await supabase.from('courses').select('*').eq('id', slug).maybeSingle();
          if (byId) foundCourse = byId;
        }
        if (!foundCourse) {
          foundCourse = FALLBACK_COURSES[slug] || FALLBACK_COURSES['montessori-basics-course'];
        }

        const localOverride = JSON.parse(localStorage.getItem(`course_override_${slug}`) || 'null');
        if (localOverride) foundCourse = { ...foundCourse, ...localOverride };

        if (alive) {
          setCourse(foundCourse);
          setVideoUrlInput(foundCourse.preview_video_url || foundCourse.video_url || '');
        }

        if (foundCourse?.id && !String(foundCourse.id).includes('-course')) {
          const { data: lData } = await supabase.from('lessons').select('*').eq('course_id', foundCourse.id).order('order_index', { ascending: true });
          if (alive && Array.isArray(lData)) setLessons(lData);

          const { data: rData } = await supabase.from('course_reviews').select('*').eq('course_id', foundCourse.id).order('created_at', { ascending: false });
          if (alive && Array.isArray(rData)) setReviews(rData);

          if (u && viewAs !== 'guest') {
            const { data: enr } = await supabase.from('enrollments').select('id').eq('course_id', foundCourse.id).eq('user_id', u.id).maybeSingle();
            if (alive) setEnrolled(Boolean(enr));
          }
        }
      } catch {
        if (alive) setCourse(FALLBACK_COURSES[slug] || FALLBACK_COURSES['montessori-basics-course']);
      } finally {
        if (alive) setLoading(false);
      }
    };
    loadAll();
    return () => { alive = false; };
  }, [slug]);

  const handleSaveVideoUrl = async (e) => {
    e.preventDefault();
    if (!isOwner || !course) return;
    const cleanUrl = videoUrlInput.trim();
    setCourse({ ...course, preview_video_url: cleanUrl, video_url: cleanUrl });
    localStorage.setItem(`course_override_${slug}`, JSON.stringify({ preview_video_url: cleanUrl, video_url: cleanUrl }));
    try {
      if (course.id && !String(course.id).includes('-course')) {
        await supabase.from('courses').update({ preview_video_url: cleanUrl }).eq('id', course.id);
      }
    } catch {}
    setShowVideoEdit(false);
  };

  const handleUploadVideoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !isOwner || !course) return;
    setUploadingVideo(true);
    try {
      const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const path = `course-previews/${safeName}`;
      const { error } = await supabase.storage.from('public-media').upload(path, file, { upsert: true });
      let finalUrl = '';
      if (!error) {
        const { data: pub } = supabase.storage.from('public-media').getPublicUrl(path);
        finalUrl = pub?.publicUrl || '';
      } else {
        finalUrl = URL.createObjectURL(file);
      }
      setVideoUrlInput(finalUrl);
      setCourse({ ...course, preview_video_url: finalUrl, video_url: finalUrl });
      localStorage.setItem(`course_override_${slug}`, JSON.stringify({ preview_video_url: finalUrl, video_url: finalUrl }));
      if (course.id && !String(course.id).includes('-course')) {
        await supabase.from('courses').update({ preview_video_url: finalUrl }).eq('id', course.id).catch(() => {});
      }
      setShowVideoEdit(false);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleEditTitle = async () => {
    if (!isOwner || !course) return;
    const nextTitle = window.prompt('تعديل عنوان الكورس:', course.title);
    if (!nextTitle || !nextTitle.trim()) return;
    const trimmed = nextTitle.trim();
    setCourse({ ...course, title: trimmed });
    const prev = JSON.parse(localStorage.getItem(`course_override_${slug}`) || '{}');
    localStorage.setItem(`course_override_${slug}`, JSON.stringify({ ...prev, title: trimmed }));
    try {
      if (course.id && !String(course.id).includes('-course')) {
        await supabase.from('courses').update({ title: trimmed }).eq('id', course.id);
      }
    } catch {}
  };

  const handleAddToCart = (goCart = false) => {
    if (!course) return;
    const list = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    const arr = Array.isArray(list) ? list : [];
    const key = course.slug || course.id;
    if (!arr.some((i) => (i.slug || i.id) === key)) {
      arr.push({ id: course.id || key, slug: key, title: course.title, instructor: course.instructor_name || 'أ. إيناس الأمين', price: Number(course.price || 0) });
      localStorage.setItem(CART_KEY, JSON.stringify(arr));
      window.dispatchEvent(new CustomEvent('montessori-cart-updated', { detail: { count: arr.length } }));
    }
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1800);
    if (goCart) window.location.assign('/cart');
  };

  const handleEnterCourse = () => {
    const firstId = lessons[0]?.id;
    if (firstId) {
      window.location.assign(`/courses/${course.slug || course.id}/learn/${firstId}`);
    } else {
      window.location.assign('/student');
    }
  };

  // بوابة الاشتراك للزوار والطلاب غير المشتركين
  const handleSubscribeAction = async () => {
    if (!currentUser) {
      window.location.assign('/login?mode=signup');
      return;
    }
    const numPrice = Number(course?.price || 0);
    if (numPrice > 0) {
      handleAddToCart(true);
      return;
    }
    // تسجيل مجاني مباشر للمستخدم المسجل
    setEnrollingNow(true);
    try {
      if (course?.id && !String(course.id).includes('-course')) {
        await supabase.from('enrollments').upsert(
          { user_id: currentUser.id, course_id: course.id },
          { onConflict: 'user_id,course_id' }
        );
      }
      setEnrolled(true);
      handleEnterCourse();
    } catch {
      handleEnterCourse();
    } finally {
      setEnrollingNow(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    const newRev = { id: `rev-${Date.now()}`, rating, comment: reviewText.trim(), student_name: 'متدربة بالمنصة' };
    setReviews([newRev, ...reviews]);
    setReviewText('');
    setReviewMsg('تم إرسال تقييمك بنجاح!');
    try {
      if (currentUser && course?.id && !String(course.id).includes('-course')) {
        await supabase.from('course_reviews').insert({
          course_id: course.id,
          user_id: currentUser.id,
          rating,
          comment: newRev.comment,
        });
      }
    } catch {}
  };

  if (loading || !course) {
    return (
      <section className="home-section">
        <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>جاري تحميل تفاصيل الكورس...</div>
      </section>
    );
  }

  const numPrice = Number(course.price || 0);
  const canEnter = isOwner || enrolled;
  const displayLessons = lessons.length > 0 ? lessons : [
    { id: 'l1', title: '1. مدخل إلى فلسفة المونتيسوري', duration: '10 د' },
    { id: 'l2', title: '2. المراحل الحساسة عند الطفل', duration: '12 د' },
    { id: 'l3', title: '3. تطبيقات البيئة الصفية', duration: '13 د' },
  ];
  const previewVideoUrl = course.preview_video_url || course.video_url || '';

  return (
    <section className="home-section course-detail-page-sec">
      <div className="container">
        <a href="/#courses" className="cd-breadcrumb">→ العودة إلى الكورسات</a>

        <div className="cd-main-grid">
          <div>
            <div className="cd-badges-row">
              {course.category && <span className="s2-pill gold">📘 {course.category}</span>}
              <span className="s2-pill">{formatArLevel(course.level)}</span>
              <span className="s2-pill">⏱ {course.duration || '35 دقيقة'}</span>
            </div>

            <h1 className="cd-title">
              <span>{course.title}</span>
              {isOwner && (
                <button type="button" onClick={handleEditTitle} className="owner-inline-pill">✎ تعديل العنوان</button>
              )}
            </h1>

            <p className="cd-lead">{course.description}</p>

            {controls.showSocialProof && (
              <div className="cd-meta-strip">
                <span>👩‍🏫 المدرب: {course.instructor_name || 'أ. إيناس الأمين'}</span>
                <span>📚 {displayLessons.length} دروس</span>
                <span>⭐ 4.9 ({reviews.length || 18} تقييم)</span>
              </div>
            )}

            {/* شريط Call To Action بارز جوه الصفحة للزائر أو غير المشترك */}
            {!canEnter && (
              <div className="cd-inner-cta-banner">
                <div>
                  <strong style={{ display: 'block', color: '#F5A623', fontSize: '1.08rem', marginBottom: '0.2rem' }}>
                    🚀 جاهزة تبدئي تطبيق منهج منتسوري باحترافية؟
                  </strong>
                  <span style={{ color: '#E5E7EB', fontSize: '0.88rem' }}>
                    {currentUser
                      ? 'اشتركي الآن لفتح جميع الدروس والملفات والحصول على الشهادة المعتمدة.'
                      : 'سجّلي حسابك أو اشتركي الآن لفتح جميع دروس الكورس والبدء فوراً.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSubscribeAction}
                  disabled={enrollingNow}
                  className="btn btn-subscribe-glow"
                >
                  {enrollingNow ? 'جاري التفعيل...' : numPrice === 0 ? '✨ اشترك مجاناً وافتح الكورس' : `✨ اشترك الآن (${numPrice} ج.م)`}
                </button>
              </div>
            )}

            {layoutStyle === 'tabs' && (
              <div className="cd-tabs-bar">
                <button type="button" className={`cd-tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>نظرة عامة</button>
                <button type="button" className={`cd-tab-btn ${activeTab === 'curriculum' ? 'active' : ''}`} onClick={() => setActiveTab('curriculum')}>محتوى الكورس</button>
                <button type="button" className={`cd-tab-btn ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>التقييمات ({reviews.length})</button>
              </div>
            )}

            {(layoutStyle === 'open' || activeTab === 'overview') && (
              <div className="cd-white-card">
                <h2>نظرة عامة على الكورس</h2>
                <p>{course.overview || course.description || 'دورة تأسيسية شاملة بتطبيقات عملية جاهزة داخل الفصل والمنزل.'}</p>
              </div>
            )}

            {(layoutStyle === 'open' || activeTab === 'curriculum') && (
              <div className="cd-white-card">
                <h2>محتوى الكورس ({displayLessons.length} دروس)</h2>
                <div className={`cd-acc-item ${openUnit === 0 ? 'open' : ''}`}>
                  <button type="button" className="cd-acc-head" onClick={() => setOpenUnit(openUnit === 0 ? -1 : 0)}>
                    <span>الوحدة الأولى: محتوى الكورس التدريبي</span>
                    <span>{displayLessons.length} دروس ▾</span>
                  </button>
                  <div className="cd-acc-body">
                    {displayLessons.map((l, i) => (
                      <div key={l.id || i} className="cd-lesson-row">
                        <span>{canEnter || i === 0 ? '▶' : '🔒'} {l.title}</span>
                        <strong>{l.duration || '10 د'}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(layoutStyle === 'open' || activeTab === 'reviews') && (
              <div className="cd-white-card">
                <h2>تقييمات ومراجعات الكورس ({reviews.length})</h2>
                <form onSubmit={handleSubmitReview}>
                  <div className="cd-rating-inline-row">
                    <span className="cd-rating-label">اختر تقييمك للكورس  :</span>
                    <div className="cd-stars-row">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" onClick={() => setRating(n)} className={`cd-star-btn ${n <= rating ? 'active' : ''}`}>★</button>
                      ))}
                    </div>
                  </div>
                  <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="اكتب مراجعتك حول محتوى الكورس..." className="cd-review-textarea" />
                  <button type="submit" className="btn btn-primary btn-sm">إرسال التقييم</button>
                  {reviewMsg && <span style={{ marginRight: '0.75rem', color: '#16A34A', fontWeight: 700 }}>{reviewMsg}</span>}
                </form>

                {reviews.length > 0 && (
                  <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {reviews.map((r) => (
                      <div key={r.id} style={{ padding: '0.75rem', background: '#F9FAFB', borderRadius: '10px', border: '1px solid #E5E7EB' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                          <strong>{r.student_name || 'متدربة بالمنصة'}</strong>
                          <span style={{ color: '#F5A623' }}>{'★'.repeat(r.rating || 5)}</span>
                        </div>
                        <p style={{ margin: 0 }}>{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="cd-white-card cd-sticky-buy">
            {controls.showVideoPreview && (
              <div className="cd-video-box">
                {isOwner && (
                  <button type="button" className="owner-inline-pill cd-video-edit-btn" onClick={() => setShowVideoEdit((p) => !p)}>
                    🎬 تعديل / رفع فيديو
                  </button>
                )}

                {showVideoModal && previewVideoUrl ? (
                  <video src={previewVideoUrl} controls autoPlay style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="cd-video-placeholder" onClick={() => setShowVideoModal(true)}>
                    <div className="cd-play-fab">▶</div>
                    <strong>{previewVideoUrl ? 'تشغيل الفيديو التعريفي للكورس' : 'شاهد المقدمة التعريفية للكورس'}</strong>
                    <small>{previewVideoUrl ? 'فيديو مرفوع وجاهز للمعاينة' : 'معاينة مجانية قبل الاشتراك'}</small>
                  </div>
                )}
              </div>
            )}

            {isOwner && showVideoEdit && (
              <form onSubmit={handleSaveVideoUrl} className="cd-owner-video-form">
                <strong>تعديل فيديو المعاينة (للمالك فقط)</strong>
                <input type="text" value={videoUrlInput} onChange={(e) => setVideoUrlInput(e.target.value)} placeholder="رابط فيديو MP4 أو YouTube" />
                <input ref={videoFileRef} type="file" accept="video/*" onChange={handleUploadVideoFile} style={{ display: 'none' }} />
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => videoFileRef.current?.click()} disabled={uploadingVideo}>
                    {uploadingVideo ? 'جاري الرفع...' : '📤 رفع فيديو من الجهاز'}
                  </button>
                  <button type="submit" className="btn btn-sm btn-primary">حفظ الرابط</button>
                </div>
              </form>
            )}

            <div className="cd-price-row">
              <strong className="cd-price-val">{numPrice === 0 ? 'مجاني بالكامل' : `${numPrice} ج.م`}</strong>
              <span className="cd-instant-badge">{canEnter ? 'مفتوح لك' : 'شامل الشهادة'}</span>
            </div>

            {canEnter ? (
              <button type="button" className="btn btn-primary cd-cta-full" onClick={handleEnterCourse}>
                ▶ دخول قاعة الدروس
              </button>
            ) : (
              <button type="button" className="btn btn-subscribe-glow cd-cta-full" onClick={handleSubscribeAction} disabled={enrollingNow}>
                {enrollingNow ? 'جاري التفعيل...' : numPrice === 0 ? '✨ اشترك مجاناً وافتح الكورس' : `✨ اشترك الآن (${numPrice} ج.م)`}
              </button>
            )}

            {controls.showAddToCart && (
              <button type="button" className="btn btn-outline cd-cart-full" onClick={() => handleAddToCart(false)}>
                {addedToCart ? '✅ تمت الإضافة للسلة' : '🛒 أضف للسلة'}
              </button>
            )}

            <ul className="cd-perks-list">
              <li>{displayLessons.length} دروس مسجلة بجودة عالية</li>
              <li>متابعة التقدم من حيث توقفت تلقائياً</li>
              <li>شهادة إتمام معتمدة برمز تحقق فريد</li>
            </ul>
          </aside>
        </div>
      </div>

      {controls.enableMobileStickyBar && (
        <div className="cd-mobile-sticky">
          <strong>{numPrice === 0 ? 'مجاني بالكامل' : `${numPrice} ج.م`}</strong>
          <button type="button" className="btn btn-subscribe-glow btn-sm" onClick={() => (canEnter ? handleEnterCourse() : handleSubscribeAction())}>
            {canEnter ? '▶ دخول قاعة الدروس' : '✨ اشترك الآن'}
          </button>
        </div>
      )}
    </section>
  );
}