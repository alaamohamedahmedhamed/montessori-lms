import React, { useEffect, useState } from 'react';

function useLang() {
  const [lang, setLang] = useState(() => localStorage.getItem('montessori_lang') || 'ar');
  useEffect(() => {
    const sync = () => setLang(localStorage.getItem('montessori_lang') || 'ar');
    window.addEventListener('storage', sync);
    window.addEventListener('montessori:lang-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('montessori:lang-change', sync);
    };
  }, []);
  return lang === 'en';
}

// Hidden so Courses sit directly below Hero
export function TrustStatsStrip() {
  return null;
}

export function CategoriesSection() {
  return null;
}

export const FeaturedCategoriesSection = CategoriesSection;

export function LearningPathsSection() {
  const isEn = useLang();
  const [expandedTrackId, setExpandedTrackId] = useState(() => (typeof window !== 'undefined' && window.innerWidth <= 768 ? '' : 'teacher-track'));

  const tracks = [
    {
      id: 'teacher-track',
      badge: isEn ? '⭐ Track 01' : '⭐ المسار الأول',
      meta: isEn ? '📘 3 Stages • 6 Hours' : '📘 3 مراحل • 6 ساعات',
      title: isEn ? 'Certified Montessori Teacher Track' : 'مسار تأهيل معلمة منتسوري المحترفة',
      desc: isEn
        ? 'A complete journey from Maria Montessori philosophy, practical life, sensorial tools, math & language to classroom leadership.'
        : 'رحلة متكاملة من فلسفة ماريا منتسوري، الحياة العملية، الحواس، الرياضيات، واللغة حتى قيادة الفصل.',
      startUrl: '/courses/montessori-basics-course',
      steps: [
        {
          num: '1',
          title: isEn ? 'Montessori Method Basics' : 'أساسيات منهج المونتيسوري',
          info: isEn ? 'Beginner • 35 min • Free' : 'مبتدئ • 35 دقيقة • مجاني',
          url: '/courses/montessori-basics-course',
        },
        {
          num: '2',
          title: isEn ? 'Practical Life Activities' : 'أنشطة الحياة العملية',
          info: isEn ? 'Beginner • 35 min • Free' : 'مبتدئ • 35 دقيقة • مجاني',
          url: '/courses/practical-life-course',
        },
        {
          num: '3',
          title: isEn ? 'Prepared Classroom Environment' : 'إعداد البيئة الصفية',
          info: isEn ? 'Intermediate • 35 min • 450 EGP' : 'متوسط • 35 دقيقة • 450 ج.م',
          url: '/courses/classroom-environment-course',
        },
      ],
    },
    {
      id: 'nursery-track',
      badge: isEn ? '🏫 Track 02' : '🏫 المسار الثاني',
      meta: isEn ? '📘 3 Stages • 8 Hours' : '📘 3 مراحل • 8 ساعات',
      title: isEn ? 'Nursery & Kindergarten Management Track' : 'مسار تأسيس وإدارة الحضانات ورياض الأطفال',
      desc: isEn
        ? 'A practical blueprint for classroom setup, team hiring, educational quality assurance, and professional nursery marketing.'
        : 'خطة عملية لتجهيز البيئة الصفية، اختيار الكوادر، الجودة التربوية، والتسويق الاحترافي للحضانة.',
      startUrl: '/courses/classroom-environment-course',
      steps: [
        {
          num: '1',
          title: isEn ? 'Prepared Classroom Environment' : 'إعداد البيئة الصفية',
          info: isEn ? 'Intermediate • 35 min • 450 EGP' : 'متوسط • 35 دقيقة • 450 ج.م',
          url: '/courses/classroom-environment-course',
        },
        {
          num: '2',
          title: isEn ? 'Montessori Method Basics' : 'أساسيات منهج المونتيسوري',
          info: isEn ? 'Beginner • 35 min • Free' : 'مبتدئ • 35 دقيقة • مجاني',
          url: '/courses/montessori-basics-course',
        },
        {
          num: '3',
          title: isEn ? 'Practical Life Activities' : 'أنشطة الحياة العملية',
          info: isEn ? 'Beginner • 35 min • Free' : 'مبتدئ • 35 دقيقة • مجاني',
          url: '/courses/practical-life-course',
        },
      ],
    },
  ];

  const goToUrl = (url) => {
    window.location.assign(url);
  };

  const handleCardMove = (e) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = ((y / r.height) - 0.5) * -6;
    const ry = ((x / r.width) - 0.5) * 6;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-8px) scale(1.01)`;
  };

  const handleCardLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)';
  };

  return (
    <section id="paths" className="section-panel">
      <div className="section-inner">
        <div className="section-header">
          <h2>{isEn ? 'Integrated Learning Paths' : 'المسارات التعليمية المتكاملة'}</h2>
          <p>
            {isEn
              ? 'Structured step-by-step study plans taking you from fundamentals to certification'
              : 'خطة دراسية متسلسلة تأخذك من الأساسيات حتى الاحتراف والاعتماد'}
          </p>
        </div>

        <div className="paths-grid-pro">
          {tracks.map((track) => {
            const isExpanded = expandedTrackId === track.id;
            return (
              <div
                key={track.id}
                className="path-card-pro"
                onMouseMove={handleCardMove}
                onMouseLeave={handleCardLeave}
              >
                <div className="path-card-top">
                  <span className="path-badge-pro">{track.badge}</span>
                  <span className="path-meta-pro">{track.meta}</span>
                </div>

                <h3 className="path-title-pro">{track.title}</h3>
                <p className="path-desc-pro">{track.desc}</p>

                <div className="path-actions-pro">
                  <button
                    type="button"
                    className="path-start-btn-pro"
                    onClick={() => goToUrl(track.startUrl)}
                  >
                    <span>{isEn ? 'Start Track Now' : 'ابدأ المسار الآن'}</span>
                    <span className="path-btn-arrow">{isEn ? '→' : '←'}</span>
                  </button>

                  <button
                    type="button"
                    className="path-toggle-btn-pro"
                    onClick={() => setExpandedTrackId(isExpanded ? '' : track.id)}
                  >
                    {isExpanded
                      ? (isEn ? 'Hide Roadmap ▲' : 'إخفاء خطة المسار ▲')
                      : (isEn ? 'View Roadmap ▼' : 'عرض خطة المسار ▼')}
                  </button>
                </div>

                {isExpanded && (
                  <div className="path-roadmap-pro">
                    <div className="path-roadmap-label-pro">
                      {isEn ? 'Track Stages (Click any stage to open):' : 'مراحل المسار (اضغط على أي مرحلة لفتح الكورس):'}
                    </div>
                    <div className="path-steps-list-pro">
                      {track.steps.map((step) => (
                        <button
                          key={step.num}
                          type="button"
                          className="path-step-btn-pro"
                          onClick={() => goToUrl(step.url)}
                        >
                          <span className="path-step-circle-pro">{step.num}</span>
                          <span className="path-step-info-pro">
                            <strong>{step.title}</strong>
                            <small>{step.info}</small>
                          </span>
                          <span className="path-step-open-pro">{isEn ? 'Open →' : 'فتح ←'}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUsSection() {
  const isEn = useLang();
  const items = [
    { icon: '🎥', text: isEn ? 'Practical Classroom Video Demos' : 'تطبيق عملي مصور داخل الفصول' },
    { icon: '📜', text: isEn ? 'Verified Digital Certificates' : 'شهادات رقمية موثقة برقم تحقق' },
    { icon: '👩‍🏫', text: isEn ? 'Certified Montessori Trainers' : 'إشراف مدربات منتسوري معتمدات' },
    { icon: '🧩', text: isEn ? 'Step-by-Step Practical Tools' : 'شرح تفصيلي للأدوات الحسية والعملية' },
    { icon: '🏫', text: isEn ? 'Nursery Setup & Quality Guides' : 'دليل تأسيس وإدارة الحضانات' },
  ];

  return (
    <section id="why-us" className="cinematic-strip-section section-panel">
      <div className="section-header" style={{ marginBottom: '18px' }}>
        <h2>{isEn ? 'Why Montessori Platform?' : 'لماذا منصة منتسوري؟'}</h2>
      </div>
      <div className="cinematic-marquee">
        <div className="cinematic-track">
          {[...items, ...items].map((item, idx) => (
            <div key={idx} className="cinematic-pill">
              <span>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InstructorsSection() {
  const isEn = useLang();
  const [activeIndex, setActiveIndex] = useState(0);

  const trainers = [
    {
      initials: isEn ? 'EA' : 'إ أ',
      badge: isEn ? 'AMI Certified Trainer' : 'مدربة منتسوري معتمدة AMI',
      name: isEn ? 'Ms. Enas El-Amin' : 'أ. إيناس الأمين',
      role: isEn ? 'Teacher Training & Curriculum Author' : 'خبيرة تأهيل المعلمات ومؤلفة مناهج',
      bio: isEn
        ? '12+ years training early childhood educators and designing authentic prepared Montessori classrooms.'
        : 'خبرة تتجاوز 12 عاماً في تدريب معلمات الطفولة المبكرة وتصميم البيئات الصفية وفق معايير المنتسوري.',
      rating: '★ 4.9',
      courses: isEn ? '6 Courses' : '6 كورسات',
      url: '/courses/montessori-basics-course',
    },
    {
      initials: isEn ? 'HA' : 'هـ ع',
      badge: isEn ? 'Nursery Quality Consultant' : 'استشارية جودة الحضانات',
      name: isEn ? 'Dr. Huda Abdelrahman' : 'د. هدى عبد الرحمن',
      role: isEn ? 'Nursery Setup & Management Expert' : 'تأسيس وإدارة رياض الأطفال والحضانات',
      bio: isEn
        ? 'Specialized in operational systems, teacher coaching, and early childhood quality assurance.'
        : 'متخصصة في نظم التشغيل التربوي، اختيار وتأهيل الكوادر، وتطبيق معايير الجودة في الحضانات الحديثة.',
      rating: '★ 4.9',
      courses: isEn ? '4 Courses' : '4 كورسات',
      url: '/courses/classroom-environment-course',
    },
    {
      initials: isEn ? 'SM' : 'س م',
      badge: isEn ? 'Practical Life Specialist' : 'أخصائية الحياة العملية',
      name: isEn ? 'Ms. Sara Mahmoud' : 'أ. سارة محمود',
      role: isEn ? 'Sensorial & Practical Life Trainer' : 'مدربة الأنشطة الحسية والحياة العملية',
      bio: isEn
        ? 'Specialized in daily hands-on activities that build child independence and focus from ages 2 to 6.'
        : 'متخصصة في تصميم الأنشطة التطبيقية اليومية لتنمية استقلالية الطفل وتركيزه من عمر 2 إلى 6 سنوات.',
      rating: '★ 4.8',
      courses: isEn ? '5 Courses' : '5 كورسات',
      url: '/courses/practical-life-course',
    },
    {
      initials: isEn ? 'MS' : 'م ش',
      badge: isEn ? 'Positive Parenting Advisor' : 'استشارية تربية إيجابية',
      name: isEn ? 'Ms. Mona El-Sherif' : 'أ. منى الشريف',
      role: isEn ? 'Parent Coaching & Sensitive Periods' : 'توجيه الأمهات وملاحظة الفترات الحساسة',
      bio: isEn
        ? 'Helps mothers and educators apply Montessori principles at home using simple, practical tools.'
        : 'تساعد الأمهات والمعلمات على تطبيق مبادئ المنتسوري داخل المنزل بأدوات بسيطة ونتائج ملموسة.',
      rating: '★ 4.9',
      courses: isEn ? '3 Courses' : '3 كورسات',
      url: '/courses/montessori-basics-course',
    },
  ];

  const total = trainers.length;
  const moveStep = (dir) => {
    setActiveIndex((prev) => (prev + dir + total) % total);
  };

  return (
    <section id="instructors" className="section-panel coverflow-section-pro">
      <div className="section-inner">
        <div className="section-header">
          <h2>{isEn ? 'Meet Our Trainers & Experts' : 'فريق المدربين والخبراء'}</h2>
          <p>
            {isEn
              ? 'Learn directly from certified Montessori practitioners and early childhood leaders'
              : 'تعلّم مباشرة على يد نخبة من المدربات والخبراء المعتمدين في منهج المنتسوري والطفولة المبكرة'}
          </p>
        </div>

        <div className="coverflow-stage-pro">
          {trainers.map((tr, i) => {
            let diff = i - activeIndex;
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;

            const tx = isEn ? diff * 250 : diff * -250;
            const tz = Math.abs(diff) * -140;
            const ry = isEn ? diff * -26 : diff * 26;
            const scale = diff === 0 ? 1.04 : 0.86;
            const opacity = Math.abs(diff) > 1 ? 0.22 : diff === 0 ? 1 : 0.72;

            return (
              <div
                key={i}
                className={`cf-card-pro${diff === 0 ? ' is-active' : ''}`}
                style={{
                  transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${scale})`,
                  opacity,
                  zIndex: 10 - Math.abs(diff),
                }}
                onClick={() => setActiveIndex(i)}
              >
                <div className="cf-avatar-ring">{tr.initials}</div>
                <span className="cf-trainer-badge">{tr.badge}</span>
                <h3 className="cf-trainer-name">{tr.name}</h3>
                <div className="cf-trainer-role">{tr.role}</div>
                <p className="cf-trainer-bio">{tr.bio}</p>
                <div className="cf-trainer-stats">
                  <span className="cf-stat-pill">{tr.rating}</span>
                  <span className="cf-stat-pill">📘 {tr.courses}</span>
                </div>
                <button
                  type="button"
                  className="cf-trainer-cta"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.assign(tr.url);
                  }}
                >
                  {isEn ? 'Explore Trainer Courses →' : 'استكشف كورسات المدرب ←'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="cf-controls-pro">
          <button
            type="button"
            className="cf-arrow-btn"
            onClick={() => moveStep(-1)}
            aria-label={isEn ? 'Previous trainer' : 'المدرب السابق'}
            title={isEn ? 'Previous' : 'السابق'}
          >
            {isEn ? '←' : '→'}
          </button>

          <div className="cf-dots-row">
            {trainers.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`cf-dot-btn${i === activeIndex ? ' active' : ''}`}
                onClick={() => setActiveIndex(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="cf-arrow-btn"
            onClick={() => moveStep(1)}
            aria-label={isEn ? 'Next trainer' : 'المدرب التالي'}
            title={isEn ? 'Next' : 'التالي'}
          >
            {isEn ? '→' : '←'}
          </button>
        </div>
      </div>
    </section>
  );
}

export const FeaturedInstructorsSection = InstructorsSection;

export function NewsletterSection() {
  const isEn = useLang();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || !clean.includes('@')) {
      setStatus('error');
      setMsg(isEn ? 'Please enter a valid email address.' : 'من فضلك أدخل بريداً إلكترونياً صحيحاً.');
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem('montessori_newsletter_subscribers') || '[]');
      if (!existing.includes(clean)) {
        existing.push(clean);
        localStorage.setItem('montessori_newsletter_subscribers', JSON.stringify(existing));
      }
      setStatus('success');
      setMsg(
        isEn
          ? `Subscribed (${clean})! You will receive our weekly Montessori guides & offers.`
          : `تم اشتراكك بنجاح (${clean})! ستصلك أحدث الأدلة التربوية وأكواد الخصم.`
      );
      setEmail('');
    } catch {
      setStatus('error');
      setMsg(isEn ? 'Could not save subscription. Please try again.' : 'حدث خطأ أثناء التسجيل، حاول مرة أخرى.');
    }
  };

  return (
    <section id="newsletter" className="section-panel">
      <div className="section-inner">
        <div className="newsletter-card-pro">
          <div className="newsletter-copy-pro">
            <span className="newsletter-pill-pro">
              {isEn ? '✉️ Weekly Educational Digest' : '✉️ النشرة التربوية الأسبوعية'}
            </span>
            <h2 className="newsletter-title-pro">
              {isEn ? 'Subscribe to Montessori Weekly Tips' : 'اشترك في النشرة التربوية الأسبوعية'}
            </h2>
            <p className="newsletter-desc-pro">
              {isEn
                ? 'Receive new courses, printable Montessori activities, and exclusive discount codes directly in your inbox.'
                : 'احصل على أحدث الكورسات، الأنشطة القابلة للطباعة، وأكواد الخصم الحصرية مباشرة على بريدك.'}
            </p>
          </div>

          <div className="newsletter-form-wrap-pro">
            <form onSubmit={handleJoin} className="newsletter-form-pro">
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder={isEn ? 'Enter your email address...' : 'أدخل بريدك الإلكتروني...'}
                className="newsletter-input-pro"
              />
              <button type="submit" className="newsletter-btn-pro">
                {isEn ? 'Subscribe Now' : 'اشترك الآن'}
              </button>
            </form>

            {status === 'success' && (
              <div className="newsletter-feedback-pro is-success">✓ {msg}</div>
            )}
            {status === 'error' && (
              <div className="newsletter-feedback-pro is-error">⚠️ {msg}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqAndNewsletterSection() {
  const isEn = useLang();
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: isEn ? 'Do I receive a verified certificate after finishing a course?' : 'هل أحصل على شهادة معتمدة بعد إنهاء الكورس؟',
      a: isEn
        ? 'Yes, every completed course issues a digital certificate with a unique verification code.'
        : 'نعم، بعد إتمام الدروس تحصل على شهادة رقمية برقم تحقق فوري يمكن التأكد منه عبر المنصة.',
    },
    {
      q: isEn ? 'Are the courses suitable for beginners and mothers?' : 'هل الكورسات مناسبة للمبتدئات والأمهات بدون خبرة سابقة؟',
      a: isEn
        ? 'Yes, tracks start from fundamentals step-by-step with practical video examples.'
        : 'بالتأكيد، المسارات تبدأ من الأساسيات خطوة بخطوة مع أمثلة تطبيقية واضحة بالفيديو.',
    },
    {
      q: isEn ? 'How can I pay for paid courses in Egypt?' : 'ما هي طرق الدفع المتاحة للاشتراك في الكورسات المدفوعة؟',
      a: isEn
        ? 'You can pay via Vodafone Cash, InstaPay, Fawry, or bank card and upload the receipt directly.'
        : 'يمكنك الدفع عبر فودافون كاش أو إنستاباي أو فوري أو البطاقة البنكية مع رفع إيصال التحويل مباشرة.',
    },
  ];

  return (
    <>
      <section id="faq" className="section-panel">
        <div className="section-inner">
          <div className="section-header">
            <h2>{isEn ? 'Frequently Asked Questions' : 'الأسئلة الشائعة'}</h2>
            <p>{isEn ? 'Quick answers about courses, certificates, and enrollment' : 'إجابات سريعة حول الكورسات، الشهادات، وطرق الاشتراك'}</p>
          </div>

          <div style={{ display: 'grid', gap: '12px', maxWidth: '860px', margin: '0 auto' }}>
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="white-card" style={{ padding: '16px 20px' }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      textAlign: 'inherit',
                      fontWeight: 800,
                      fontSize: '1rem',
                      color: '#111827',
                    }}
                  >
                    <span>{item.q}</span>
                    <span style={{ color: '#0D4C8F', fontSize: '1.2rem' }}>{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <p style={{ margin: '10px 0 0', fontSize: '0.92rem', color: '#4B5563', lineHeight: 1.65 }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <NewsletterSection />
    </>
  );
}