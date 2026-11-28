import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../../data/platformStore';
import ImageSlot from '../../../components/ImageSlot';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export function AboutCoursesPage() {
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';
  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">{isEn ? 'About Courses' : 'نبذة عن الكورسات'}</span>
        <h1 className="article-read-title">
          {isEn ? 'Structured Sequential Learning' : 'نظام التعلم المتسلسل في الكورسات'}
        </h1>
        <div style={{ margin: '1.25rem 0' }}>
          <ImageSlot src={siteSettings?.images?.aboutCoursesImageUrl} alt="نبذة عن الكورسات" aspectRatio="16 / 8" />
        </div>
        <p className="article-lead">
          {isEn
            ? 'Our courses are organized into sequential units and lessons with progress tracking, practical files, quizzes, and verified certificates.'
            : 'صُممت الكورسات في منصتنا لتسير معك خطوة بخطوة عبر وحدات ودروس متسلسلة، مع تتبع نسبة الإكمال، ملفات تطبيقية، اختبارات، وشهادات إتمام موثّقة.'}
        </p>
        <Link to="/#courses" className="btn-primary">
          {isEn ? 'Browse Courses' : 'تصفح الكورسات المتاحة'}
        </Link>
      </div>
    </section>
  );
}

export function TermsPage() {
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';
  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">{isEn ? 'Legal' : 'الشروط والأحكام'}</span>
        <h1 className="article-read-title">{isEn ? 'Terms of Use' : 'شروط الاستخدام'}</h1>
        <div className="article-body-paragraphs">
          <p>1. يُمنح المشترك حق الوصول للمحتوى التعليمي للاستخدام الشخصي والتعليمي فقط، ولا يجوز إعادة نشر الدروس أو مشاركة الحساب.</p>
          <p>2. تحترم المنصة حقوق الملكية الفكرية لجميع المحاضرين والمحتوى المرئي والمكتوب.</p>
          <p>3. تحتفظ إدارة المنصة بحق إيقاف أي حساب يخالف آداب المناقشة والتعليقات.</p>
        </div>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';
  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">{isEn ? 'Privacy' : 'الخصوصية'}</span>
        <h1 className="article-read-title">{isEn ? 'Privacy Policy' : 'سياسة الخصوصية'}</h1>
        <div className="article-body-paragraphs">
          <p>نلتزم بحماية بيانات الطلاب والمحاضرين وعدم مشاركتها مع أي طرف ثالث غير مصرح له.</p>
          <p>تُحفظ كلمات المرور مشفرة بالكامل عبر Supabase Auth، وتُحمى بيانات التقدم والشهادات بسياسات أمان على مستوى الخادم (RLS).</p>
        </div>
      </div>
    </section>
  );
}

export function FaqPage() {
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';
  const items = [
    { q: 'كيف أسجل في كورس؟', a: 'افتح صفحة الكورس واضغط على زر "سجّل مجاناً" أو تواصل مع الإدارة لتفعيل الاشتراك المدفوع.' },
    { q: 'هل الدروس متسلسلة؟', a: 'نعم، كل كورس مقسم إلى وحدات ودروس مرتبة مع شريط تقدم وملاحظات شخصية وزر الدرس التالي والسابق.' },
    { q: 'كيف أتحقق من صحة الشهادة؟', a: 'من خلال صفحة "تحقق من صحة الشهادة" بإدخال رمز الشهادة الفريد.' }
  ];
  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">{isEn ? 'FAQ' : 'الأسئلة الشائعة'}</span>
        <h1 className="article-read-title">{isEn ? 'Frequently Asked Questions' : 'الأسئلة الشائعة'}</h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
          {items.map((item) => (
            <div key={item.q} className="article-author-box" style={{ flexDirection: 'column', alignItems: 'flex-start', marginBottom: 0 }}>
              <strong>{item.q}</strong>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CertificateGuidePage() {
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';
  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">{isEn ? 'Certificates' : 'الشهادات'}</span>
        <h1 className="article-read-title">
          {isEn ? 'How to Get Your Certificate' : 'كيفية الحصول على شهادة الإتمام'}
        </h1>
        <div style={{ margin: '1.25rem 0' }}>
          <ImageSlot src={siteSettings?.images?.certificatePreviewUrl} alt="شهادة إتمام" aspectRatio="16 / 9" />
        </div>
        <div className="article-body-paragraphs">
          <p>1. سجّل في الكورس وأكمل جميع الدروس المتسلسلة حتى تصل نسبة الإكمال إلى 100%.</p>
          <p>2. اجتز الاختبارات والواجبات المطلوبة بنجاح.</p>
          <p>3. تصدر لك شهادة إتمام برمز تحقق فريد يمكنك مشاركته مع جهات التوظيف.</p>
        </div>
        <Link to="/verify-certificate" className="btn-primary">
          {isEn ? 'Verify a Certificate' : 'تحقق من صحة شهادة الآن'}
        </Link>
      </div>
    </section>
  );
}

export function VerifyCertificatePage() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleVerify(event) {
    event.preventDefault();
    const clean = code.trim();
    if (!clean) return;
    setLoading(true);
    setErrorMsg('');
    setResult(null);

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      setErrorMsg('اتصال قاعدة البيانات غير مفعل.');
      return;
    }

    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('certificate_code', clean)
      .maybeSingle();

    setLoading(false);
    if (error || !data) {
      setErrorMsg('لم يتم العثور على شهادة صالحة بهذا الرمز. تأكد من كتابة الرمز بدقة (مثال للتجربة: MONT-2026-1001).');
      return;
    }
    setResult(data);
  }

  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">التحقق الرسمي</span>
        <h1 className="article-read-title">تحقق من صحة الشهادة</h1>
        <p className="article-lead">أدخل رمز الشهادة المطبوع أسفل الشهادة للتأكد من اعتمادها (جرّب الرمز: MONT-2026-1001).</p>

        <form onSubmit={handleVerify} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <input
            type="text"
            dir="ltr"
            className="search-input"
            style={{ flex: 1, minWidth: '220px' }}
            placeholder="MONT-2026-1001"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'جاري التحقق...' : 'تحقق الآن'}
          </button>
        </form>

        {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
        {result && (
          <div className="admin-feedback-banner" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.35rem' }}>
            <strong>✅ شهادة صالحة ومعتمدة</strong>
            <span>الاسم: {result.student_name}</span>
            <span>الكورس: {result.course_title}</span>
            <span>تاريخ الإصدار: {result.issued_at} | الرمز: {result.certificate_code}</span>
          </div>
        )}
      </div>
    </section>
  );
}

