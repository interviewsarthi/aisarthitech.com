'use strict';

const menu = document.querySelector('.mobile');
if (menu) {
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
}

// Keep the 45-minute example in HTML for readers without scripting.
const slider = document.getElementById('minutes');
if (slider) {
  const packs = document.querySelectorAll('[data-hours]');
  const duration = document.querySelector('output[for="minutes"]');
  const totals = document.getElementById('totals');
  const calculate = () => {
    const minutes = slider.valueAsNumber;
    duration.value = minutes + ' min';
    slider.setAttribute('aria-valuetext', minutes + ' minutes');
    const summary = [];
    packs.forEach(pack => {
      const available = Number(pack.dataset.hours) * 60;
      const count = Math.floor(available / minutes);
      const left = available % minutes;
      const cost = Math.round(Number(pack.dataset.price) * minutes / available);
      const [rounds, balance, estimate] = pack.querySelector('.estimate').children;
      rounds.textContent = count + ' × ' + minutes + ' min ' + (count === 1 ? 'interview' : 'interviews');
      balance.textContent = left + ' min left over';
      estimate.textContent = 'About ₹' + cost.toLocaleString('en-IN') + ' per interview';
      summary.push(pack.dataset.hours + ' hours cover ' + rounds.textContent + ', ' + balance.textContent + '.');
    });
    totals.textContent = summary.join(' ');
  };
  slider.addEventListener('input', calculate);
  window.addEventListener('pageshow', calculate);
  calculate();
  slider.closest('.slider').hidden = false;
}

// Only the public pages marked for decoration load the extra artwork.
if (document.currentScript.hasAttribute('data-festive') && !/^\/(live|prep)\/app(\/|$)/.test(location.pathname)) {
  window.addEventListener('load', () => {
    const script = document.createElement('script');
    script.async = true;
    script.fetchPriority = 'low';
    script.src = '/assets/festive.js?v=20261213';
    document.head.append(script);
  }, { once: true });
}
