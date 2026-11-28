import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

export default function StudentDashboardPage() {
  const [lang, setLang] = useState(() => localStorage.getItem('montessori_lang') || 'ar');
  const isEn = lang === 'en';
  const [tab, setTab] = useState('home');
  const [user, setUser] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const sync = () => setLang(localStorage.getItem('montessori_lang') || 'ar');
    window.addEventListener('storage', sync);
    window.addEventListener('montessori:lang-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('montessori:lang-change', sync);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      const u = session?.user || null;
      if (!active) return;
      setUser(u);
      if (!u) return;

      const [eRes, cRes, oRes] = await Promise.allSettled([
        supabase.from('enrollments').select('*').eq('user_id', u.id),
        supabase.from('courses').select('*'),
        supabase.from('orders').select('*').eq('user_id', u.id).order('created_at', { ascending: false }),
      ]);
      if (!active) return;

      const enrolls = eRes.status === 'fulfilled' && Array.isArray(eRes.value?.data) ? eRes.value.data : [];
      const allCourses = cRes.status === 'fulfilled' && Array.isArray(cRes.value?.data) ? cRes.value.data : [];
      const merged = enrolls.map((en) => {
        const course = allCourses.find((c) => c.id === en.course_id) || {};
        return { ...en, course };
      });
      setMyCourses(merged);
      if (oRes.status === 'fulfilled' && Array.isArray(oRes.value?.data)) {
        setOrders(oRes.value.data);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const continueItem = myCourses[0];

  return (
    <div dir={isEn ? 'ltr' : 'rtl'} style={{ maxWidth: '1240px', margin: '24px auto', padding: '0 16px 48px' }}>
      <div className="admin-pro-shell">
        <aside className="admin-sidebar-pro">
          <div className="admin-sidebar-brand">
            <span className="admin-brand-badge">📚</span>
            <div>
              <strong>{isEn ? 'Student Hub' : 'لوحة المتعلم'}</strong>
              <small>{user?.user_metadata?.full_name || user?.email || (isEn ? 'Learner' : 'طالب المنصة')}</small>
            </div>
          </div>
          <div className="admin-nav-items">
            <button type="button" className={`admin-nav-item-btn${tab === 'home' ? ' active' : ''}`} onClick={() => setTab('home')}><span>🏠</span><span>{isEn ? 'Dashboard' : 'الرئيسية'}</span></button>
            <button type="button" className={`admin-nav-item-btn${tab === 'courses' ? ' active' : ''}`} onClick={() => setTab('courses')}><span>📚</span><span>{isEn ? 'My Courses' : 'كورساتي'} ({myCourses.length})</span></button>
            <button type="button" className={`admin-nav-item-btn${tab === 'certs' ? ' active' : ''}`} onClick={() => setTab('certs')}><span>🎓</span><span>{isEn ? 'My Certificates' : 'شهاداتي المعتمدة'}</span></button>
            <button type="button" className={`admin-nav-item-btn${tab === 'orders' ? ' active' : ''}`} onClick={() => setTab('orders')}><span>🧾</span><span>{isEn ? 'Orders & Payments' : 'طلباتي ومدفوعاتي'}</span></button>
          </div>
          <div className="admin-sidebar-footer">
            <button type="button" onClick={() => window.location.assign('/support')}>🎧 {isEn ? 'Support Center' : 'مركز الدعم'}</button>
            <button type="button" onClick={() => window.location.assign('/')}>🏠 {isEn ? 'Browse Courses' : 'تصفح الكورسات'}</button>
          </div>
        </aside>

        <div className="admin-pro-content" style={{ display: 'grid', gap: '18px' }}>
          <div className="admin-ov-header" style={{ background: 'linear-gradient(135deg, #0D4C8F, #1B2025)' }}>
            <div>
              <h2 style={{ color: '#FFFFFF' }}>
                {isEn ? 'Welcome back to your learning journey ✨' : 'أهلاً بعودتك لرحلتك التعليمية ✨'}
              </h2>
              <p style={{ color: '#E2E8F0' }}>
                {continueItem?.course?.title
                  ? (isEn ? `Continue: ${continueItem.course.title}` : `واصل تعلمك في: ${continueItem.course.title}`)
                  : (isEn ? 'Explore our Montessori courses and start today.' : 'استكشف كورسات المونتيسوري وابدأ رحلتك التعليمية اليوم.')}
              </p>
            </div>
            <button
              type="button"
              className="admin-quick-btn tone-gold"
              onClick={() => window.location.assign(continueItem?.course?.slug ? `/courses/${continueItem.course.slug}` : '/courses/montessori-basics-course')}
            >
              ▶️ {isEn ? 'Continue Learning' : 'متابعة التعلم الآن'}
            </button>
          </div>

          {(tab === 'home' || tab === 'courses') && (
            <div className="admin-white-panel">
              <div className="admin-white-head">
                <h3>📚 {isEn ? 'My Enrolled Courses' : 'كورساتي المسجلة'}</h3>
                <button type="button" className="admin-link-btn" onClick={() => window.location.assign('/')}>
                  {isEn ? 'Browse All →' : 'استكشف المزيد ←'}
                </button>
              </div>
              {myCourses.length === 0 ? (
                <p style={{ color: '#64748B' }}>
                  {isEn ? 'You have not enrolled in any course yet.' : 'لم تشترك في أي كورس بعد — اضغط «متابعة التعلم الآن» للبدء فوراً.'}
                </p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                  {myCourses.map((item) => {
                    const pct = Number(item.progress || 0);
                    return (
                      <div key={item.id} style={{ border: '1.5px solid #E2E8F0', borderTop: '4px solid #F5A623', borderRadius: '14px', padding: '16px' }}>
                        <strong style={{ color: '#0F172A' }}>{item.course?.title || 'كورس تدريبي'}</strong>
                        <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden', margin: '10px 0' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #0D4C8F, #F5A623)' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                          <span style={{ color: '#475569', fontWeight: 700 }}>{pct}% مكتمل</span>
                          <button
                            type="button"
                            onClick={() => window.location.assign(`/courses/${item.course?.slug || 'montessori-basics-course'}`)}
                            style={{ background: 'transparent', border: 'none', color: '#0D4C8F', fontWeight: 800, cursor: 'pointer' }}
                          >
                            دخول الكورس ←
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'certs' && (
            <div className="admin-white-panel">
              <div className="admin-white-head"><h3>🎓 {isEn ? 'Verified Certificates' : 'شهاداتي المعتمدة'}</h3></div>
              <div className="admin-list-row" onClick={() => window.location.assign('/certificates/MONT-2026-1001')}>
                <strong>🏅 نموذج الشهادة المعتمدة — MONT-2026-1001</strong>
                <span className="admin-pill-blue">عرض الشهادة ←</span>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="admin-white-panel">
              <div className="admin-white-head"><h3>🧾 {isEn ? 'My Orders & Payments' : 'طلباتي ومدفوعاتي'}</h3></div>
              {orders.length === 0 ? (
                <p style={{ color: '#64748B' }}>لا توجد طلبات مسجلة حالياً.</p>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="admin-list-row">
                    <span>💳 {o.payment_method || 'طلب'} — <strong>{o.total_amount} ج.م</strong></span>
                    <span className="admin-pill-gold">{o.status}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}