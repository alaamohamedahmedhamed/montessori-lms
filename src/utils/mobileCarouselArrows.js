export function initMobileCarouselArrows() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const SELECTORS = ['.courses-grid', '.grid-cards', '.paths-grid', '.learning-paths-grid', '[class*="paths-grid"]'];
  const RIGHT_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
  const LEFT_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';

  function attachControls() {
    if (window.innerWidth > 768) return;
    document.querySelectorAll('.mobile-carousel-arrows').forEach((oldBar) => {
      if (!oldBar.dataset.v3) oldBar.remove();
    });
    for (const sel of SELECTORS) {
      document.querySelectorAll(sel).forEach((grid) => {
        if (grid.dataset.mobileArrowsV3 === '1') return;
        if (grid.children.length < 2) return;
        grid.dataset.mobileArrowsV3 = '1';

        const bar = document.createElement('div');
        bar.className = 'mobile-carousel-arrows mca-top-3d';
        bar.dataset.v3 = '1';

        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'mca-3d-arrow';
        prevBtn.setAttribute('aria-label', 'السابق');
        prevBtn.innerHTML = RIGHT_SVG;

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'mca-3d-arrow';
        nextBtn.setAttribute('aria-label', 'التالي');
        nextBtn.innerHTML = LEFT_SVG;

        const step = () => Math.max(280, Math.round(grid.clientWidth * 0.96));
        prevBtn.onclick = () => grid.scrollBy({ left: step(), behavior: 'smooth' });
        nextBtn.onclick = () => grid.scrollBy({ left: -step(), behavior: 'smooth' });

        bar.appendChild(prevBtn);
        bar.appendChild(nextBtn);
        grid.parentNode?.insertBefore(bar, grid);
      });
    }
  }

  attachControls();
  const obs = new MutationObserver(() => attachControls());
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', attachControls);
}
