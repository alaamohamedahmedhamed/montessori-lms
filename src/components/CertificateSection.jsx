import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSiteSettings, getUiText } from '../siteConfig';

export default function CertificateSection({ siteSettings = {} }) {
  const [showHowTo, setShowHowTo] = useState(false);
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

  const badge =
    lang === 'en' ? txt.certBadge : liveSettings?.certificateBadge || txt.certBadge;
  const title =
    lang === 'en' ? txt.certTitle : liveSettings?.certificateTitle || txt.certTitle;
  const subtitle =
    lang === 'en' ? txt.certSubtitle : liveSettings?.certificateSubtitle || txt.certSubtitle;

  return (
    <section id="certificates" className="certificate-section section-panel">
      <div className="container certificate-grid">
        <div className="certificate-content">
          <span className="cert-pill">{badge}</span>
          <h2 className="cert-heading">{title}</h2>
          <p className="cert-desc">{subtitle}</p>

          <div className="cert-actions">
            <a href="/courses/montessori-basics-course" onClick={(e) => { e.preventDefault(); window.location.assign("/courses/montessori-basics-course"); }} className="btn btn-subscribe-glow">
              {txt.certCta}
            </a>
            <a href="/certificates/MONT-2026-1001" onClick={(e) => { e.preventDefault(); window.location.assign("/certificates/MONT-2026-1001"); }} className="btn btn-primary">
              {txt.certVerify}
            </a>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setShowHowTo((prev) => !prev)}
            >
              {txt.certHowTo}
            </button>
          </div>

          {showHowTo && (
            <div className="cert-howto-box">
              <ol>
                {txt.certHowToSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="cert-3d-stage">
          <div className="cert-3d-card">
            <div className="cert-card-top">
              <span className="cert-issuer">{txt.certIssuer}</span>
              <span className="cert-seal">{txt.certSeal}</span>
            </div>
            <div className="cert-card-body">
              <p className="cert-label">{txt.certLabel}</p>
              <h3 className="cert-recipient">{txt.certRecipient}</h3>
              <p className="cert-program">{txt.certProgram}</p>
            </div>
            <div className="cert-card-footer">
              <div>
                <small>{txt.certSupervisorLabel}</small>
                <strong>{lang === 'en' ? 'Ms. Enas El-Amin' : 'أ. إيناس الأمين'}</strong>
              </div>
              <div>
                <small>{txt.certCodeLabel}</small>
                <strong className="gold">MONT-2026-1001</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}