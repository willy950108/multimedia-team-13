/* The chapter links work even without JavaScript. */
(() => {
  const menu = document.querySelector('.hub-menu');
  const progress = document.querySelector('.hub-progress');
  function updateProgress() {
    const range = document.documentElement.scrollHeight - innerHeight;
    const amount = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    progress.style.transform = 'scaleX(' + amount + ')';
  }
  addEventListener('scroll', updateProgress, { passive: true });
  addEventListener('resize', updateProgress);
  addEventListener('pageshow', updateProgress);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  const toc = document.querySelector('.hub-toc');
  if (toc) {
    const narrow = matchMedia('(max-width: 760px)');
    const head = toc.firstElementChild;
    const list = head.nextElementSibling;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'hub-toggle';
    toggle.textContent = 'On this page';
    list.id = 'hub-contents';
    toggle.setAttribute('aria-controls', list.id);
    head.after(toggle);
    function expand(expanded) {
      list.hidden = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
    }
    function adapt() {
      head.hidden = narrow.matches;
      toggle.hidden = !narrow.matches;
      expand(!narrow.matches);
    }
    toggle.addEventListener('click', () => expand(list.hidden));
    toc.addEventListener('click', event => {
      if (narrow.matches && event.target.closest('a')) expand(false);
    });
    narrow.addEventListener('change', adapt);
    adapt();
  }
  for (const hint of document.querySelectorAll('.hub-hint')) {
    const viewport = hint.nextElementSibling;
    const resize = () => { hint.hidden = viewport.scrollWidth <= viewport.clientWidth + 1; };
    resize();
    addEventListener('resize', resize);
  }
  updateProgress();
})();
