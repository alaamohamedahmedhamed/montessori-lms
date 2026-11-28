import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePlatform } from '../../../data/platformStore';
import { fetchCertificateByCode } from '../services/certificateService';

export default function CertificateViewerPage() {
  const { code } = useParams();
  const { siteSettings } = usePlatform();
  const isEn = siteSettings?.defaultLanguage === 'en';

  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const data = await fetchCertificateByCode(code);
      if (active) {
        setCertificate(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [code]);

  const siteName = isEn
    ? siteSettings?.siteNameEn || siteSettings?.siteName || 'Montessori Academy'
    : siteSettings?.siteName || 'منصة منتسوري';

  if (loading) {
    return (
      <section className="section-container empty-state">
        {isEn ? 'Loading certificate...' : 'جاري تحميل الشهادة...'}
      </section>
    );
  }

  if (!certificate) {
    return (
      <section className="section-container empty-state">
        <h1>{isEn ? 'Certificate Not Found' : 'لم يتم العثور على الشهادة'}</h1>
        <p>
          {isEn
            ? 'Please verify the certificate code and try again.'
            : 'تأكد من صحة رمز الشهادة وحاول مرة أخرى.'}
        </p>
        <Link to="/verify-certificate" className="btn-primary">
          {isEn ? 'Verify Another Code' : 'صفحة التحقق من الشهادات'}
        </Link>
      </section>
    );
  }

  const issueDate = new Date(certificate.issued_at || certificate.created_at || Date.now()).toLocaleDateString(
    isEn ? 'en-US' : 'ar-EG',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  return (
    <section className="section-container certificate-viewer-page">
      <div className="admin-toolbar no-print">
        <Link to="/student" className="btn-secondary">
          {isEn ? '← Back to Dashboard' : '← العودة للوحة المتعلم'}
        </Link>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to={`/verify-certificate?code=${encodeURIComponent(certificate.certificate_code)}`} className="btn-secondary">
            {isEn ? 'Public Verification Page' : 'رابط التحقق العام'}
          </Link>
          <button type="button" className="btn-primary" onClick={() => window.print()}>
            {isEn ? 'Download / Print PDF' : '⬇ تحميل / طباعة الشهادة (PDF)'}
          </button>
        </div>
      </div>

      <article className="official-certificate-sheet">
        <div className="official-certificate-inner">
          <div className="official-cert-badge">{siteName}</div>
          <h1 className="official-cert-title">
            {isEn ? 'Certificate of Completion' : 'شهادة إتمام دورة تدريبية'}
          </h1>
          <p className="official-cert-lead">
            {isEn ? 'This certifies that' : 'تشهد المنصة بأن المتدرّب / المتدرّبة'}
          </p>
          <h2 className="official-cert-student">{certificate.student_name}</h2>
          <p className="official-cert-lead">
            {isEn ? 'has successfully completed the course' : 'قد أتمّ بنجاح جميع متطلبات ودروس كورس'}
          </p>
          <h3 className="official-cert-course">{certificate.course_title}</h3>

          <div className="official-cert-meta">
            <div>
              <span>{isEn ? 'Issue Date' : 'تاريخ الإصدار'}</span>
              <strong>{issueDate}</strong>
            </div>
            <div>
              <span>{isEn ? 'Verification Code' : 'رمز التحقق الفريد'}</span>
              <strong dir="ltr">{certificate.certificate_code}</strong>
            </div>
            <div>
              <span>{isEn ? 'Status' : 'الحالة'}</span>
              <strong>{certificate.status === 'valid' ? (isEn ? 'Verified' : 'موثّقة وسارية') : certificate.status}</strong>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}