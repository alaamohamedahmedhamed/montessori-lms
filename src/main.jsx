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
