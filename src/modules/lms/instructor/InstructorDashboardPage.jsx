import InstructorCourseAndCohortsPanel from './InstructorCourseAndCohortsPanel';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';

export default function InstructorDashboardPage() {
  const [lang, setLang] = useState(() => localStorage.getItem('montessori_lang') || 'ar');
  const isEn = lang === 'en';
  const [tab, setTab] = useState(() => (new URLSearchParams(window.location.search).get('apply') === '1' ? 'apply' : 'overview'));
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [payoutForm, setPayoutForm] = useState({ amount: '', method: 'vodafone_cash', details: '' });
  const [applyForm, setApplyForm] = useState({ full_name: '', email: '', phone: '', specialty: '', bio: '' });
  const [msg, setMsg] = useState('');

  const commissionPct = Number(localStorage.getItem('montessori_commission_rate') || 20);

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
      if (u) {
        setApplyForm((prev) => ({
          ...prev,
          full_name: prev.full_name || u.user_metadata?.full_name || '',
          email: prev.email || u.email || '',
        }));
      }

      const [cRes, eRes, pRes] = await Promise.allSettled([
        supabase.from('courses').select('*').order('created_at', { ascending: false }),
        supabase.from('enrollments').select('*').order('created_at', { ascending: false }).limit(50),
        u ? supabase.from('instructor_payouts').select('*').eq('instructor_id', u.id).order('created_at', { ascending: false }) : Promise.resolve({ data: [] }),
      ]);
      if (!active) return;

      const allCourses = cRes.status === 'fulfilled' && Array.isArray(cRes.value?.data) ? cRes.value.data : [];
      const isAdmin = u?.email?.toLowerCase() === '3laadonkol@gmail.com';
      const owned = isAdmin ? allCourses : allCourses.filter((c) => !c.instructor_id || c.instructor_id === u?.id);
      setCourses(owned);

      const ownedIds = new Set(owned.map((c) => c.id));
      const allEnroll = eRes.status === 'fulfilled' && Array.isArray(eRes.value?.data) ? eRes.value.data : [];
      setEnrollments(allEnroll.filter((e) => ownedIds.has(e.course_id)));

      if (pRes.status === 'fulfilled' && Array.isArray(pRes.value?.data)) {
        setPayouts(pRes.value.data);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const grossSales = enrollments.reduce((sum, e) => {
    const c = courses.find((x) => x.id === e.course_id);
    return sum + Number(c?.price || 0);
  }, 0);
  const platformFee = Math.round((grossSales * commissionPct) / 100);
  const netEarnings = Math.max(0, grossSales - platformFee);
  const paidWithdrawals = payouts.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount || 0), 0);
  const availableBalance = Math.max(0, netEarnings - paidWithdrawals);

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    const amt = Number(payoutForm.amount);
    if (!amt || amt <= 0) return;
    const row = {
      id: Date.now(),
      instructor_id: user?.id || null,
      amount: amt,
      payout_method: payoutForm.method,
      payout_details: payoutForm.details.trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setPayouts((prev) => [row, ...prev]);
    try {
      if (user?.id) {
        await supabase.from('instructor_payouts').insert({
          instructor_id: user.id,
          amount: amt,
          payout_method: row.payout_method,
          payout_details: row.payout_details,
          status: 'pending',
        });
      }
    } catch {
      // fallback local
    }
    setPayoutForm({ amount: '', method: 'vodafone_cash', details: '' });
    setMsg(isEn ? 'Withdrawal request submitted for admin review.' : '✓ تم إرسال طلب السحب بنجاح لمراجعة الإدارة المالية.');
  };

  const handleApplyInstructor = async (e) => {
    e.preventDefault();
    if (!applyForm.full_name.trim() || !applyForm.email.trim()) return;
    try {
      await supabase.from('instructor_applications').insert({
        user_id: user?.id || null,
        full_name: applyForm.full_name.trim(),
        email: applyForm.email.trim(),
        phone: applyForm.phone.trim(),
        specialty: applyForm.specialty.trim(),
        bio: applyForm.bio.trim(),
        status: 'pending',
      });
    } catch {
      // fallback
    }
    setMsg(isEn ? 'Application submitted! Admin will review it shortly.' : '✓ تم إرسال طلب الانضمام كمدرب بنجاح! سيظهر للإدارة للمراجعة والاعتماد.');
    setApplyForm({ full_name: '', email: '', phone: '', specialty: '', bio: '' });
  };

  return (
    <div dir={isEn ? 'ltr' : 'rtl'} style={{ maxWidth: '1240px', margin: '24px auto', padding: '0 16px 48px' }}>
      <div className="admin-pro-shell">
        <aside className="admin-sidebar-pro">
          <div className="admin-sidebar-brand">
            <span className="admin-brand-badge">🎓</span>
            <div>
              <strong>{isEn ? 'Instructor Hub' : 'لوحة المدرب'}</strong>
              <small>{user?.email || (isEn ? 'Montessori Trainer' : 'مدرب منصة منتسوري')}</small>
            </div>
          </div>
          <div className="admin-nav-items">
            <button type="button" className={`admin-nav-item-btn${tab === 'overview' ? ' active' : ''}`} onClick={() => setTab('overview')}>
              <span>📊</span><span>{isEn ? 'Overview' : 'نظرة عامة'}</span>
            </button>
            <button type="button" className={`admin-nav-item-btn${tab === 'courses' ? ' active' : ''}`} onClick={() => setTab('courses')}>
              <span>📘</span><span>{isEn ? 'My Courses' : 'كورساتي'} ({courses.length})</span>
            </button>
            <button type="button" className={`admin-nav-item-btn${tab === 'students' ? ' active' : ''}`} onClick={() => setTab('students')}>
              <span>👨‍🎓</span><span>{isEn ? 'My Students' : 'طلابي وتقدمهم'}</span>
            </button>
            <button type="button" className={`admin-nav-item-btn${tab === 'earnings' ? ' active' : ''}`} onClick={() => setTab('earnings')}>
              <span>💰</span><span>{isEn ? 'Earnings & Withdrawals' : 'الأرباح وطلبات السحب'}</span>
            </button>
            <button type="button" className={`admin-nav-item-btn${tab === 'apply' ? ' active' : ''}`} onClick={() => setTab('apply')}>
              <span>📝</span><span>{isEn ? 'Apply as Instructor' : 'نموذج انضم كمدرب'}</span>
            </button>
          </div>
          <div className="admin-sidebar-footer">
            <button type="button" onClick={() => window.location.assign('/support')}>🎧 {isEn ? 'Support Center' : 'مركز الدعم'}</button>
            <button type="button" onClick={() => window.location.assign('/')}>🏠 {isEn ? 'Back to Website' : 'العودة للموقع'}</button>
          </div>
        </aside>

        <div className="admin-pro-content" style={{ display: 'grid', gap: '18px' }}>
          {msg && (
            <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '12px 16px', borderRadius: '12px', fontWeight: 800 }}>
              {msg}
            </div>
          )}

          {tab === 'overview' && (
            <>
              <div className="admin-ov-header">
                <div>
                  <h2>🎓 {isEn ? 'Instructor Dashboard' : 'لوحة المدرب المستقلة'}</h2>
                  <p>{isEn ? 'Your courses, students, and transparent earnings breakdown' : 'متابعة كورساتك، طلابك، وصافي أرباحك وطلبات السحب'}</p>
                </div>
                <button type="button" className="admin-quick-btn tone-gold" onClick={() => setTab('apply')}>
                  + {isEn ? 'Instructor Application' : 'تقديم طلب انضمام كمدرب'}
                </button>
              </div>

              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">{isEn ? 'Gross Course Sales' : 'إجمالي المبيعات'}</span>
                  <strong className="admin-kpi-val">{grossSales.toLocaleString()} ج.م</strong>
                  <span className="admin-kpi-sub">{isEn ? `Commission: ${commissionPct}%` : `عمولة المنصة: ${commissionPct}%`}</span>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">{isEn ? 'Net Earnings' : 'صافي أرباح المدرب'}</span>
                  <strong className="admin-kpi-val">{netEarnings.toLocaleString()} ج.م</strong>
                  <span className="admin-kpi-sub">{isEn ? `Available: ${availableBalance} EGP` : `متاح للسحب: ${availableBalance} ج.م`}</span>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">{isEn ? 'Enrolled Students' : 'الطلاب المسجلون'}</span>
                  <strong className="admin-kpi-val">{enrollments.length}</strong>
                  <span className="admin-kpi-sub">{isEn ? 'Across your courses' : 'في كورساتك'}</span>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">{isEn ? 'Published Courses' : 'كورساتي'}</span>
                  <strong className="admin-kpi-val">{courses.length}</strong>
                  <span className="admin-kpi-sub">★ 4.9</span>
                </div>
              </div>
            </>
          )}

          {tab === 'courses' && (<><InstructorCourseAndCohortsPanel user={user} courses={courses} enrollments={enrollments} onCoursesChanged={setCourses} /></>) }
{tab === 'courses' && (
            <div className="admin-white-panel">
              <div className="admin-white-head">
                <h3>📘 {isEn ? 'My Courses' : 'كورساتي وحالة الاعتماد'}</h3>
              </div>
              {courses.length === 0 ? (
                <p style={{ color: '#64748B' }}>{isEn ? 'No courses assigned yet.' : 'لا توجد كورسات مرتبطة بحسابك حالياً.'}</p>
              ) : (
                courses.map((c) => (
                  <div key={c.id} className="admin-list-row" onClick={() => window.location.assign(`/courses/${c.slug}`)}>
                    <div>
                      <strong>{c.title}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#64748B' }}>{Number(c.price || 0) === 0 ? 'مجاني' : `${c.price} ج.م`}</div>
                    </div>
                    <span className="admin-pill-blue">{c.status || 'published'}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'students' && (
            <div className="admin-white-panel">
              <div className="admin-white-head">
                <h3>👨‍🎓 {isEn ? 'Student Progress Analytics' : 'تحليلات تقدم طلابي'}</h3>
              </div>
              {enrollments.length === 0 ? (
                <p style={{ color: '#64748B' }}>{isEn ? 'No student enrollments yet.' : 'لا يوجد طلاب مسجلون في كورساتك حالياً.'}</p>
              ) : (
                enrollments.map((en) => {
                  const c = courses.find((x) => x.id === en.course_id);
                  return (
                    <div key={en.id} className="admin-list-row">
                      <span>👤 {en.student_name || en.user_id?.slice(0, 8)} — <strong>{c?.title || 'كورس'}</strong></span>
                      <span className="admin-pill-gold">{Number(en.progress || 0)}% مكتمل</span>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'earnings' && (
            <div className="admin-ov-split">
              <div className="admin-white-panel">
                <div className="admin-white-head"><h3>🏦 {isEn ? 'Request Withdrawal' : 'طلب سحب أرباح'}</h3></div>
                <form onSubmit={handleRequestPayout} style={{ display: 'grid', gap: '10px' }}>
                  <input
                    type="number"
                    required
                    min="50"
                    value={payoutForm.amount}
                    onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                    placeholder="المبلغ المطلوب (ج.م)"
                    style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
                  />
                  <select
                    value={payoutForm.method}
                    onChange={(e) => setPayoutForm({ ...payoutForm, method: e.target.value })}
                    style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
                  >
                    <option value="vodafone_cash">فودافون كاش</option>
                    <option value="instapay">إنستاباي (InstaPay)</option>
                    <option value="bank_transfer">تحويل بنكي</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={payoutForm.details}
                    onChange={(e) => setPayoutForm({ ...payoutForm, details: e.target.value })}
                    placeholder="رقم المحفظة أو حساب إنستاباي"
                    style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
                  />
                  <button type="submit" style={{ padding: '11px', borderRadius: '10px', border: 'none', background: '#0D4C8F', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                    إرسال طلب السحب
                  </button>
                </form>
              </div>

              <div className="admin-white-panel">
                <div className="admin-white-head"><h3>📋 {isEn ? 'Withdrawal History' : 'سجل طلبات السحب'}</h3></div>
                {payouts.length === 0 ? (
                  <p style={{ color: '#64748B' }}>لا توجد طلبات سحب سابقة.</p>
                ) : (
                  payouts.map((p) => (
                    <div key={p.id} className="admin-list-row">
                      <span><strong>{p.amount} ج.م</strong> ({p.payout_method})</span>
                      <span className="admin-pill-gold">{p.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'apply' && (
            <div className="admin-white-panel">
              <div className="admin-white-head"><h3>📝 {isEn ? 'Apply to Teach on Montessori Platform' : 'نموذج انضم كمدرب في منصة منتسوري'}</h3></div>
              <form onSubmit={handleApplyInstructor} style={{ display: 'grid', gap: '12px', maxWidth: '560px' }}>
                <input type="text" required value={applyForm.full_name} onChange={(e) => setApplyForm({ ...applyForm, full_name: e.target.value })} placeholder="الاسم الكامل" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
                <input type="email" required dir="ltr" value={applyForm.email} onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })} placeholder="email@example.com" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
                <input type="text" value={applyForm.phone} onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })} placeholder="رقم الواتساب / الهاتف" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
                <input type="text" required value={applyForm.specialty} onChange={(e) => setApplyForm({ ...applyForm, specialty: e.target.value })} placeholder="التخصص التدريبي (مثلاً: منتسوري / طفولة مبكرة / إدارة حضانات)" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
                <textarea rows="3" value={applyForm.bio} onChange={(e) => setApplyForm({ ...applyForm, bio: e.target.value })} placeholder="نبذة مختصرة عن خبرتك التدريبية..." style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1' }} />
                <button type="submit" style={{ padding: '11px 18px', borderRadius: '10px', border: 'none', background: '#F5A623', color: '#111827', fontWeight: 900, cursor: 'pointer' }}>
                  إرسال طلب الانضمام كمدرب
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}