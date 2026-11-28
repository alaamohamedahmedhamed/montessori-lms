import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { getJourneyControls, getSiteSettings } from '../siteConfig';

const CART_KEY = 'montessori_cart_items';

function formatArLevel(lvl = '') {
  const low = String(lvl || '').trim().toLowerCase();
  if (low === 'beginner' || low === 'مبتدئ') return '🌱 مبتدئ';
  if (low === 'intermediate' || low === 'متوسط') return '🚀 متوسط';
  if (low === 'advanced' || low === 'متقدم') return '🏆 متقدم';
  return lvl ? `🌱 ${lvl}` : '🌱 مبتدئ';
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
  const [customImages, setCustomImages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('montessori_course_images') || '{}');
    } catch {
      return {};
    }
  });
  const fileInputRef = useRef(null);
  const editingKeyRef = useRef('');

  useEffect(() => { setQ(searchQuery || ''); }, [searchQuery]);
  useEffect(() => {
    const fn = () => setControls(getJourneyControls());
    window.addEventListener('montessori-settings-updated', fn);
    return () => window.removeEventListener('montessori-settings-updated', fn);
  }, []);

  useEffect(() => {
    if (Array.isArray(propCourses) && propCourses.length > 0) return;
    let alive = true;
    supabase.from('courses').select('*').order('created_at', { ascending: false })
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
        arr.push({ id: course.id || key, slug: key, title: course.title, instructor: course.instructor_name || 'أ. إيناس الأمين', price: Number(course.price || 0) });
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
        <div className="section-header">
          <h2>{liveSettings?.coursesTitle || 'أحدث الكورسات التدريبية'}</h2>
          {liveSettings?.coursesSubtitle && <p>{liveSettings.coursesSubtitle}</p>}
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImagePicked} style={{ display: 'none' }} />

        <div className="courses-filter-bar filter-bar">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن كورس أو مدرب..." />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">كل التصنيفات</option>
            {Array.from(new Set([...(categories || []), 'أساسيات المونتيسوري', 'الحياة العملية', 'البيئة الصفية', 'تأسيس وإدارة الحضانات'])).map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <select value={lvl} onChange={(e) => setLvl(e.target.value)}>
            <option value="all">كل المستويات</option>
            {levels.map((x) => <option key={x} value={x}>{formatArLevel(x)}</option>)}
          </select>
          <select value={pf} onChange={(e) => setPf(e.target.value)}>
            <option value="all">مجاني ومدفوع</option>
            <option value="free">مجاني فقط</option>
            <option value="paid">مدفوع فقط</option>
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
                <div className="course-thumb-wrap">
                  <img src={img} alt={course.title} className="course-thumb-img" />
                  {isAdmin && (
                    <button type="button" onClick={() => triggerImagePick(key)} className="course-img-edit-btn">
                      ✎ تعديل / إضافة صورة
                    </button>
                  )}
                </div>
                <div className="course-badges-row s2-badges-row">
                  {course.category && <span className="s2-pill gold">📘 {course.category}</span>}
                  <span className="s2-pill">{formatArLevel(course.level)}</span>
                  <span className="s2-pill">⏱ {durText}</span>
                </div>
                <h3 className="course-title">{course.title}</h3>
                <p className="course-desc">{course.description}</p>
                <div className="course-card-foot">
                  <strong className="course-price-tag">{p === 0 ? 'مجاني' : `${p} ج.م`}</strong>
                  <div className="course-foot-actions">
                    {controls.showAddToCart && (
                      <button type="button" onClick={() => addToCart(course)} className="btn btn-sm btn-outline">
                        {addedId === key ? 'تمت الإضافة' : 'أضف للسلة'}
                      </button>
                    )}
                    <a href={`/courses/${course.slug || course.id}`} className="btn btn-sm btn-primary">
                      تفاصيل الكورس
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