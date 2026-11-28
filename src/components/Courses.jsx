import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { getJourneyControls, getSiteSettings } from '../siteConfig';

const CART_KEY = 'montessori_cart_items';

function formatLevel(lvl = '', isEn = false) {
  const low = String(lvl || '').trim().toLowerCase();
  if (low === 'beginner' || low === 'مبتدئ') return isEn ? '🌱 Beginner' : '🌱 مبتدئ';
  if (low === 'intermediate' || low === 'متوسط') return isEn ? '🚀 Intermediate' : '🚀 متوسط';
  if (low === 'advanced' || low === 'متقدم') return isEn ? '🏆 Advanced' : '🏆 متقدم';
  return lvl ? `🌱 ${lvl}` : isEn ? '🌱 Beginner' : '🌱 مبتدئ';
}

const FALLBACK_COURSES = [
  {
    id: 'montessori-basics-course',
    slug: 'montessori-basics-course',
    title: 'أساسيات منهج المونتيسوري',
    description: 'تعلم المبادئ الأساسية لبيئة المونتيسوري وتطبيقها عملياً مع الأطفال.',
    category: 'أساسيات المونتيسوري',
    level: 'مبتدئ',
    duration: '35 دقيقة',
    price: 0,
    instructor_name: 'أ. إيناس الأمين',
    image_url: '/images/hero-montessori.jpg',
  },
  {
    id: 'practical-life-course',
    slug: 'practical-life-course',
    title: 'أنشطة الحياة العملية',
    description: 'تطبيقات عملية لتنمية استقلالية الطفل والتركيز والتآزر الحركي.',
    category: 'أنشطة الحياة العملية',
    level: 'مبتدئ',
    duration: '45 دقيقة',
    price: 0,
    instructor_name: 'أ. إيناس الأمين',
    image_url: '/images/course-teacher-training.jpg',
  },
  {
    id: 'classroom-environment-course',
    slug: 'classroom-environment-course',
    title: 'إعداد البيئة الصفية',
    description: 'كيفية تجهيز الفصل ليكون محفزاً ومنظماً ومناسباً لاستقلالية الطفل.',
    category: 'إعداد البيئة الصفية',
    level: 'متوسط',
    duration: '50 دقيقة',
    price: 450,
    instructor_name: 'أ. إيناس الأمين',
    image_url: '/images/cat-early-childhood.jpg',
  },
];

