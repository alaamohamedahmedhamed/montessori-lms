import { getPlatformIdentity } from '../modules/lms/services/identitySyncService';
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  NAV_CATEGORIES,
  getSiteSettings,
  getUiText,
  jumpToSectionWith3D,
} from '../siteConfig';

export default function Footer({ siteSettings = {} }) {
  const [lang, setLang] = useState(
    () => siteSettings?.language || getSiteSettings().language || 'ar'
  );
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (siteSettings?.language) setLang(siteSettings.language);
  }, [siteSettings?.language]);

  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.language) setLang(e.detail.language);
    };
    window.addEventListener('montessori-settings-updated', handler);
    return () => window.removeEventListener('montessori-settings-updated', handler);
  }, []);

  const handleFooterJump = (e, href) => {
    e.preventDefault();
    const hashId = href.split('#')[1];
    if (!hashId) {
      navigate(href);
      return;
    }
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => jumpToSectionWith3D(hashId), 200);
    } else {
      jumpToSectionWith3D(hashId);
    }
  };

  const txt = getUiText(lang);
  const brandName =
    lang === 'en' ? txt.brandName : siteSettings?.brandName || txt.brandName;
  const [identityTick, setIdentityTick] = useState(0);
  useEffect(() => {
    const onIdChange = () => setIdentityTick((t) => t + 1);
    window.addEventListener('montessori:identity-updated', onIdChange);
    window.addEventListener('montessori-settings-updated', onIdChange);
    window.addEventListener('storage', onIdChange);
    return () => {
      window.removeEventListener('montessori:identity-updated', onIdChange);
      window.removeEventListener('montessori-settings-updated', onIdChange);
      window.removeEventListener('storage', onIdChange);
    };
  }, []);
  const platformIdentity = getPlatformIdentity(typeof siteSettings !== 'undefined' ? siteSettings : {}) || {};
  const showBrandLogo = platformIdentity.displayMode !== 'name_only' && platformIdentity.displayMode !== 'none';
  const showBrandName = platformIdentity.displayMode !== 'logo_only' && platformIdentity.displayMode !== 'none';
  const liveSiteBrand = (typeof getSiteSettings === 'function' ? getSiteSettings()?.brandName : '') || '';
  const effectiveBrandName = ((typeof document !== 'undefined' ? document.documentElement.lang : 'ar') !== 'en') ? (platformIdentity?.name || liveSiteBrand || brandName) : (brandName || platformIdentity?.name);
  const about =
    lang === 'en' ? txt.footerAbout : siteSettings?.footerAbout || txt.footerAbout;
  const liveWa = getSiteSettings();
  const whatsappNumber = liveWa?.whatsappNumber || siteSettings?.whatsappNumber || '201027327095';
  const whatsappDisplay = liveWa?.whatsappDisplay || siteSettings?.whatsappDisplay || '01027327095';
  const email = platformIdentity?.email || platformIdentity?.officialEmail || getSiteSettings()?.supportEmail || siteSettings?.supportEmail || siteSettings?.email || 'info@montessori.com';

  return (
    <footer id="footer-contact" className="site-footer edraak-footer">
      <div className="container footer-inner-grid">
        <div className="footer-col-brand">
          <div className="footer-brand">
            {showBrandLogo && (platformIdentity.logoUrl ? (
                <span className="brand-logo-wrap"><img src={platformIdentity.logoUrl} alt={effectiveBrandName} className="brand-logo-img" /></span>
              ) : (
                <span className="brand-mark">م</span>
              ))}
              {showBrandName && <span>{effectiveBrandName}</span>}
          </div>
          <p className="footer-about">{about}</p>
        </div>

        <div className="footer-col-links">
          <h4>{lang === 'en' ? 'Browse' : 'تصفّح'}</h4>
          <ul className="footer-links">
            {NAV_CATEGORIES.slice(0, 4).map((c) => (
              <li key={c.id}>
                <a href={c.href} onClick={(e) => handleFooterJump(e, c.href)}>
                  {lang === 'en' ? c.labelEn : c.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col-links">
          <h4>{lang === 'en' ? 'More' : 'المزيد'}</h4>
          <ul className="footer-links">
            {NAV_CATEGORIES.slice(4, 7).map((c) => (
              <li key={c.id}>
                <a href={c.href} onClick={(e) => handleFooterJump(e, c.href)}>
                  {lang === 'en' ? c.labelEn : c.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/support">{txt.openTicket}</Link>
            </li>
          </ul>
        </div>

        <div className="f-framed-card">
          <h4>{lang === 'en' ? 'Direct Support & Contact' : 'الدعم والتواصل المباشر'}</h4>
          <p>
            {lang === 'en'
              ? 'Reach out anytime for track guidance or certificate verification.'
              : 'تواصل معنا في أي وقت للاستفسار عن المسارات أو التحقق من الشهادات.'}
          </p>

          <div className="f-contact-pills">
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="f-contact-pill f-pill-wa"
            >
              <span className="f-icon-badge f-icon-wa" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.94.55 3.75 1.51 5.29L2.4 21.6l4.43-1.15A9.97 9.97 0 0 0 12.03 22C17.56 22 22 17.52 22 12S17.56 2 12.03 2zm5.82 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.31-5.07-4.51-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.02 2.1 1.34 2.4 1.49.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.34.07.12.07.7-.17 1.38z" />
                </svg>
              </span>
              <span dir="ltr">{whatsappDisplay}</span>
            </a>

            <a href={`mailto:${email}`} className="f-contact-pill f-pill-mail">
              <span className="f-icon-badge f-icon-mail" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="3" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </span>
              <span dir="ltr">{email}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-bar">
          <span>
            © {new Date().getFullYear()} {effectiveBrandName} — {txt.rights}
          </span>
          <span>
            {lang === 'en'
              ? 'Specialized Educational & Training Platform'
              : 'منصة تعليمية وتدريبية متخصصة'}
          </span>
        </div>
      </div>
    </footer>
  );
}