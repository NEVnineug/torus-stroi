(() => {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const CITY_NAMES = { zp: 'Запоріжжя', dp: 'Дніпро' };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Місто ---------- */
  const setCity = (city, persist = true) => {
    if (!CITY_NAMES[city]) return;
    doc.dataset.city = city;
    $$('[data-set-city]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setCity === city)));
    $$('[data-city-input]').forEach((i) => { i.value = city; });
    if (persist) { try { localStorage.setItem('torus-city', city); } catch (e) { /* приватний режим */ } }
  };
  setCity(doc.dataset.city || 'zp', false);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set-city]');
    if (b) setCity(b.dataset.setCity);
  });

  /* ---------- Шапка ---------- */
  const header = $('[data-header]');
  const mbar = $('[data-mbar]');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-stuck', y > 48);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобільне меню ---------- */
  const burger = $('[data-burger]');
  const mnav = $('[data-mnav]');
  const toggleMenu = (open) => {
    if (!burger || !mnav) return;
    const isOpen = open ?? burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
    burger.querySelector('use').setAttribute('href', isOpen ? '#i-close' : '#i-menu');
    mnav.hidden = !isOpen;
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen) { const first = mnav.querySelector('a, button'); first && first.focus(); }
  };
  burger && burger.addEventListener('click', () => toggleMenu());
  mnav && mnav.addEventListener('click', (e) => {
    if (e.target === mnav || e.target.closest('a')) toggleMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burger && burger.getAttribute('aria-expanded') === 'true') { toggleMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) toggleMenu(false); });

  /* ---------- Модальне вікно заявки ---------- */
  const modal = $('#lead-modal');
  const defaults = modal && {
    title: $('[data-modal-title]', modal).textContent,
    sub: $('[data-modal-sub]', modal).textContent,
  };
  const openLead = (trigger) => {
    if (!modal) return;
    toggleMenu(false);
    const form = $('form', modal);
    resetForm(form);
    const d = trigger.dataset;
    $('[data-modal-title]', modal).textContent = d.title || defaults.title;
    $('[data-modal-sub]', modal).textContent = d.sub || defaults.sub;
    form.elements.topic.value = d.topic || 'Прорахунок замовлення';
    const list = form.elements.message;
    if (list) list.closest('.field').hidden = d.list === '0';
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    form.elements.phone.focus();
  };
  const closeLead = () => { if (modal && modal.open) modal.close(); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-lead]');
    if (t) { e.preventDefault(); openLead(t); return; }
    if (e.target.closest('[data-close-modal]')) closeLead();
  });
  modal && modal.addEventListener('click', (e) => { if (e.target === modal) closeLead(); });

  /* Кнопка «Прорахувати» в hero: фокус на формі поруч */
  $$('[data-focus-form]').forEach((a) => a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    const input = $('input[name="phone"]', target);
    input && setTimeout(() => input.focus({ preventScroll: true }), reduced ? 0 : 450);
  }));

  /* ---------- Таби ---------- */
  $$('[data-tabs]').forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = e.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        e.preventDefault();
        const n = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : (i + (k === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(tabs[n], true);
      });
    });
  });

  /* ---------- Поява блоків ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* Нижня панель на мобільному ховається, коли видно форму CTA або підвал */
  if (mbar && 'IntersectionObserver' in window) {
    const visible = new Set();
    const mo = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      mbar.classList.toggle('is-hidden', visible.size > 0);
    });
    $$('.cta, .ftr, .hero__form').forEach((el) => mo.observe(el));
  }

  /* ---------- Маска телефону ---------- */
  const formatPhone = (raw) => {
    let d = raw.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(2);
    else if (d.startsWith('38')) d = d.slice(2);
    else if (d.startsWith('80')) d = d.slice(1);
    if (d && d[0] !== '0') d = '0' + d;
    d = d.slice(0, 10);
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length >= 3) out += ') ';
    if (d.length > 3) out += d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  };
  const phoneDigits = (v) => v.replace(/\D/g, '');
  $$('[data-phone]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const atEnd = inp.selectionStart === inp.value.length;
      inp.value = formatPhone(inp.value);
      if (atEnd) inp.setSelectionRange(inp.value.length, inp.value.length);
      const f = inp.closest('.field');
      if (f.classList.contains('is-invalid') && phoneDigits(inp.value).length === 12) setError(inp, '');
    });
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+38 (0'; });
    inp.addEventListener('blur', () => { if (phoneDigits(inp.value).length <= 3) inp.value = ''; });
  });

  /* ---------- Відправка заявок ---------- */
  const setError = (inp, msg) => {
    const f = inp.closest('.field');
    f.classList.toggle('is-invalid', !!msg);
    inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const err = $('.field__err', f);
    if (err) err.textContent = msg;
  };
  function resetForm(form) {
    if (!form) return;
    form.reset();
    form.classList.remove('is-sending');
    $$('.field', form).forEach((f) => { f.classList.remove('is-invalid'); f.hidden = false; });
    $$('.field__err', form).forEach((e) => { e.textContent = ''; });
    const done = $('.lead__done', form);
    if (done) done.hidden = true;
    $$('[data-city-input]', form).forEach((i) => { i.value = doc.dataset.city; });
  }

  // UTM-мітки для аналітики джерел заявок
  const utm = (() => {
    try {
      const p = new URLSearchParams(location.search);
      const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
      const found = {};
      keys.forEach((k) => { if (p.get(k)) found[k] = p.get(k); });
      if (Object.keys(found).length) sessionStorage.setItem('torus-utm', JSON.stringify(found));
      return JSON.parse(sessionStorage.getItem('torus-utm') || '{}');
    } catch (e) { return {}; }
  })();

  const cfg = window.TORUS_CONFIG || {};
  const send = async (data) => {
    if (!cfg.leadEndpoint) return { mailto: true };
    const isForm = cfg.leadFormat === 'form';
    const body = isForm ? Object.entries(data).reduce((fd, [k, v]) => (fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v), fd), new FormData()) : JSON.stringify(data);
    const res = await fetch(cfg.leadEndpoint, {
      method: 'POST',
      headers: isForm ? { Accept: 'application/json' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
      body,
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return { ok: true };
  };

  $$('[data-lead]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.classList.contains('is-sending')) return;
      const phone = form.elements.phone;
      if (phoneDigits(phone.value).length !== 12) {
        setError(phone, phone.value ? 'Перевірте номер: потрібно 10 цифр, наприклад 067 126 10 00' : 'Вкажіть телефон, щоб менеджер міг з вами зв’язатися');
        phone.focus();
        return;
      }
      setError(phone, '');
      if (form.elements.company_site && form.elements.company_site.value) return; // бот

      const val = (n) => (form.elements[n] ? form.elements[n].value.trim() : '');
      const data = {
        topic: val('topic'),
        city: CITY_NAMES[val('city')] || val('city'),
        phone: phone.value,
        name: val('name'),
        address: val('address'),
        message: val('message'),
        page: location.href,
        utm,
        sentAt: new Date().toISOString(),
      };
      form.classList.add('is-sending');
      try {
        const r = await send(data);
        if (r.mailto) {
          const lines = [
            `Тема: ${data.topic}`, `Місто: ${data.city}`, `Телефон: ${data.phone}`,
            data.name && `Ім’я: ${data.name}`, data.address && `Адреса: ${data.address}`,
            data.message && `Що потрібно:\n${data.message}`, `Сторінка: ${data.page}`,
          ].filter(Boolean).join('\n');
          window.location.href = `mailto:${cfg.fallbackEmail || 'torusstroy@gmail.com'}?subject=${encodeURIComponent('Заявка з сайту: ' + data.topic)}&body=${encodeURIComponent(lines)}`;
        }
        const done = $('.lead__done', form);
        if (r.mailto) $('.lead__done-title', done).textContent = 'Лист із заявкою готовий';
        done.hidden = false;
        done.focus();
        window.dataLayer && window.dataLayer.push({ event: 'lead_submit', lead_topic: data.topic, lead_city: data.city });
      } catch (err) {
        setError(phone, 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте нам.');
      } finally {
        form.classList.remove('is-sending');
      }
    });
  });

  /* ---------- Каталог: пошук і підсвітка розділу ---------- */
  const search = $('[data-cat-search]');
  if (search) {
    const secs = $$('[data-cat]');
    const empty = $('[data-cat-empty]');
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      secs.forEach((s) => {
        const hit = !q || s.dataset.cat.includes(q);
        s.classList.toggle('is-hidden', !hit);
        const link = $(`[data-cat-link="${s.id}"]`);
        link && link.classList.toggle('is-hidden', !hit);
        if (hit) { shown++; s.classList.add('is-in'); }
        $$('.tags li', s).forEach((li) => {
          const t = li.textContent;
          const i = q ? t.toLowerCase().indexOf(q) : -1;
          li.innerHTML = '';
          if (i < 0) li.textContent = t;
          else {
            li.append(t.slice(0, i));
            const m = document.createElement('mark');
            m.textContent = t.slice(i, i + q.length);
            li.append(m, t.slice(i + q.length));
          }
        });
      });
      empty.hidden = shown > 0;
    });
    if ('IntersectionObserver' in window) {
      const links = $$('[data-cat-link]');
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.dataset.catLink === en.target.id));
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      secs.forEach((s) => spy.observe(s));
    }
  }

  const y = $('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
