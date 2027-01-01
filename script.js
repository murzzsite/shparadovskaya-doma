const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/J3XD67WMRH';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Выходные в Подмосковье · Куда съездить"],
    ["max_2/channel", "MAX · Дача в Подмосковье"],
    ["max_3/channel", "MAX · Красивая дача"],
    ["max_4/channel", "MAX · Идеи Вашего Дома"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* ---------- шапка и меню ---------- */
  const bar = $('#bar');
  const onScroll = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = $('#burger'), nav = $('#nav');
  const closeNav = () => { burger.classList.remove('is-open'); nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const on = burger.classList.toggle('is-open');
    nav.classList.toggle('is-open', on);
    burger.setAttribute('aria-expanded', String(on));
    burger.setAttribute('aria-label', on ? 'Закрыть меню' : 'Открыть меню');
  });
  $$('a', nav).forEach(a => a.addEventListener('click', closeNav));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  /* ---------- заголовки: длинное слово не переносится по буквам ---------- */
  const heads = $$('h1, h2, h3, .panel__big');
  const fitHeads = () => heads.forEach(h => {
    h.style.fontSize = '';
    h.style.overflowWrap = 'normal';
    let size = parseFloat(getComputedStyle(h).fontSize);
    while (h.clientWidth && h.scrollWidth > h.clientWidth && size > 18) h.style.fontSize = --size + 'px';
    h.style.overflowWrap = '';
  });
  fitHeads();
  if (document.fonts) document.fonts.ready.then(fitHeads);
  addEventListener('resize', fitHeads);
  $$('.forwho__tabs [role=tab]').forEach(t => t.addEventListener('click', () => requestAnimationFrame(fitHeads)));



  if (!$('#plan') || !$('#planSvg')) return;

  /* ---------- сцена: генплан двух посёлков ---------- */
  const plan = $('#plan');
  const svg = $('#planSvg');
  const gT = $('#plotsT'), gB = $('#plotsB'), gP = $('#zonePlans');
  const road = $('#road'), roadDash = $('#roadDash');
  const steps = $$('#planSteps li');
  const pctEl = $('#planPct');
  const roadLen = road.getTotalLength();
  road.style.strokeDasharray = roadLen;

  // Телятьево: 5 x 4 участков. Заселено 16 из 20 = 80%.
  const rowsT = [314, 366, 440, 492];
  const plotsT = [];
  rowsT.forEach(y => { for (let c = 0; c < 5; c++) plotsT.push({ x: 56 + c * 76, y, w: 56, h: 48 }); });
  plotsT.forEach(p => { p.d = Math.hypot(p.x + p.w / 2 - 40, p.y + p.h / 2 - 600); });
  const order = [...plotsT].sort((a, b) => a.d - b.d);
  const houses = [];
  order.forEach((p, i) => {
    el('rect', { class: 'plot', x: p.x, y: p.y, width: p.w, height: p.h, rx: 2 }, gT);
    if (i < 16) {
      const g = el('g', { class: 'house' }, gT);
      el('rect', { x: p.x + 10, y: p.y + 24, width: 36, height: 20 }, g);
      el('path', { d: `M${p.x + 5} ${p.y + 26} L${p.x + 28} ${p.y + 6} L${p.x + 51} ${p.y + 26} Z` }, g);
      houses.push({ g, t0: 0.05 + i * 0.0135 });
    }
  });

  // Бараново: 4 x 3 участка, стройка началась на трёх ближайших.
  const rowsB = [60, 114, 196];
  const plotsB = [];
  rowsB.forEach(y => { for (let c = 0; c < 4; c++) plotsB.push({ x: 556 + c * 60, y, w: 44, h: 44 }); });
  const builds = [];
  plotsB.forEach((p, i) => {
    const r = el('rect', { class: 'plotB', x: p.x, y: p.y, width: p.w, height: p.h, rx: 2 }, gB);
    r.dataset.k = 'b';
    if (i % 4 === 0) {
      const g = el('g', { class: 'build' }, gB);
      el('rect', { x: p.x + 4, y: p.y + 18, width: p.w - 8, height: 22 }, g);
      el('path', { d: `M${p.x + 6} ${p.y + 18} V${p.y + 4} M${p.x + p.w - 6} ${p.y + 18} V${p.y + 4} M${p.x + 6} ${p.y + 8} H${p.x + p.w - 6}` }, g);
      builds.push({ g, t0: 0.4 + builds.length * 0.045 });
    }
  });
  const outlinesB = $$('.plotB', gB);

  // Только в планах: два контура, без названий.
  const planned = [
    el('rect', { class: 'planned', x: 70, y: 90, width: 160, height: 96, rx: 10 }, gP),
    el('rect', { class: 'planned', x: 260, y: 70, width: 170, height: 150, rx: 10 }, gP)
  ];
  const pLabel = el('text', { class: 'planned-label', x: 80, y: 214 }, gP);
  pLabel.textContent = 'только в планах, в расчёт не берём';

  const legend = $('#legend');
  const zoneB = $('.zone-label--b');
  let activeStep = -1;
  const roadFrac = p => p < 0.34 ? 0.52 * clamp(p / 0.26) : 0.52 + 0.48 * clamp((p - 0.34) / 0.2);

  function draw(p) {
    road.style.strokeDashoffset = roadLen * (1 - roadFrac(p));
    roadDash.style.opacity = p > 0.02 ? 0.5 : 0;
    houses.forEach(h => h.g.style.setProperty('--k', clamp((p - h.t0) / 0.05)));
    outlinesB.forEach(o => o.style.setProperty('--k', clamp((p - 0.36) / 0.08)));
    builds.forEach(b => b.g.style.setProperty('--k', clamp((p - b.t0) / 0.06)));
    const kp = clamp((p - 0.68) / 0.12);
    planned.forEach(n => n.style.setProperty('--k', kp));
    pLabel.style.setProperty('--k', kp);
    zoneB.style.opacity = p > 0.34 ? 1 : 0;
    legend.style.opacity = p > 0.64 || reduce ? 1 : 0;
    pctEl.textContent = Math.round(80 * clamp((p - 0.05) / 0.24));
    $('.plan__stick').style.setProperty('--prog', p.toFixed(3));
    const s = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    if (s !== activeStep) {
      activeStep = s;
      steps.forEach((li, i) => li.classList.toggle('is-on', i === s));
    }
  }
  let ticking = false;
  const planProgress = () => {
    const total = plan.offsetHeight - innerHeight;
    const p = clamp(-plan.getBoundingClientRect().top / Math.max(1, total));
    draw(p);
  };
  if (reduce) {
    draw(1);
    steps.forEach(li => li.classList.add('is-on'));
  } else {
    draw(0);
    planProgress();
    addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(() => { planProgress(); ticking = false; }); }
    }, { passive: true });
    addEventListener('resize', planProgress);
  }

  /* ---------- вкладки «для кого» ---------- */
  const tabs = $$('.forwho__tabs [role=tab]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      const panel = document.getElementById(x.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-on', on);
    });
  }));

  /* ---------- линия пути ---------- */
  const route = $('#route');
  const routeTick = () => {
    const r = route.getBoundingClientRect();
    route.style.setProperty('--rp', reduce ? 1 : clamp((innerHeight * 0.8 - r.top) / Math.max(200, r.height + 80)).toFixed(3));
  };
  routeTick();
  addEventListener('scroll', routeTick, { passive: true });
  addEventListener('resize', routeTick);

  /* ---------- чек-лист ---------- */
  const boxes = $$('#checklist input');
  const ring = $('#ringFg'), num = $('#ringNum'), res = $('#checkResult');
  const msg = n => {
    if (n === 0) return 'Пока ни одного пункта.';
    if (n < 4) return 'Хорошее начало. Остальное спросите на показе.';
    if (n < 7) return 'Почти готово. То, что осталось, стоит уточнить до брони.';
    return 'Вы готовы к показу. Можно записаться и проверить всё на месте.';
  };
  const upd = () => {
    const n = boxes.filter(b => b.checked).length;
    ring.style.strokeDashoffset = 327 * (1 - n / 7);
    num.textContent = n;
    res.textContent = msg(n);
  };
  boxes.forEach(b => b.addEventListener('change', upd));
  upd();

  /* ---------- телефон ---------- */
  // Preserve the full value during typing and paste. Format a complete local number on blur.
  function leadPhoneValue(raw) {
    const s = String(raw || '').trim();
    if (!/^\+?[\d\s().–—-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    if (s.startsWith('+')) {
      if (digits.startsWith('7')) return digits.length === 11 ? s : '';
      return /^[1-9]\d{7,14}$/.test(digits) ? s : '';
    }
    if (/^[78]\d{10}$/.test(digits)) return '+7' + digits.slice(1);
    if (/^[349]\d{9}$/.test(digits)) return '+7' + digits;
    return '';
  }
  function finishLeadPhone(field) {
    const phone = leadPhoneValue(field.value);
    if (!phone) return;
    if (!phone.startsWith('+7')) return;
    const d = phone.replace(/\D/g, '');
    field.value = '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
  }
  document.querySelectorAll('#leadForm input[name="phone"]').forEach(field => {
    field.addEventListener('blur', () => finishLeadPhone(field));
  });

  /* ---------- форма -> Worker -> Telegram ---------- */
  const form = $('#leadForm'), status = $('#formStatus');
  const say = (t, cls) => { status.textContent = t; status.className = 'form__status ' + (cls || ''); };
  let sendingLead = false;
  async function submitLead(options) {
    const request = new AbortController();
    const deadline = setTimeout(() => request.abort(), 15000);
    sendingLead = true;
    try {
      const response = await fetch(LEAD_ENDPOINT, { ...options, signal: request.signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } finally {
      clearTimeout(deadline);
      sendingLead = false;
    }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const phoneInput = e.currentTarget.elements.namedItem('phone');
    const dial = leadPhoneValue(phoneInput.value);
    if (dial && !phoneInput.value.trim().startsWith('+')) phoneInput.value = dial;
    if (sendingLead) return;
    const fd = new FormData(form);
    const payload = {};
    fd.forEach((v, k) => { payload[k] = String(v).trim(); });
    if (payload._gotcha) return;
    $$('.field', form).forEach(f => f.classList.remove('err'));
    if (!payload.name) { form.name.parentElement.classList.add('err'); form.name.focus(); return say('Напишите, как к вам обращаться.', 'bad'); }
    if (!dial) { form.phone.parentElement.classList.add('err'); form.phone.focus(); return say('Проверьте номер телефона: нужно 11 цифр.', 'bad'); }
    if (!form.consent.checked) { form.consent.focus(); return say('Поставьте отметку согласия, без неё заявку отправить нельзя.', 'bad'); }
    const btn = form.querySelector('button[type=submit]');
    const orig = btn.textContent;
    btn.disabled = true; btn.textContent = 'Отправляем...'; say('');
    try {
      await submitLead({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(withChecklistSource({ ...payload, consent: 'да, ' + new Date().toISOString(), page: location.href }))
      });
      say('Заявка отправлена. Мы свяжемся с вами и подскажем ближайший показ.', 'ok');
      form.reset();
    } catch (err) {
      say('Не удалось подтвердить отправку. Данные остались в форме. Попробуйте ещё раз через минуту.', 'bad');
    } finally {
      btn.disabled = false; btn.textContent = orig;
    }
  });

  /* ---------- плавный скролл с учётом шапки ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 60, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  }));


})();
