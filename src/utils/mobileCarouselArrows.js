export function initMobileCarouselArrows() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const IMAGE_CAROUSELS = ['.courses-grid', '.grid-cards'];
  const PATH_CAROUSELS = ['.paths-grid', '.learning-paths-grid', '[class*="paths-grid"]', '[class*="path-cards"]'];
  const RIGHT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
  const LEFT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';

  function positionArrows(grid, prevBtn, nextBtn, isPhotoCarousel) {
    const topPx = grid.offsetTop + (isPhotoCarousel ? 82 : Math.max(76, Math.round(grid.offsetHeight * 0.44)));
    prevBtn.style.top = topPx + 'px';
    nextBtn.style.top = topPx + 'px';
  }

  function attachEdgeArrows(grid, isPhotoCarousel) {
    if (grid.dataset.mobileEdgeV4 === '1') return;
    if (grid.children.length < 2) return;
    grid.dataset.mobileEdgeV4 = '1';

    const parent = grid.parentElement;
    if (!parent) return;
    parent.classList.add('mca-edge-host');

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'mca-edge-arrow mca-right';
    prevBtn.setAttribute('aria-label', 'السابق');
    prevBtn.innerHTML = RIGHT_SVG;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'mca-edge-arrow mca-left';
    nextBtn.setAttribute('aria-label', 'التالي');
    nextBtn.innerHTML = LEFT_SVG;

    const step = () => Math.max(280, Math.round(grid.clientWidth));
    prevBtn.onclick = () => grid.scrollBy({ left: step(), behavior: 'smooth' });
    nextBtn.onclick = () => grid.scrollBy({ left: -step(), behavior: 'smooth' });

    parent.insertBefore(prevBtn, grid);
    parent.insertBefore(nextBtn, grid);
    requestAnimationFrame(() => positionArrows(grid, prevBtn, nextBtn, isPhotoCarousel));
    setTimeout(() => positionArrows(grid, prevBtn, nextBtn, isPhotoCarousel), 350);
  }

  function collapsePathCards(grid) {
    Array.from(grid.children).forEach((card) => {
      if (card.dataset.pathCollapsible === '1') return;
      const details = card.querySelector('ul, ol, [class*="steps"], [class*="stages"], [class*="modules"], [class*="courses-list"]');
      if (!details) return;
      card.dataset.pathCollapsible = '1';
      details.classList.add('mobile-path-details-collapsed');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mobile-path-toggle-btn';
      btn.textContent = 'عرض تفاصيل المسار ▾';
      btn.onclick = () => {
        const isOpen = details.classList.toggle('is-open');
        btn.textContent = isOpen ? 'إخفاء تفاصيل المسار ▴' : 'عرض تفاصيل المسار ▾';
      };
      details.parentNode?.insertBefore(btn, details);
    });
  }

  function run() {
    if (window.innerWidth > 768) return;
    document.querySelectorAll('.mobile-carousel-arrows').forEach((el) => el.remove());
    IMAGE_CAROUSELS.forEach((sel) => document.querySelectorAll(sel).forEach((g) => attachEdgeArrows(g, true)));
    PATH_CAROUSELS.forEach((sel) => document.querySelectorAll(sel).forEach((g) => {
      attachEdgeArrows(g, false);
      collapsePathCards(g);
    }));
  }

  run();
  const obs = new MutationObserver(() => run());
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', run);
}
