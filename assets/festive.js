// A strip of folded paper and small ink drawings, all still, including on reduced motion.
(async () => {
  'use strict';
  const banner = document.querySelector('main > .hero, main > .banner');
  if (!banner || !Element.prototype.attachShadow) return;
  const home = banner.classList.contains('hero');
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const preview = local && new URLSearchParams(location.search).get('festive');
  const choices = ['christmas', 'newyear', 'off'];
  let setting;
  try {
    const response = await fetch('/version.json', { mode: 'same-origin', priority: 'low' });
    if (response.ok) setting = (await response.json()).season;
  } catch { /* The local calendar also works offline. */ }
  const override = choices.includes(preview) ? preview : setting;
  const dates = [
    Date.parse('2026-12-13T00:00:00+05:30'),
    Date.parse('2026-12-27T00:00:00+05:30'),
    Date.parse('2027-01-04T00:00:00+05:30')
  ];
  let active = 'off', timer, observer;
  const layers = [];

  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    const next = dates.findIndex(date => date > now);
    const forced = choices.includes(override);
    const season = forced ? override : (['off', 'christmas', 'newyear'][next] || 'off');
    if (!forced && next >= 0) {
      timer = setTimeout(refresh, Math.min(dates[next] - now, 2147483647));
    }
    if (season === active) return;
    active = season;
    observer?.disconnect();
    for (const layer of layers.splice(0)) {
      layer.parentElement.style.removeProperty('position');
      layer.parentElement.style.removeProperty('isolation');
      layer.remove();
    }
    if (season === 'off') return;

    const christmas = season === 'christmas';
    const root = mount(banner);
    const draw = () => {
      root.innerHTML = strip(banner.clientWidth, christmas);
    };
    observer = new ResizeObserver(draw);
    observer.observe(banner);
    document.querySelectorAll('.packs article, .twins > div').forEach((card, i) => {
      mount(card).innerHTML = topper(christmas, i);
    });
  }

  // Each drawing sits between the paper and the content. Removing the host
  // also releases its parent's positioning and stacking context.
  function mount(parent) {
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;z-index:-1;pointer-events:none;user-select:none';
    const shadow = layer.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = ':host{display:block} @media print,(forced-colors:active){:host{display:none}}';
    shadow.append(style);
    const art = document.createElement('div');
    shadow.append(art);
    parent.style.position = 'relative';
    parent.style.isolation = 'isolate';
    parent.append(layer);
    layers.push(layer);
    return art;
  }

  const ink = '#221e40', violet = '#5236cb', lilac = '#b7a7ff', saffron = '#ffbd47';
  const star = (x, y, size, fill) =>
    `<path transform="translate(${x} ${y}) scale(${size / 20})" fill="${fill}"
       d="M0-11Q1-1 10 0Q1 1 0 11Q-1 1-10 0Q-1-1 0-11"/>`;
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

  function bauble(x, y, size, fill) {
    return `<g transform="translate(${x} ${y}) scale(${size / 20})" stroke="${ink}" stroke-width="1.5">
      <rect x="-3" y="-12" width="6" height="5" rx="1" fill="${saffron}"/>
      ${dot(0, 0, 10, fill)}
      ${size > 20 ? `<path d="M0-7V7M-6-3.5l12 7M-6 3.5l12-7M-2-5l2 2 2-2M-2 5l2-2 2 2"
        fill="none" stroke="white" stroke-width="1.35" stroke-linecap="round"/>` :
        '<path d="M-9-3Q0 3 9-3M-9 1Q0 7 9 1" fill="none" stroke="#fffcf6" stroke-width="2"/>'}
    </g>`;
  }

  function burst(x, y, size) {
    return `<g transform="translate(${x} ${y}) scale(${size / 26})" fill="none"
      stroke-width="2.5" stroke-linecap="round">
      <path stroke="${violet}" d="M-3-6q-1-6-6-7M5-4q3-5 9-4M6 3q6 0 7 5M-5 4q-6 2-6 6"/>
      <path stroke="${saffron}" d="M1-8l1-5M9-1l5-1M3 7l2 5M-7-2l-6-3"/>
      ${star(0, 0, 10, saffron)}${dot(-15, 1, 1.6, lilac)}${dot(-2, 11, 1.6, ink)}
      ${dot(8, -13, 1.4, ink)}${star(10, 14, 6, lilac)}
    </g>`;
  }

  function strip(width, christmas) {
    const phone = width <= 540;
    const scale = phone ? .81 : home && width > 960 ? 1.15 : 1;
    const compact = !home && width < 420;
    const half = (christmas ? 92 : 112) - (compact ? 16 : 0);
    const top = phone ? 0 : home && width > 960 ? 7 : 2;
    const middle = width / 2;
    const side = middle - half * scale;
    const title = christmas ? 'Merry Christmas' : 'Happy New Year 2027';
    const face = christmas ? violet : saffron;
    const accent = christmas ? saffron : violet;
    const text = christmas ? '#fffcf6' : ink;
    const tails = `<path fill="${accent}" d="M0 6h-${compact ? 13 : 23}l6 10-6 10H10V6Z"/>
      <path fill="${ink}" d="M0 23l10 3v-6Z"/>`;
    const ribbon = `<g transform="translate(${middle} ${top}) scale(${scale})">
      <g transform="translate(${-half} 0)">${tails}</g>
      <g transform="translate(${half} 0) scale(-1 1)">${tails}</g>
      <rect x="${-half}" width="${2*half}" height="23" rx="3" fill="${face}"/>
      <text y="17" fill="${text}" text-anchor="middle" font-size="16" font-weight="700">${title}</text>
      ${compact ? '' : star(13-half, 11.5, 12, accent) + star(half-13, 11.5, 12, accent)}
    </g>`;

    // Stop each string inside the ribbon. Keep the outer tips short where
    // the small illustration sits above the breadcrumb on narrow screens.
    const count = Math.max(1, Math.round(side / (home ? 180 : 240)));
    const span = (side + 3) / count;
    const dip = width <= 720 ? 5 : home ? 13 : 10;
    const size = width <= 720 ? (home ? 12 : 8) : home ? 16 : 12;
    let cord = '';
    for (let i = 0; i < count; i++) {
      const end = i === count - 1 ? top + 4 : 0;
      cord += `<path d="M${i*span} 0q${span/2} ${dip*2 - end/2} ${span} ${end}" fill="none"
        stroke="${home ? ink : '#9388ba'}" stroke-width="1.3"/>`;
      for (const t of [0.2, 0.5, 0.8]) {
        const x = span * (i + t), y = 4 * dip * t * (1-t) + end * t * (2*t-1);
        if (side - x < (compact ? 18 : 29) * scale) continue;
        if (t === 0.5) {
          cord += christmas ? bauble(x, y + size * .57, size, i % 2 ? saffron : violet)
            : star(x, y + size * .57, size * 1.2, i % 2 ? saffron : violet);
        } else {
          cord += dot(x, y + 2, size * .24, t === 0.2 ? saffron : lilac);
        }
      }
    }
    const edge = home ? margins(width, christmas) : '';
    return `<svg width="100%" height="100%" style="position:absolute;inset:0;overflow:hidden">
      ${cord}<g transform="translate(${width} 0) scale(-1 1)">${cord}</g>
      ${ribbon}${edge}
    </svg>`;
  }

  function margins(width, christmas) {
    const gutter = Math.max((width - 1180) / 2, width * .04);
    const x = Math.min(gutter / 2, 55), size = Math.max(12, Math.min(38, gutter * .56));
    const ornament = (cx, cy, color) => christmas
      ? `<path d="M${cx} 0V${cy}" stroke="${ink}" stroke-width="1.3"/>
         ${dot(cx, cy * .5, 3, lilac)}${bauble(cx, cy, size, color)}`
      : burst(cx, cy, size);
    return `<g>
      ${gutter > 40 ? ornament(x, 66, saffron) + ornament(width-x, 89, violet) : ''}
      ${star(x, banner.clientHeight * .33, size*.64, lilac)}${dot(x*.7, '36%', 2, saffron)}
      ${star(width-x, banner.clientHeight * .58, size*.78, saffron)}${dot(width-x*.7, '55%', 2, lilac)}
      ${star(x, banner.clientHeight * .83, size*.7, saffron)}${star(width-x, banner.clientHeight * .20, size*.64, lilac)}
    </g>`;
  }

  function topper(christmas, i) {
    const fill = i % 2 ? violet : saffron;
    const bow = `<g stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" fill="${fill}">
      <path d="M30 12l-10 10 6-1 2 3 4-10 5 10 1-4 6 2-10-11Z"/>
      <path d="M32 12C25-1 14-1 17 9Q18 16 32 12C42 16 50 13 47 5Q44-3 32 12Z"/>
      <rect x="29" y="9" width="6" height="6" rx="2"/>
    </g>`;
    const spark = `<path fill="${fill}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"
      d="M32 1l3.6 7.7 8.4 1.2-6 6 1.4 8.2-7.4-4-7.4 4 1.4-8.2-6-6 8.4-1.2Z"/>
      <path d="M29 12l2-.4 1-2" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round"/>`;
    return `<svg width="64" height="26" style="position:absolute;top:-13px;left:calc(50% - 32px)">
      ${star(7, 9, 10, violet)}${christmas ? bow : spark}${star(57, 17, 12, saffron)}
    </svg>`;
  }

  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
