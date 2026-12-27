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

(function () {
  /* ---- Which site and which page first brought this visitor ----
   * A small note in the visitor's own browser for 30 days, "google~/guides/hr-questions~2026-12-27". It is sent only
   * when they buy, and saved once with that order (privacy page, "What this website collects"). The licence
   * server checks it again (camefrom.js). Browsers set to a European time zone keep nothing. */
  var NOTE_KEY = "came_from", noteInTab = "";
  var home = location.hostname.replace(/^www\./, "");
  function readNote(text) {
    var m = /^([a-z0-9][a-z0-9._-]{0,59})~(\/[A-Za-z0-9\/_.-]{0,119})~(\d{4}-\d{2}-\d{2})$/.exec(text || "");
    var age = m ? (Date.now() - Date.parse(m[3])) / 86400000 : -1;
    return m && age > -1 && age < 31 ? { source: m[1], text: m[0] } : null;
  }
  function visitSource() {
    var host = "", label = String(new URLSearchParams(location.search).get("utm_source") || new URLSearchParams(location.search).get("from") || "").trim().toLowerCase().replace(/^www\./, "");
    try { host = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, ""); } catch (e) { /* no referrer */ }
    // Our own pages, the sign-in page and the payment pages send people back. They did not bring them.
    if (host === home || host === "license." + home ||
        /(^|\.)(accounts\.google\.[a-z.]+|cashfree\.com|razorpay\.com|dodopayments\.com)$/.test(host)) return "";
    var name = /^[a-z0-9][a-z0-9._-]{0,39}$/.test(label) ? label : host;
    if (!name) return "direct";
    var known = [[/^(mail\.google\.com|com\.google\.android\.gm)$/, "gmail"], [/^gemini\.google\.com$/, "gemini"],
      [/^com\.google\.android\.googlequicksearchbox$|(^|\.)google\.[a-z.]+$/, "google"], [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"],
      [/(^|\.)claude\.ai$/, "claude"], [/(^|\.)perplexity\.ai$/, "perplexity"], [/^copilot\.microsoft\.com$/, "copilot"], [/(^|\.)bing\.com$/, "bing"],
      [/^ig(_.*)?$|(^|\.)instagram\.com$/, "instagram"], [/^fb(_.*)?$|(^|\.)facebook\.com$/, "facebook"], [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
      [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"], [/(^|\.)duckduckgo\.com$/, "duckduckgo"]];
    for (var i = 0; i < known.length; i++) if (known[i][0].test(name)) return known[i][1];
    return name.slice(0, 60);
  }
  /* The first visit stays; only "direct" (we do not know) gives way to a later visit with a known source. */
  function firstVisitNote() {
    try {
      var zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      var keep = !/^(Europe\/|Arctic\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)|Asia\/(Nicosia|Famagusta)|(GB|Eire|Portugal|Iceland|Poland|WET|CET|MET|EET)$)/.test(zone);
      var saved = readNote(noteInTab || (keep && localStorage.getItem(NOTE_KEY)));
      var source = visitSource();
      if (source && (!saved || (saved.source === "direct" && source !== "direct"))) {
        saved = readNote(source + "~" + location.pathname.replace(/\/index\.html$/, "/") + "~" + new Date().toISOString().slice(0, 10)) || saved;
      }
      noteInTab = saved ? saved.text : "";
      if (keep && noteInTab) localStorage.setItem(NOTE_KEY, noteInTab);
    } catch (e) { /* a blocked store never stops the page */ }
    return noteInTab;
  }
  firstVisitNote();
  /* The payment page lives on its own address, so the note goes along in the link, at the click. */
  function carryNote(ev) {
    try {
      var a = ev.target.closest && ev.target.closest("a[href]");
      var to = a && new URL(a.href);
      if (!to || !(to.hostname === "license." + home && to.pathname === "/buy")) return;
      var note = firstVisitNote();
      if (note && !to.searchParams.has("came")) { to.searchParams.set("came", note); a.href = to.href; }
    } catch (e) { /* the link still works without it */ }
  }
  document.addEventListener("click", carryNote, true);
  document.addEventListener("auxclick", carryNote, true);
})();