export default function Courses({ courses: propCourses, siteSettings = {}, searchQuery = '', isAdmin = false }) {
  const [dbCourses, setDbCourses] = useState([]);
  const [q, setQ] = useState(searchQuery || '');
  const [cat, setCat] = useState('all');
  const [lvl, setLvl] = useState('all');
  const [pf, setPf] = useState('all');
  const [addedId, setAddedId] = useState('');
  const [controls, setControls] = useState(() => getJourneyControls());
  const [lang, setLang] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'ar'
  );
  const [customImages, setCustomImages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('montessori_course_images') || '{}');
    } catch {
      return {};
    }
  });
  const fileInputRef = useRef(null);
  const editingKeyRef = useRef('');

  const isEn = lang === 'en' || siteSettings?.language === 'en';

  useEffect(() => { setQ(searchQuery || ''); }, [searchQuery]);
  useEffect(() => {
    const fn = () => setControls(getJourneyControls());
    const onLang = (e) => setLang(e?.detail?.lang === 'en' ? 'en' : 'ar');
    window.addEventListener('montessori-settings-updated', fn);
    window.addEventListener('montessori:lang-change', onLang);
    return () => {
      window.removeEventListener('montessori-settings-updated', fn);
      window.removeEventListener('montessori:lang-change', onLang);
    };
  }, []);

  useEffect(() => {
    if (Array.isArray(propCourses) && propCourses.length > 0) return;
    let alive = true;
    supabase.from('courses').select('*').eq('status', 'published').order('created_at', { ascending: false })
      .then(({ data }) => { if (alive && Array.isArray(data) && data.length > 0) setDbCourses(data); })
      .catch(() => {});
    return () => { alive = false; };
  }, [propCourses]);

  const list = Array.isArray(propCourses) && propCourses.length > 0
    ? propCourses
    : dbCourses.length > 0 ? dbCourses : FALLBACK_COURSES;

  const categories = useMemo(() => Array.from(new Set(list.map((c) => c.category).filter(Boolean))), [list]);
  const levels = useMemo(() => Array.from(new Set(list.map((c) => c.level).filter(Boolean))), [list]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter((c) => {
      const okStatus = !c.status || String(c.status).toLowerCase() === 'published';
      if (!okStatus) return false;
      const okQ = !s || `${c.title || ''} ${c.description || ''} ${c.category || ''}`.toLowerCase().includes(s);
      const okC = cat === 'all' || c.category === cat;
      const okL = lvl === 'all' || c.level === lvl;
      const p = Number(c.price || 0);
      const okP = pf === 'all' || (pf === 'free' && p === 0) || (pf === 'paid' && p > 0);
      return okQ && okC && okL && okP;
    });
  }, [list, q, cat, lvl, pf]);

  const addToCart = (course) => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      const arr = Array.isArray(saved) ? saved : [];
      const key = course.slug || course.id;
      if (!arr.some((i) => (i.slug || i.id) === key)) {
        arr.push({
          id: course.id || key,
          slug: key,
          title: course.title,
          instructor: course.instructor_name || 'أ. إيناس الأمين',
          price: Number(course.price || 0),
        });
        localStorage.setItem(CART_KEY, JSON.stringify(arr));
        window.dispatchEvent(new CustomEvent('montessori-cart-updated', { detail: { count: arr.length } }));
      }
      setAddedId(key);
      setTimeout(() => setAddedId(''), 1800);
    } catch {}
  };

  const triggerImagePick = (key) => {
    editingKeyRef.current = key;
    fileInputRef.current?.click();
  };

  const handleImagePicked = (e) => {
    const file = e.target.files?.[0];
    const key = editingKeyRef.current;
    if (!file || !key) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...customImages, [key]: reader.result };
        setCustomImages(next);
        localStorage.setItem('montessori_course_images', JSON.stringify(next));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const liveSettings = { ...getSiteSettings(), ...siteSettings };

  return (
    <section id="courses" className="courses-section section-panel">
      <div className="container">
        <div className="section-header" style={{ textAlign: 'center', marginBottom: '26px' }}>
          <h2>{isEn ? 'Latest Training Courses' : liveSettings?.coursesTitle || 'أحدث الكورسات التدريبية'}</h2>
          <p>
            {isEn
              ? 'Practical training programs designed for teachers, parents, and nursery directors'
              : liveSettings?.coursesSubtitle || 'برامج تدريبية عملية مصممة للمعلمات وأولياء الأمور ومديري الحضانات'}
          </p>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImagePicked} style={{ display: 'none' }} />

        <div className="courses-filter-bar filter-bar">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isEn ? 'Search for a course or instructor...' : 'ابحث عن كورس أو مدرب...'}
          />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">{isEn ? 'All Categories' : 'كل التصنيفات'}</option>
            {Array.from(
              new Set([
                ...(categories || []),
                'أساسيات المونتيسوري',
                'الحياة العملية',
                'البيئة الصفية',
                'تأسيس وإدارة الحضانات',
              ])
            ).map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
          <select value={lvl} onChange={(e) => setLvl(e.target.value)}>
            <option value="all">{isEn ? 'All Levels' : 'كل المستويات'}</option>
            {levels.map((x) => (
              <option key={x} value={x}>{formatLevel(x, isEn)}</option>
            ))}
          </select>
          <select value={pf} onChange={(e) => setPf(e.target.value)}>
            <option value="all">{isEn ? 'Free & Paid' : 'مجاني ومدفوع'}</option>
            <option value="free">{isEn ? 'Free Only' : 'مجاني فقط'}</option>
            <option value="paid">{isEn ? 'Paid Only' : 'مدفوع فقط'}</option>
          </select>
        </div>

        <div className="courses-grid">
          {filtered.map((course, idx) => {
            const key = course.slug || course.id || `course-${idx}`;
            const p = Number(course.price || 0);
            const fallbackImg = FALLBACK_COURSES[idx % FALLBACK_COURSES.length].image_url;
            const img = customImages[key] || course.image_url || course.thumbnail_url || fallbackImg;
            const durText = course.duration || (course.duration_minutes ? `${course.duration_minutes} دقيقة` : '35 دقيقة');

            return (
              <article key={key} className="course-card">
                <div
                  className="course-thumb-wrap"
                  style={{
                    margin: '10px 10px 0',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    border: '1.5px solid rgba(203, 213, 225, 0.7)',
                    boxShadow: '0 12px 24px -6px rgba(15, 23, 42, 0.24), 0 4px 10px rgba(13, 76, 143, 0.14)',
                  }}
                >
                  <img
                    src={img}
                    alt={course.title}
                    className="course-thumb-img"
                    style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
                  />
                  {isAdmin && (
                    <button type="button" onClick={() => triggerImagePick(key)} className="course-img-edit-btn">
                      {isEn ? '✎ Edit / Add Image' : '✎ تعديل / إضافة صورة'}
                    </button>
                  )}
                </div>

                <div className="course-badges-row s2-badges-row">
                  {course.category && <span className="s2-pill gold">📘 {course.category}</span>}
                  <span className="s2-pill">{formatLevel(course.level, isEn)}</span>
                  <span className="s2-pill">⏱ {durText}</span>
                </div>

                <h3 className="course-title">{course.title}</h3>
                <p className="course-desc">{course.description}</p>

                <div
                  className="course-card-foot"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '4px',
                    flexWrap: 'nowrap',
                    width: '100%',
                    paddingTop: '12px',
                    marginTop: 'auto',
                    borderTop: '1.5px dashed rgba(203, 213, 225, 0.7)',
                  }}
                >
                  <strong
                    className="course-price-tag"
                    style={{
                      fontSize: '0.74rem',
                      padding: '4px 7px',
                      borderRadius: '7px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {p === 0 ? (isEn ? 'Free' : 'مجاني') : `${p} ${isEn ? 'EGP' : 'ج.م'}`}
                  </strong>

                  <div
                    className="course-foot-actions"
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
                  >
                    {controls.showAddToCart && (
                      <button
                        type="button"
                        onClick={() => addToCart(course)}
                        className="btn btn-sm btn-outline"
                        style={{
                          padding: '5px 7px',
                          fontSize: '0.69rem',
                          borderRadius: '8px',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        {addedId === key ? (isEn ? 'Added' : 'تمت الإضافة') : isEn ? 'Add to Cart' : 'أضف للسلة'}
                      </button>
                    )}
                    <a
                      href={`/courses/${course.slug || course.id}`}
                      className="btn btn-sm btn-primary"
                      style={{
                        padding: '5px 7px',
                        fontSize: '0.69rem',
                        borderRadius: '8px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {isEn ? 'Course Details' : 'تفاصيل الكورس'}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}