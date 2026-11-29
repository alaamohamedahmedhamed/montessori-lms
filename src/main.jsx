import { applyPlatformIdentityToDom, getPlatformIdentity } from './modules/lms/services/identitySyncService';
try { applyPlatformIdentityToDom(getPlatformIdentity()); } catch {}
import { initMobileCarouselArrows } from './utils/mobileCarouselArrows';
import { initAdminSmartTooltips } from './utils/adminSmartTooltips';
import { initAutoThemeAndLangWatcher } from './utils/themeAndLangSync';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

initAutoThemeAndLangWatcher();

initAdminSmartTooltips();

initMobileCarouselArrows();


if (typeof window !== 'undefined') {
  const SECTION_HASHES = new Set(['hero','courses','paths','learning-paths','why-us','instructors','certificates','articles','faq','newsletter']);
  const handleCleanSectionHash = () => {
    if (window.location.pathname !== '/') return;
    const h = window.location.hash.replace(/^#/, '');
    if (SECTION_HASHES.has(h)) {
      const targetId = h === 'learning-paths' ? 'paths' : h;
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', '/');
      }, 60);
    }
  };
  window.addEventListener('hashchange', handleCleanSectionHash);
  window.addEventListener('DOMContentLoaded', () => {
    handleCleanSectionHash();
    try {
      const st = sessionStorage.getItem('montessori_scroll_target');
      if (st && window.location.pathname === '/') {
        sessionStorage.removeItem('montessori_scroll_target');
        const targetId = st === 'learning-paths' ? 'paths' : st;
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 250);
      }
    } catch {}
  });
}
