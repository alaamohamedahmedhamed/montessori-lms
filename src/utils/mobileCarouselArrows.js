export function initMobileCarouselArrows() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const RIGHT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
  const LEFT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';

  function placeArrows(grid, prevBtn, nextBtn, isPhoto) {
    const topPx = grid.offsetTop + (isPhoto ? 76 : Math.max(70, Math.round(grid.offsetHeight * 0.46)));
    prevBtn.style.top = topPx + 'px';
    nextBtn.style.top = topPx + 'px';
  }

  function attachSideArrows(grid, isPhoto) {
    if (!grid || grid.dataset.mMasterV5 === '1' || grid.children.length < 2) return;
    grid.dataset.mMasterV5 = '1';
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

  function enhanceSections() {
    if (window.innerWidth > 768) return;
    document.querySelectorAll('.mobile-carousel-arrows, .mca-edge-arrow').forEach((el) => el.remove());

    // 1. Courses & Articles photo carousels (exact edge arrows on photo center)
    document.querySelectorAll('.courses-grid, .grid-cards').forEach((g) => attachSideArrows(g, true));

    // 2. Auto-detect Learning Paths, Instructors, Certificates sections by their real headings
    document.querySelectorAll('section, .section-panel').forEach((sec) => {
      const txt = sec.textContent || '';
      if (txt.includes('المسارات التعليمية')) {
        sec.classList.add('mm-paths-sec');
        const grid = sec.querySelector('[class*="grid"], [class*="cards"], [class*="list"]');
        if (grid && grid.children.length >= 2) {
          attachSideArrows(grid, false);
          Array.from(grid.children).forEach((card) => {
            if (card.dataset.mmCollapsed === '1') return;
            const list = card.querySelector('ul, ol, [class*="steps"], [class*="stages"], [class*="modules"], [class*="items"]');
            if (!list) return;
            card.dataset.mmCollapsed = '1';
            list.classList.add('mm-path-hidden');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mm-path-toggle';
            btn.textContent = 'عرض تفاصيل المسار ▾';
            btn.onclick = () => {
              const open = list.classList.toggle('is-open');
              btn.textContent = open ? 'إخفاء تفاصيل المسار ▴' : 'عرض تفاصيل المسار ▾';
            };
            list.parentNode?.insertBefore(btn, list);
          });
        }
      }
      if (txt.includes('فريق المدربين')) {
        sec.classList.add('mm-inst-sec');
      }
      if (txt.includes('شهادة إتمام') || txt.includes('تحقق من صحة الشهادة')) {
        sec.classList.add('mm-cert-sec');
        sec.querySelectorAll('div').forEach((d) => {
          const btns = d.querySelectorAll(':scope > a, :scope > button');
          if (btns.length >= 2 && btns.length <= 3) d.classList.add('mm-cert-btns');
        });
      }
    });
  }

  enhanceSections();
  const obs = new MutationObserver(() => enhanceSections());
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', enhanceSections);
}
