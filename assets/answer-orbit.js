(() => {
  const button = document.querySelector('.motion-switch');
  const hero = button.closest('.hero');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !reduced.matches;
  let visible = true;

  function update() {
    button.hidden = reduced.matches;
    hero.classList.toggle('playing', enabled && visible);
    button.setAttribute('aria-pressed', String(enabled));
    button.firstElementChild.textContent = enabled ? 'Ⅱ' : '▶';
    button.lastElementChild.textContent = enabled ? 'Pause motion' : 'Play motion';
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    update();
  });
  reduced.addEventListener('change', () => {
    enabled = !reduced.matches;
    update();
  });
  update();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(hero);
  }
})();
