export function initMobileCarouselArrows() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const SELECTORS = ['.courses-grid', '.articles-grid'];

  function attachControls() {
    if (window.innerWidth > 768) return;
    for (const sel of SELECTORS) {
      document.querySelectorAll(sel).forEach((grid) => {
        if (grid.dataset.mobileArrowsAttached === '1') return;
        if (grid.children.length < 2) return;
        grid.dataset.mobileArrowsAttached = '1';

        const bar = document.createElement('div');
        bar.className = 'mobile-carousel-arrows';

        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'mca-btn';
        prevBtn.setAttribute('aria-label', 'السابق');
        prevBtn.textContent = '→ السابق';

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'mca-btn';
        nextBtn.setAttribute('aria-label', 'التالي');
        nextBtn.textContent = 'التالي ←';

        const step = () => Math.max(260, Math.round(grid.clientWidth * 0.88));
        prevBtn.onclick = () => grid.scrollBy({ left: step(), behavior: 'smooth' });
        nextBtn.onclick = () => grid.scrollBy({ left: -step(), behavior: 'smooth' });

        bar.appendChild(prevBtn);
        bar.appendChild(nextBtn);
        grid.parentNode?.insertBefore(bar, grid.nextSibling);
      });
    }
  }

  attachControls();
  const obs = new MutationObserver(() => attachControls());
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', attachControls);
}