export function JoinInstructorPage() {
  const [form, setForm] = useState({ full_name: '', email: '', specialty: '', bio: '', portfolio_url: '' });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');

    const { error } = await supabase.from('instructor_applications').insert({
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      specialty: form.specialty.trim(),
      bio: form.bio.trim(),
      portfolio_url: form.portfolio_url.trim()
    });

    setSaving(false);
    if (error) {
      setErrorMsg('تعذر إرسال الطلب حاليًا، تأكد من البيانات.');
      return;
    }
    setForm({ full_name: '', email: '', specialty: '', bio: '', portfolio_url: '' });
    setStatusMsg('تم استلام طلبك للانضمام كمحاضر بنجاح، وسيتواصل معك فريق الإدارة قريباً.');
  }

  return (
    <section className="section-container article-read-container">
      <div className="article-sheet">
        <span className="category-badge">فريق التدريس</span>
        <h1 className="article-read-title">انضم إلينا كمحاضر</h1>
        <p className="article-lead">شارك خبرتك التربوية أو التقنية مع آلاف المتعلمين عبر منصتنا.</p>

        {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
        {statusMsg && <div className="admin-feedback-banner">{statusMsg}</div>}

        <form onSubmit={handleSubmit} className="editor-form">
          <div className="editor-grid-2">
            <div className="form-group">
              <label>الاسم الكامل *</label>
              <input type="text" className="search-input" value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>البريد الإلكتروني *</label>
              <input type="email" dir="ltr" className="search-input" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
            </div>
          </div>
          <div className="editor-grid-2">
            <div className="form-group">
              <label>التخصص التدريبي *</label>
              <input type="text" className="search-input" value={form.specialty} onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>رابط أعمال أو سيرة ذاتية (اختياري)</label>
              <input type="url" dir="ltr" className="search-input" value={form.portfolio_url} onChange={(e) => setForm((p) => ({ ...p, portfolio_url: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label>نبذة عن خبرتك</label>
            <textarea rows="3" className="search-input" value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'جاري الإرسال...' : 'إرسال طلب الانضمام'}
          </button>
        </form>
      </div>
    </section>
  );
}

export function ContactPage() {
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';
  const [form, setForm] = useState({ sender_name: '', sender_email: '', subject: '', message: '' });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');

    const { error } = await supabase.from('contact_messages').insert({
      sender_name: form.sender_name.trim(),
      sender_email: form.sender_email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim()
    });

    setSaving(false);
    if (error) {
      setErrorMsg('تعذر إرسال الرسالة حاليًا.');
      return;
    }
    setForm({ sender_name: '', sender_email: '', subject: '', message: '' });
    setStatusMsg('تم إرسال رسالتك بنجاح! سنرد عليك في أقرب وقت.');
  }

  return (
    <section className="section-container">
      <div className="contact-section-grid">
        <div className="admin-section-card">
          <span className="category-badge">{isEn ? 'Contact Us' : 'تواصل معنا'}</span>
          <h1 className="article-read-title" style={{ fontSize: '1.75rem' }}>
            {isEn ? 'We Are Here to Help' : 'يسعدنا تواصلك معنا'}
          </h1>
          <div style={{ margin: '1rem 0' }}>
            <ImageSlot src={siteSettings?.images?.contactBannerUrl} alt="تواصل معنا" aspectRatio="16 / 9" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.94rem' }}>
            <div><strong>البريد الإلكتروني:</strong> {siteSettings.email}</div>
            {siteSettings.phone && <div><strong>الهاتف:</strong> <span dir="ltr">{siteSettings.phone}</span></div>}
            {siteSettings.whatsapp && <div><strong>واتساب:</strong> <span dir="ltr">{siteSettings.whatsapp}</span></div>}
            {siteSettings.address && <div><strong>العنوان:</strong> {siteSettings.address}</div>}
          </div>
        </div>

        <div className="admin-section-card">
          <h2 style={{ marginTop: 0 }}>{isEn ? 'Send a Message' : 'أرسل استفسارك مباشرة'}</h2>
          {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
          {statusMsg && <div className="admin-feedback-banner">{statusMsg}</div>}

          <form onSubmit={handleSubmit} className="editor-form">
            <div className="editor-grid-2">
              <div className="form-group">
                <label>الاسم *</label>
                <input type="text" className="search-input" value={form.sender_name} onChange={(e) => setForm((p) => ({ ...p, sender_name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>البريد الإلكتروني *</label>
                <input type="email" dir="ltr" className="search-input" value={form.sender_email} onChange={(e) => setForm((p) => ({ ...p, sender_email: e.target.value }))} required />
              </div>
            </div>
            <div className="form-group">
              <label>الموضوع</label>
              <input type="text" className="search-input" value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>نص الرسالة *</label>
              <textarea rows="4" className="search-input" value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} required />
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'جاري الإرسال...' : 'إرسال الرسالة'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}