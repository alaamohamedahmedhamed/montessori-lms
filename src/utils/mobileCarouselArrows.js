export function initMobileCarouselArrows() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const RIGHT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
  const LEFT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';

  function placeArrows(grid, prevBtn, nextBtn, isPhoto) {
    const isArt = grid.classList.contains('grid-cards');
    const topPx = grid.offsetTop + (isArt ? 67 : (isPhoto ? 82 : Math.max(85, Math.round(grid.offsetHeight * 0.44))));
    prevBtn.style.top = topPx + 'px';
    nextBtn.style.top = topPx + 'px';
  }

  function attachSideArrows(grid, isPhoto) {
    if (!grid || grid.dataset.mmExact === '1' || grid.children.length < 2) return;
    grid.dataset.mmExact = '1';
    grid.classList.add('mm-carousel-track');
    const host = grid.parentElement;
    if (!host) return;
    host.classList.add('mm-edge-host');

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'mm-edge-arrow mm-right';
    prevBtn.setAttribute('aria-label', 'السابق');
    prevBtn.innerHTML = RIGHT_SVG;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'mm-edge-arrow mm-left';
    nextBtn.setAttribute('aria-label', 'التالي');
    nextBtn.innerHTML = LEFT_SVG;

    const step = () => Math.max(280, Math.round(grid.clientWidth));
    prevBtn.onclick = () => grid.scrollBy({ left: step(), behavior: 'smooth' });
    nextBtn.onclick = () => grid.scrollBy({ left: -step(), behavior: 'smooth' });

    host.insertBefore(prevBtn, grid);
    host.insertBefore(nextBtn, grid);
    requestAnimationFrame(() => placeArrows(grid, prevBtn, nextBtn, isPhoto));
    setTimeout(() => placeArrows(grid, prevBtn, nextBtn, isPhoto), 450);
  }

  function run() {
    if (window.innerWidth > 768) return;
    document.querySelectorAll('.courses-grid, .grid-cards').forEach((g) => attachSideArrows(g, true));
    document.querySelectorAll('.paths-grid-pro').forEach((g) => attachSideArrows(g, false));
  }

  run();
  const obs = new MutationObserver(() => run());
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', run);
}
