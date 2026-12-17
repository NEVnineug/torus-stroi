// Генератор статичного сайту: node src/build.js → HTML-сторінки в корені репозиторію.
const fs = require('fs');
const path = require('path');
const { site, cities, categories, brands, delivery, payment, faq } = require('./data');
const { sprite, icon } = require('./icons');
const { torusSvg } = require('./torus');

const ROOT = path.join(__dirname, '..');
const VERSION = Date.now().toString(36);

const tel = (p) => '+38' + p.replace(/\D/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Типографіка: нерозривні пробіли перед тире та в числах (лише текстові вузли, без атрибутів)
const typo = (html) => html.replace(/>([^<]+)</g, (m, t) => '>' + t
  .replace(/ — /g, '&nbsp;— ')
  .replace(/(\d) (\d{3})(?!\d)/g, '$1&nbsp;$2')
  .replace(/(\d) (т|тонн|кг|мм|м³|грн|днів|год|року|років)(?![а-яіїєґ])/g, '$1&nbsp;$2')
  .replace(/ (з|і|й|у|в|а|та|до|на|за|від|без) /g, ' $1&nbsp;') + '<');
const mapUrl = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const storeCount = cities.zp.stores.length + cities.dp.stores.length;

const nav = [
  ['catalog.html', 'Каталог'],
  ['delivery.html', 'Доставка і оплата'],
  ['business.html', 'Для бізнесу'],
  ['evidnovlennia.html', 'єВідновлення'],
  ['about.html', 'Про компанію'],
  ['contacts.html', 'Контакти'],
];

// Елементи, що залежать від обраного міста: показується лише варіант data-only=<місто>.
const byCity = (fn, tag = 'span') =>
  Object.values(cities).map((c) => `<${tag} data-only="${c.id}">${fn(c)}</${tag}>`).join('');

const citySwitch = (cls = '') => `
<div class="cityswitch ${cls}" role="group" aria-label="Оберіть місто">
  ${Object.values(cities).map((c) => `<button type="button" class="cityswitch__btn" data-set-city="${c.id}" aria-pressed="${c.id === 'zp'}">${c.name}</button>`).join('')}
</div>`;

const logo = (cls = '') => `
<a href="index.html" class="logo ${cls}" aria-label="Торус — на головну">
  <svg class="logo__mark" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="20" rx="17" ry="17" fill="none" stroke="currentColor" stroke-width="6"/><ellipse cx="20" cy="20" rx="17" ry="6.2" fill="none" stroke="var(--brand)" stroke-width="2.4"/></svg>
  <span class="logo__word">ТОРУС</span>
  <span class="logo__tag">будматеріали</span>
</a>`;

// ---------- Форма заявки ----------
let formSeq = 0;
const leadForm = ({ title = 'Прорахунок замовлення', sub = '', topic = 'Прорахунок замовлення', button = 'Отримати прорахунок', list = true, listLabel = 'Що потрібно', listPh = 'Наприклад: гіпсокартон Knauf 12,5 мм — 40 листів, профіль CD 60/27 — 60 шт, доставка на Шевченківський', address = false, variant = '' } = {}) => {
  const id = 'f' + ++formSeq;
  return `
<form class="lead ${variant}" data-lead novalidate>
  ${title ? `<div class="lead__head"><p class="lead__title">${title}</p>${sub ? `<p class="lead__sub">${sub}</p>` : ''}</div>` : ''}
  <input type="hidden" name="topic" value="${esc(topic)}">
  <input type="hidden" name="city" value="zp" data-city-input>
  <input type="text" name="company_site" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <div class="field">
    <label for="${id}-phone">Телефон <span aria-hidden="true">*</span></label>
    <input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required data-phone aria-describedby="${id}-phone-err">
    <p class="field__err" id="${id}-phone-err" role="alert"></p>
  </div>
  <div class="field">
    <label for="${id}-name">Ім’я</label>
    <input id="${id}-name" name="name" type="text" autocomplete="given-name" placeholder="Як до вас звертатися">
  </div>
  ${address ? `<div class="field">
    <label for="${id}-addr">Адреса доставки</label>
    <input id="${id}-addr" name="address" type="text" autocomplete="street-address" placeholder="Місто, вулиця, будинок">
  </div>` : ''}
  ${list ? `<div class="field">
    <label for="${id}-list">${listLabel}</label>
    <textarea id="${id}-list" name="message" rows="3" placeholder="${esc(listPh)}"></textarea>
  </div>` : ''}
  <button class="btn btn--brand btn--block" type="submit"><span>${button}</span>${icon('arrow')}</button>
  <p class="lead__note">Менеджер зателефонує в робочий час, уточнить наявність і назве ціну з доставкою.</p>
  <div class="lead__done" hidden tabindex="-1">
    <span class="lead__done-ico">${icon('check')}</span>
    <p class="lead__done-title">Заявку отримано</p>
    <p class="lead__done-text">Менеджер зателефонує вам у робочий час. Якщо потрібно терміново — телефонуйте: ${byCity((c) => `<a href="tel:${tel(c.online[0])}">${c.online[0]}</a>`)}</p>
  </div>
</form>`;
};

const sectionHead = (num, kicker, title, extra = '') => `
<div class="shead">
  <p class="kicker">${num ? `<span class="kicker__num">${num}</span>` : '<span class="dot" aria-hidden="true"></span>'}${kicker}</p>
  <h2 class="shead__title">${title}</h2>
  ${extra}
</div>`;

const ctaBand = ({ title = 'Надішліть список — прорахуємо замовлення з доставкою', text = 'Перелік матеріалів можна написати як завгодно: менеджер уточнить деталі, перевірить наявність на складі та назве повну вартість.', topic = 'Прорахунок замовлення', button = 'Отримати прорахунок', address = false } = {}) => `
<section class="cta" aria-labelledby="cta-title">
  <div class="wrap cta__grid">
    <div class="cta__copy">
      <p class="kicker kicker--light"><span class="dot" aria-hidden="true"></span>Швидкий прорахунок</p>
      <h2 class="cta__title" id="cta-title">${title}</h2>
      <p class="cta__text">${text}</p>
      <div class="cta__phones">
        <p class="cta__label">Або телефонуйте в онлайн-магазин</p>
        ${byCity((c) => c.online.map((p) => `<a class="cta__phone" href="tel:${tel(p)}">${p}</a>`).join(''), 'div')}
        <p class="cta__hours">${icon('clock')}${site.hoursShort}</p>
      </div>
    </div>
    ${leadForm({ title: '', topic, button, address, variant: 'lead--card' })}
  </div>
</section>`;

const breadcrumbs = (items) => `
<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>
  <li><a href="index.html">Головна</a></li>
  ${items.map(([href, t], i) => (i === items.length - 1 ? `<li aria-current="page">${t}</li>` : `<li><a href="${href}">${t}</a></li>`)).join('')}
</ol></nav>`;

const pageHero = ({ crumbs, kicker, title, lead, aside = '', cls = '' }) => `
<section class="phero ${cls}">
  <img class="phero__torus" src="assets/img/torus.svg" alt="" width="900" height="900" aria-hidden="true">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    <div class="phero__grid">
      <div>
        <p class="kicker">${kicker}</p>
        <h1 class="phero__title">${title}</h1>
        <p class="phero__lead">${lead}</p>
      </div>
      ${aside}
    </div>
  </div>
</section>`;

// ---------- Шапка / підвал ----------
const header = (current) => `
<a class="skip" href="#main">Перейти до змісту</a>
<aside class="topbar" aria-label="Місто та графік роботи">
  <div class="wrap topbar__in">
    ${citySwitch('cityswitch--sm')}
    <p class="topbar__item">${icon('warehouse')}${byCity((c) => `${c.stores.length} ${c.stores.length > 4 ? 'складів' : 'склади'}-магазини ${c.in}`)}</p>
    <p class="topbar__item">${icon('clock')}${site.hoursShort}</p>
    <a class="topbar__item topbar__ev" href="evidnovlennia.html">${icon('shield')}Приймаємо «єВідновлення»</a>
  </div>
</aside>
<header class="hdr" data-header>
  <div class="wrap hdr__in">
    ${logo()}
    <nav class="nav" aria-label="Основна навігація">
      <ul>${nav.map(([h, t]) => `<li><a href="${h}"${h === current ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
    </nav>
    <div class="hdr__contact">
      ${byCity((c) => `<a class="hdr__phone" href="tel:${tel(c.online[0])}">${c.online[0]}</a>`)}
      <button type="button" class="hdr__callback" data-open-lead data-topic="Зворотний дзвінок" data-title="Передзвонимо вам" data-sub="Залиште номер — менеджер зателефонує в робочий час." data-list="0">Передзвоніть мені</button>
    </div>
    <button type="button" class="btn btn--brand hdr__cta" data-open-lead>Прорахувати</button>
    <button type="button" class="burger" aria-expanded="false" aria-controls="mnav" aria-label="Відкрити меню" data-burger>${icon('menu')}</button>
  </div>
</header>
<div class="mnav" id="mnav" hidden data-mnav>
  <div class="mnav__panel">
    <div class="mnav__top">${citySwitch()}</div>
    <nav aria-label="Мобільна навігація"><ul class="mnav__list">
      <li><a href="index.html"${current === 'index.html' ? ' aria-current="page"' : ''}>Головна</a></li>
      ${nav.map(([h, t]) => `<li><a href="${h}"${h === current ? ' aria-current="page"' : ''}>${t}${icon('arrow')}</a></li>`).join('')}
    </ul></nav>
    <div class="mnav__contacts">
      <p class="mnav__label">Онлайн-магазин</p>
      ${byCity((c) => c.online.map((p) => `<a href="tel:${tel(p)}">${icon('phone')}${p}</a>`).join(''), 'div')}
      <p class="mnav__hours">${site.hoursShort}</p>
    </div>
    <button type="button" class="btn btn--brand btn--block" data-open-lead>Прорахувати замовлення</button>
  </div>
</div>`;

const footer = () => `
<footer class="ftr">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__brand">
        ${logo('logo--light')}
        <p>Склад-магазин будівельних та оздоблювальних матеріалів. Понад ${site.years.replace('+', '')}&nbsp;років — оптом і вроздріб у Запоріжжі та Дніпрі.</p>
        <div class="ftr__social">
          <a href="${site.instagram}" target="_blank" rel="noopener" aria-label="Instagram «Торус»">${icon('instagram')}</a>
          <a href="${site.facebook}" target="_blank" rel="noopener" aria-label="Facebook «Торус»">${icon('facebook')}</a>
          <a href="mailto:${site.email}" aria-label="Написати на пошту">${icon('mail')}</a>
        </div>
      </div>
      <div class="ftr__col">
        <p class="ftr__h">Каталог</p>
        <ul>${categories.slice(0, 8).map((c) => `<li><a href="catalog.html#${c.id}">${c.name}</a></li>`).join('')}<li><a href="catalog.html">Усі розділи →</a></li></ul>
      </div>
      <div class="ftr__col">
        <p class="ftr__h">Покупцям</p>
        <ul>${nav.slice(1).map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
      </div>
      ${Object.values(cities).map((c) => `
      <div class="ftr__col">
        <p class="ftr__h">${c.name}</p>
        <ul class="ftr__contacts">
          <li><span>Онлайн-магазин</span>${c.online.map((p) => `<a href="tel:${tel(p)}">${p}</a>`).join('')}</li>
          ${c.stores.map((s) => `<li><span>${s.address}</span><a href="tel:${tel(s.phones[0])}">${s.phones[0]}</a></li>`).join('')}
        </ul>
      </div>`).join('')}
    </div>
    <div class="ftr__bottom">
      <p>© <span data-year>2026</span> Торус. Будівельні матеріали.</p>
      <p>Ціни й наявність уточнюйте в менеджера. <a href="mailto:${site.email}">${site.email}</a></p>
    </div>
  </div>
</footer>
<div class="mbar" data-mbar>
  ${byCity((c) => `<a class="btn btn--ghost-dark mbar__call" href="tel:${tel(c.online[0])}">${icon('phone')}Подзвонити</a>`, 'div')}
  <button type="button" class="btn btn--brand mbar__cta" data-open-lead>Прорахувати</button>
</div>
<dialog class="modal" id="lead-modal" aria-labelledby="lead-modal-title">
  <div class="modal__box">
    <button type="button" class="modal__close" data-close-modal aria-label="Закрити">${icon('close')}</button>
    <p class="modal__kicker" data-modal-kicker>Безкоштовний прорахунок</p>
    <h2 class="modal__title" id="lead-modal-title" data-modal-title>Прорахуємо ваше замовлення</h2>
    <p class="modal__sub" data-modal-sub>Надішліть список матеріалів або залиште номер — менеджер уточнить наявність і назве ціну з доставкою.</p>
    ${leadForm({ title: '', variant: 'lead--modal' })}
  </div>
</dialog>`;

// ---------- Layout ----------
const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Торус',
  alternateName: 'Будівельні матеріали Торус',
  url: site.baseUrl,
  email: site.email,
  sameAs: [site.instagram, site.facebook],
};

const layout = ({ file, title, description, body, ld = [], current }) => `<!doctype html>
<html lang="uk" data-city="zp">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.baseUrl}${file === 'index.html' ? '' : file}">
<meta name="theme-color" content="#16181c">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Торус — будматеріали">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.baseUrl}${file === 'index.html' ? '' : file}">
<meta property="og:image" content="${site.baseUrl}assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/onest-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/main.css?v=${VERSION}">
<script>document.documentElement.classList.add('js');try{var c=localStorage.getItem('torus-city');if(c==='dp'||c==='zp')document.documentElement.dataset.city=c}catch(e){}</script>
<script src="assets/js/config.js?v=${VERSION}" defer></script>
<script src="assets/js/main.js?v=${VERSION}" defer></script>
${[orgLd, ...ld].map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
${sprite()}
${header(current || file)}
<main id="main">
${typo(body)}
</main>
${footer()}
</body>
</html>
`;

const crumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['', 'Головна'], ...items].map(([href, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.baseUrl + href })),
});

// ============ ГОЛОВНА ============
const home = () => {
  const facts = [
    [site.years, 'років на ринку будматеріалів'],
    ['до 30 т', 'в одному замовленні на доставку'],
    [String(storeCount), 'складів-магазинів у Запоріжжі та Дніпрі'],
    ['1 = 1', 'бонус дорівнює гривні на наступні покупки'],
  ];
  const steps = [
    ['Надішліть список', 'Через форму, телефоном або приїздіть на склад. Достатньо переліку матеріалів і кількості — решту уточнимо.'],
    ['Отримайте прорахунок', 'Менеджер перевірить наявність і назве вартість товару та доставки саме до вашого об’єкта.'],
    ['Оплатіть зручно', 'Готівкою, карткою, безготівково без ПДВ або карткою «єВідновлення».'],
    ['Приймайте доставку', 'Розвозимо протягом дня. Водій зателефонує за годину до приїзду.'],
  ];
  const aud = [
    {
      id: 'home', icon: 'home', tab: 'Ремонт і власний дім',
      title: 'Усе для ремонту — одним замовленням',
      points: ['Суміші, гіпсокартон, утеплювач, фарби та інструмент на одному складі', 'Доставка на об’єкт — водій попередить за годину', 'Оплата карткою «єВідновлення» в магазині або онлайн', 'Бонуси з кожної покупки: 1 бонус = 1 гривня', 'Повернення протягом 14 днів'],
      cta: ['Прорахувати ремонт', 'Прорахунок матеріалів для ремонту'],
    },
    {
      id: 'pro', icon: 'users', tab: 'Майстри й бригади',
      title: 'Матеріали на об’єкт без зайвих поїздок',
      points: ['Комплектуємо замовлення за вашим списком', 'Розвозимо протягом дня, водій попереджає про приїзд', 'Інструмент і витратні матеріали — в тому ж замовленні', `${storeCount} складів-магазинів: можна забрати самостійно`, 'Бонуси накопичуються з кожного замовлення'],
      cta: ['Надіслати список', 'Замовлення для бригади'],
    },
    {
      id: 'biz', icon: 'building', tab: 'Компанії та забудовники',
      title: 'Оптові поставки з повним пакетом документів',
      points: ['Ціни з ПДВ і без ПДВ', 'Безготівкова оплата на розрахунковий рахунок', 'Усі чеки й документи для звітності перед контролюючими органами', 'Доставка вагою до 30 тонн', 'Опт і роздріб — один постачальник на весь об’єкт'],
      cta: ['Отримати оптовий прорахунок', 'Оптовий прорахунок'],
      link: ['business.html', 'Умови для бізнесу'],
    },
  ];
  const body = `
<section class="hero">
  <img class="hero__torus" src="assets/img/torus.svg" alt="" width="900" height="900" aria-hidden="true" fetchpriority="low">
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <p class="kicker hero__kicker"><span class="dot" aria-hidden="true"></span>Склад-магазин будматеріалів · Запоріжжя · Дніпро</p>
      <h1 class="hero__title">Будматеріали зі складу — <span class="hl">з&nbsp;доставкою</span> на&nbsp;ваш об’єкт</h1>
      <p class="hero__lead">Понад 15 років продаємо будівельні та оздоблювальні матеріали оптом і вроздріб. Надішліть список — менеджер прорахує товар і доставку до 30 тонн.</p>
      <div class="hero__actions">
        <a class="btn btn--dark btn--lg" href="#hero-form" data-focus-form>Прорахувати замовлення${icon('arrow')}</a>
        <a class="btn btn--line btn--lg" href="catalog.html">Дивитися каталог</a>
      </div>
      <ul class="hero__chips" aria-label="Переваги">
        <li><a href="evidnovlennia.html">${icon('shield')}Партнер «єВідновлення»</a></li>
        <li><a href="business.html">${icon('invoice')}Ціни з ПДВ і без ПДВ</a></li>
        <li><a href="evidnovlennia.html#bonus">${icon('gift')}Бонуси 1 = 1 грн</a></li>
      </ul>
    </div>
    <div class="hero__form" id="hero-form">
      ${leadForm({ title: 'Прорахунок замовлення', sub: 'Безкоштовно. Ціна товару + доставка.', variant: 'lead--card lead--hero' })}
    </div>
  </div>
  <div class="wrap">
    <dl class="facts">
      ${facts.map(([k, v]) => `<div class="facts__item"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
    </dl>
  </div>
</section>

<section class="sec" id="catalog" aria-labelledby="cat-title">
  <div class="wrap">
    ${sectionHead('01', 'Асортимент', '<span id="cat-title">Усе для будівництва й ремонту — на&nbsp;одному складі</span>', `<a class="link-arrow" href="catalog.html">Увесь каталог${icon('arrow')}</a>`)}
    <ul class="catgrid">
      ${categories.map((c, i) => `
      <li class="catgrid__item reveal" style="--d:${(i % 4) * 60}ms">
        <a href="catalog.html#${c.id}">
          <span class="catgrid__ico">${icon(c.icon)}</span>
          <span class="catgrid__name">${c.name}</span>
          <span class="catgrid__items">${c.items.slice(0, 3).join(' · ')}</span>
          ${icon('arrowUpRight', 'catgrid__go')}
        </a>
      </li>`).join('')}
      <li class="catgrid__item catgrid__item--cta reveal" style="--d:180ms">
        <button type="button" data-open-lead data-topic="Підбір матеріалів" data-title="Підберемо матеріали за списком" data-sub="Напишіть, що будуєте або ремонтуєте, — менеджер підбере матеріали й прорахує вартість.">
          <span class="catgrid__ico">${icon('list')}</span>
          <span class="catgrid__name">Не знайшли потрібне?</span>
          <span class="catgrid__items">Надішліть список — підберемо й прорахуємо</span>
          ${icon('arrow', 'catgrid__go')}
        </button>
      </li>
    </ul>
  </div>
</section>

<section class="sec sec--tint" aria-labelledby="steps-title">
  <div class="wrap">
    ${sectionHead('02', 'Як замовити', '<span id="steps-title">Від списку до доставки — чотири кроки</span>')}
    <ol class="steps">
      ${steps.map(([t, d], i) => `<li class="steps__item reveal" style="--d:${i * 80}ms"><span class="steps__num">0${i + 1}</span><h3 class="steps__t">${t}</h3><p>${d}</p></li>`).join('')}
    </ol>
    <div class="steps__cta">
      <button type="button" class="btn btn--brand btn--lg" data-open-lead>Надіслати список матеріалів${icon('arrow')}</button>
      <p class="muted">або телефонуйте ${byCity((c) => `<a class="strong-link" href="tel:${tel(c.online[0])}">${c.online[0]}</a>`)}</p>
    </div>
  </div>
</section>

<section class="sec sec--dark delivery" aria-labelledby="del-title">
  <div class="wrap delivery__grid">
    <div>
      ${sectionHead('03', 'Доставка', '<span id="del-title">Привеземо все одним рейсом — до&nbsp;30&nbsp;тонн</span>')}
      <p class="delivery__lead">Власна доставка по місту та області. Ви отримуєте весь список матеріалів на об’єкт, а не їздите по магазинах.</p>
      <ul class="ticks ticks--light">
        <li>${icon('check')}${delivery.unloading}</li>
        <li>${icon('check')}${delivery.light}</li>
        <li>${icon('check')}Самовивіз — з будь-якого нашого складу-магазину.</li>
      </ul>
      <div class="delivery__actions">
        <button type="button" class="btn btn--brand" data-open-lead data-topic="Розрахунок доставки" data-title="Розрахуємо доставку" data-sub="Вкажіть, що й куди везти, — менеджер назве вартість доставки.">Розрахувати доставку</button>
        <a class="link-arrow link-arrow--light" href="delivery.html">Умови доставки й оплати${icon('arrow')}</a>
      </div>
    </div>
    <dl class="bignums">
      ${delivery.facts.map((f) => `<div class="bignums__item reveal"><dt>${f.k}</dt><dd>${f.v}</dd></div>`).join('')}
    </dl>
  </div>
</section>

<section class="sec" aria-labelledby="aud-title">
  <div class="wrap">
    ${sectionHead('04', 'Для кого', '<span id="aud-title">Працюємо з приватними клієнтами, бригадами й компаніями</span>')}
    <div class="tabs" data-tabs>
      <div class="tabs__list" role="tablist" aria-label="Тип клієнта">
        ${aud.map((a, i) => `<button type="button" role="tab" id="tab-${a.id}" aria-controls="panel-${a.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${icon(a.icon)}${a.tab}</button>`).join('')}
      </div>
      ${aud.map((a, i) => `
      <div class="tabs__panel" role="tabpanel" id="panel-${a.id}" aria-labelledby="tab-${a.id}" ${i ? 'hidden' : ''}>
        <h3 class="tabs__title">${a.title}</h3>
        <ul class="ticks">${a.points.map((p) => `<li>${icon('check')}${p}</li>`).join('')}</ul>
        <div class="tabs__actions">
          <button type="button" class="btn btn--dark" data-open-lead data-topic="${a.cta[1]}">${a.cta[0]}${icon('arrow')}</button>
          ${a.link ? `<a class="link-arrow" href="${a.link[0]}">${a.link[1]}${icon('arrow')}</a>` : ''}
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>

<section class="sec sec--flush" aria-label="єВідновлення та бонуси">
  <div class="wrap duo">
    <article class="duo__card duo__card--brand reveal">
      <p class="kicker">${icon('shield')}Офіційний партнер програми</p>
      <h2 class="duo__title">Купуйте будматеріали з карткою «єВідновлення»</h2>
      <p>Оплачуйте товари карткою через термінал у нашому магазині або онлайн. Допоможемо скласти список і прорахувати замовлення.</p>
      <a class="btn btn--dark" href="evidnovlennia.html">Як купити за програмою${icon('arrow')}</a>
    </article>
    <article class="duo__card reveal" id="bonus" style="--d:80ms">
      <p class="kicker">${icon('gift')}Бонусна система</p>
      <h2 class="duo__title"><span class="nowrap">1 бонус</span> = <span class="nowrap">1 гривня</span></h2>
      <p>Купуючи в «Торус», ви отримуєте бонуси на свій рахунок — за максимально прозорим курсом. Власникам дисконтних карток — повернення товару протягом 30 днів.</p>
      <a class="link-arrow" href="evidnovlennia.html#bonus">Детальніше про бонуси${icon('arrow')}</a>
    </article>
  </div>
</section>

<section class="sec brands" aria-labelledby="brands-title">
  <div class="wrap"><div class="brands__in">
    <p class="brands__label" id="brands-title">У каталозі — матеріали виробників</p>
    <ul class="brands__list">${brands.map((b) => `<li>${b}</li>`).join('')}</ul>
  </div></div>
</section>

<section class="sec sec--tint" aria-labelledby="stores-title">
  <div class="wrap">
    ${sectionHead('05', 'Склади-магазини', '<span id="stores-title">Приїжджайте або замовляйте з доставкою</span>', citySwitch('cityswitch--lg'))}
    ${storesBlock()}
  </div>
</section>

<section class="sec" aria-labelledby="faq-title">
  <div class="wrap faq">
    <div>
      ${sectionHead('06', 'Питання', '<span id="faq-title">Часті запитання</span>')}
      <p class="muted faq__aside">Не знайшли відповіді? Менеджер підкаже: ${byCity((c) => `<a class="strong-link" href="tel:${tel(c.online[0])}">${c.online[0]}</a>`)}</p>
    </div>
    ${faqList(faq)}
  </div>
</section>

${ctaBand()}`;

  return layout({
    file: 'index.html',
    title: 'Будматеріали Запоріжжя та Дніпро — склад-магазин Торус з доставкою',
    description: 'Будівельні та оздоблювальні матеріали зі складу: суміші, гіпсокартон, профіль, утеплювач, цемент, OSB. Доставка до 30 т, ціни з ПДВ і без, оплата «єВідновлення». 15+ років.',
    body,
    ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  });
};

function faqList(items) {
  return `<div class="faq__list">${items.map(([q, a]) => `
    <details class="acc">
      <summary><span>${q}</span>${icon('plus', 'acc__ico')}</summary>
      <div class="acc__body"><p>${a}</p></div>
    </details>`).join('')}</div>`;
}

function storesBlock() {
  return Object.values(cities).map((c) => `
    <div class="stores" data-only="${c.id}">
      <div class="stores__online">
        <p class="stores__label">Онлайн-магазин · ${c.name}</p>
        ${c.online.map((p) => `<a href="tel:${tel(p)}" class="stores__bigphone">${p}</a>`).join('')}
        <p class="stores__hours">${icon('clock')}${site.hoursShort}</p>
      </div>
      <ul class="stores__list">
        ${c.stores.map((s) => `
        <li class="store">
          <p class="store__name">${s.name}</p>
          <p class="store__addr">${icon('pin')}<span>${c.name}, ${s.address}${s.note ? `<small>${s.note}</small>` : ''}</span></p>
          <p class="store__phones">${s.phones.map((p) => `<a href="tel:${tel(p)}">${p}</a>`).join('')}</p>
          <a class="store__map" href="${mapUrl(s.map)}" target="_blank" rel="noopener">Маршрут${icon('arrowUpRight')}</a>
        </li>`).join('')}
      </ul>
    </div>`).join('');
}

// ============ КАТАЛОГ ============
const catalog = () => {
  const body = `
${pageHero({
  crumbs: [['catalog.html', 'Каталог']],
  kicker: 'Каталог · 11 розділів',
  title: 'Каталог будматеріалів',
  lead: 'Обирайте розділ і надсилайте запит — менеджер перевірить наявність на складі та назве ціну з доставкою. Або надішліть увесь список одразу.',
  aside: `<div class="phero__aside"><button type="button" class="btn btn--brand btn--lg" data-open-lead data-topic="Прорахунок за списком" data-title="Прорахуємо весь список" data-sub="Перелічіть матеріали та кількість — прорахуємо все одним замовленням.">Надіслати весь список${icon('arrow')}</button></div>`,
})}
<section class="sec sec--top0">
  <div class="wrap catalog">
    <aside class="catalog__side">
      <div class="catalog__search">
        <label class="sr-only" for="cat-q">Пошук у каталозі</label>
        ${icon('search')}
        <input id="cat-q" type="search" placeholder="Пошук: клей, OSB, профіль…" autocomplete="off" data-cat-search>
      </div>
      <nav class="catalog__nav" aria-label="Розділи каталогу"><ul>
        ${categories.map((c) => `<li><a href="#${c.id}" data-cat-link="${c.id}">${icon(c.icon)}${c.name}</a></li>`).join('')}
      </ul></nav>
      <div class="catalog__help">
        <p class="catalog__help-t">Складно обрати?</p>
        <p>Опишіть задачу — менеджер підбере матеріали й кількість.</p>
        <button type="button" class="btn btn--dark btn--block" data-open-lead data-topic="Консультація з підбору" data-title="Підберемо матеріали" data-sub="Розкажіть, що плануєте робити, — підкажемо матеріали та прорахуємо.">Отримати консультацію</button>
      </div>
    </aside>
    <div class="catalog__list">
      <p class="catalog__empty" hidden data-cat-empty>Нічого не знайдено. <button type="button" class="strong-link" data-open-lead data-topic="Пошук товару">Запитайте менеджера</button> — можливо, товар є на складі.</p>
      ${categories.map((c, i) => `
      <article class="catsec reveal" id="${c.id}" data-cat="${esc((c.name + ' ' + c.items.join(' ') + ' ' + (c.brands || []).join(' ')).toLowerCase())}">
        <header class="catsec__head">
          <span class="catsec__ico">${icon(c.icon)}</span>
          <div>
            <p class="catsec__num">${String(i + 1).padStart(2, '0')}</p>
            <h2 class="catsec__title">${c.name}</h2>
            <p class="catsec__lead">${c.lead}</p>
          </div>
        </header>
        <ul class="tags">${c.items.map((t) => `<li>${t}</li>`).join('')}</ul>
        ${c.spec || c.brands ? `<dl class="catsec__meta">
          ${c.spec ? `<div><dt>Формат</dt><dd>${c.spec}</dd></div>` : ''}
          ${c.brands ? `<div><dt>Бренди</dt><dd>${c.brands.join(', ')}</dd></div>` : ''}
        </dl>` : ''}
        <div class="catsec__actions">
          <button type="button" class="btn btn--brand" data-open-lead data-topic="Запит ціни: ${esc(c.name)}" data-title="${esc(c.name)}: запит ціни" data-sub="Вкажіть, що саме й скільки потрібно, — назвемо ціну з доставкою.">Запитати ціну</button>
          <a class="link-arrow" href="${c.shop}" target="_blank" rel="noopener">Ціни в інтернет-магазині${icon('external')}</a>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>
${ctaBand({ title: 'Маєте кошторис або список? Прорахуємо все одним замовленням' })}`;
  return layout({
    file: 'catalog.html',
    title: 'Каталог будматеріалів — суміші, гіпсокартон, утеплювач, OSB | Торус',
    description: 'Каталог складу-магазину Торус: будівельні суміші Knauf, Ceresit, Polimin, гіпсокартон, профіль, утеплювач, цемент, цегла, газобетон, OSB, покрівля, фарби, інструмент.',
    body,
    ld: [crumbLd([['catalog.html', 'Каталог']])],
  });
};

// ============ ДОСТАВКА І ОПЛАТА ============
const deliveryPage = () => {
  const flow = [
    ['Заявка', 'Надсилаєте список або телефонуєте менеджеру.'],
    ['Прорахунок', 'Менеджер розраховує вартість доставки саме до вашого об’єкта.'],
    ['Узгодження', 'Погоджуємо день доставки та спосіб оплати.'],
    ['Доставка', 'Розвозимо протягом дня. Водій попереджає за 1 годину.'],
  ];
  const body = `
${pageHero({
  crumbs: [['delivery.html', 'Доставка і оплата']],
  kicker: 'Покупцям',
  title: 'Доставка і оплата',
  lead: 'Привеземо замовлення вагою до 30 тонн на ваш об’єкт. Оплата готівкою, карткою, безготівково без ПДВ або карткою «єВідновлення».',
  aside: `<dl class="phero__facts">${delivery.facts.map((f) => `<div><dt>${f.k}</dt><dd>${f.v}</dd></div>`).join('')}</dl>`,
})}
<section class="sec sec--top0">
  <div class="wrap">
    ${sectionHead('01', 'Доставка', 'Як працює доставка')}
    <ol class="flow">${flow.map(([t, d], i) => `<li class="reveal" style="--d:${i * 70}ms"><span class="flow__n">0${i + 1}</span><p class="flow__t">${t}</p><p>${d}</p></li>`).join('')}</ol>
    <div class="conds">
      <article class="cond">${icon('truck')}<h3>Вантажі до 30 тонн</h3><p>Власна доставка по місту та області. Великі об’єми — одним рейсом.</p></article>
      <article class="cond cond--accent">${icon('gift')}<h3>Знижка 50% на доставку</h3><p>Для замовлень від 15 000 грн. ${delivery.light}</p></article>
      <article class="cond">${icon('warehouse')}<h3>Розвантаження</h3><p>${delivery.unloading}</p></article>
      <article class="cond">${icon('pin')}<h3>Самовивіз</h3><p>Забирайте замовлення з будь-якого складу-магазину «Торус». <a class="strong-link" href="contacts.html">Адреси складів</a></p></article>
      <article class="cond">${icon('mail')}<h3>«Нова Пошта»</h3><p>${delivery.np}</p></article>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">
    ${sectionHead('02', 'Оплата', 'Способи оплати')}
    <ul class="pay">${payment.map((p, i) => `<li class="pay__item reveal" style="--d:${i * 60}ms">${icon(p.icon)}<h3>${p.t}</h3><p>${p.d}</p></li>`).join('')}</ul>
    <p class="note">${icon('docs')}Надаємо всі необхідні чеки та документи для звітності перед контролюючими органами.</p>
  </div>
</section>
<section class="sec">
  <div class="wrap split">
    <div>
      ${sectionHead('03', 'Повернення', 'Повернення товару')}
    </div>
    <div class="split__body">
      <div class="retn"><span class="retn__n">14</span><p><strong>днів</strong> — безкоштовне повернення товару.</p></div>
      <div class="retn retn--brand"><span class="retn__n">30</span><p><strong>днів</strong> — для власників дисконтних карток «Торус».</p></div>
    </div>
  </div>
</section>
${ctaBand({ title: 'Розрахуємо доставку саме до вашого об’єкта', text: 'Вкажіть адресу й що потрібно привезти — менеджер назве вартість товару, доставки та розвантаження.', topic: 'Розрахунок доставки', button: 'Розрахувати доставку', address: true })}`;
  return layout({
    file: 'delivery.html',
    title: 'Доставка і оплата будматеріалів — до 30 тонн | Торус',
    description: 'Доставка будматеріалів по Запоріжжю, Дніпру та області вагою до 30 т. Знижка 50% на доставку від 15 000 грн. Оплата готівкою, карткою, без ПДВ, «єВідновлення».',
    body,
    ld: [crumbLd([['delivery.html', 'Доставка і оплата']])],
  });
};

// ============ ДЛЯ БІЗНЕСУ ============
const business = () => {
  const benefits = [
    ['invoice', 'Ціни з ПДВ і без ПДВ', 'Працюємо з тими умовами, які потрібні саме вашій компанії.'],
    ['docs', 'Документи для звітності', 'Усі необхідні чеки та документи для звітності перед контролюючими органами.'],
    ['truck', 'Доставка до 30 тонн', 'Великі обсяги — одним рейсом прямо на будмайданчик.'],
    ['warehouse', `${storeCount} складів у двох містах`, 'Запоріжжя та Дніпро: забирайте зі складу або замовляйте доставку.'],
    ['list', 'Один постачальник на весь об’єкт', 'Від сумішей і гіпсокартону до інструменту та витратних матеріалів.'],
    ['gift', 'Бонуси з кожної покупки', 'Нараховуємо бонуси за прозорим курсом: 1 бонус = 1 гривня.'],
  ];
  const body = `
${pageHero({
  crumbs: [['business.html', 'Для бізнесу']],
  kicker: 'Опт · бригади · забудовники',
  title: 'Будматеріали для компаній і бригад',
  lead: 'Продаємо оптом і вроздріб понад 15 років. Безготівкова оплата, ціни з ПДВ і без ПДВ, повний пакет документів і доставка до 30 тонн.',
  aside: `<div class="phero__aside"><button type="button" class="btn btn--brand btn--lg" data-open-lead data-topic="Оптовий прорахунок" data-title="Оптовий прорахунок" data-sub="Надішліть специфікацію або перелік — підготуємо прорахунок для вашої компанії.">Отримати оптовий прорахунок${icon('arrow')}</button></div>`,
})}
<section class="sec sec--top0" aria-labelledby="benefits-title">
  <div class="wrap">
    <h2 class="sr-only" id="benefits-title">Переваги для бізнесу</h2>
    <ul class="benefits">${benefits.map(([ic, t, d], i) => `<li class="reveal" style="--d:${(i % 3) * 70}ms"><span class="benefits__ico">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
  </div>
</section>
<section class="sec sec--dark">
  <div class="wrap split split--dark">
    <div>${sectionHead('', 'Як почати', 'Надішліть специфікацію — решту зробимо ми')}</div>
    <ol class="vsteps">
      <li><span>01</span><div><h3>Специфікація або список</h3><p>Надішліть перелік матеріалів з кількістю — у будь-якому вигляді.</p></div></li>
      <li><span>02</span><div><h3>Прорахунок і рахунок</h3><p>Менеджер перевірить наявність, прорахує доставку й виставить рахунок з ПДВ або без ПДВ.</p></div></li>
      <li><span>03</span><div><h3>Оплата та документи</h3><p>Безготівкова оплата на розрахунковий рахунок, повний пакет документів.</p></div></li>
      <li><span>04</span><div><h3>Доставка на об’єкт</h3><p>До 30 тонн за рейс. Водій попереджає про приїзд за годину.</p></div></li>
    </ol>
  </div>
</section>
${ctaBand({ title: 'Отримайте оптовий прорахунок для вашого об’єкта', text: 'Вкажіть компанію в коментарі та перелік матеріалів — підготуємо прорахунок з доставкою.', topic: 'Оптовий прорахунок', button: 'Отримати оптовий прорахунок' })}`;
  return layout({
    file: 'business.html',
    title: 'Будматеріали оптом для компаній і бригад — з ПДВ і без | Торус',
    description: 'Оптові поставки будматеріалів у Запоріжжі та Дніпрі: ціни з ПДВ і без ПДВ, безготівкова оплата, документи для звітності, доставка до 30 тонн.',
    body,
    ld: [crumbLd([['business.html', 'Для бізнесу']])],
  });
};

// ============ єВІДНОВЛЕННЯ ============
const evid = () => {
  const body = `
${pageHero({
  crumbs: [['evidnovlennia.html', 'єВідновлення']],
  kicker: 'Офіційний партнер програми',
  title: 'Будматеріали за програмою «єВідновлення»',
  lead: '«Торус» — офіційний партнер програми «єВідновлення». Оплачуйте товари карткою через термінал у нашому магазині або онлайн.',
  aside: `<div class="phero__aside"><button type="button" class="btn btn--brand btn--lg" data-open-lead data-topic="Покупка за єВідновлення" data-title="Прорахуємо матеріали за «єВідновленням»" data-sub="Надішліть список — допоможемо підібрати матеріали та прорахуємо замовлення.">Прорахувати замовлення${icon('arrow')}</button></div>`,
  cls: 'phero--brand',
})}
<section class="sec sec--top0">
  <div class="wrap">
    ${sectionHead('01', 'Як купити', 'Три кроки до покупки з карткою «єВідновлення»')}
    <ol class="flow flow--3">
      <li class="reveal"><span class="flow__n">01</span><p class="flow__t">Складіть список</p><p>Надішліть перелік матеріалів — менеджер перевірить наявність і прорахує вартість з доставкою.</p></li>
      <li class="reveal" style="--d:70ms"><span class="flow__n">02</span><p class="flow__t">Оплатіть карткою</p><p>Через термінал у магазині «Торус» або онлайн.</p></li>
      <li class="reveal" style="--d:140ms"><span class="flow__n">03</span><p class="flow__t">Отримайте матеріали</p><p>Доставимо на об’єкт або заберіть самостійно з найближчого складу.</p></li>
    </ol>
    <p class="note">${icon('shield')}Умови, ліміти та перелік дозволених витрат за програмою визначає держава — актуальна інформація у застосунку «Дія».</p>
  </div>
</section>
<section class="sec sec--tint" id="bonus">
  <div class="wrap split">
    <div>${sectionHead('02', 'Бонусна система', 'Повертаємо частину покупки бонусами')}</div>
    <div class="split__body">
      <div class="bonus">
        <p class="bonus__rate"><span>1</span><small>бонус</small><span class="bonus__eq">=</span><span>1</span><small>гривня</small></p>
        <p>Купуючи товари в магазині «Торус», ви отримуєте бонуси на свій рахунок за максимально прозорим курсом.</p>
      </div>
      <ul class="ticks">
        <li>${icon('check')}Бонуси нараховуються на ваш рахунок з покупок</li>
        <li>${icon('check')}Власникам дисконтних карток — повернення товару протягом 30 днів</li>
      </ul>
    </div>
  </div>
</section>
${ctaBand({ title: 'Допоможемо скласти список матеріалів', topic: 'Покупка за єВідновлення' })}`;
  return layout({
    file: 'evidnovlennia.html',
    title: 'єВідновлення — купити будматеріали карткою | Торус Запоріжжя, Дніпро',
    description: 'Торус — офіційний партнер програми єВідновлення. Оплачуйте будматеріали карткою в терміналі магазину або онлайн. Бонуси 1 бонус = 1 гривня.',
    body,
    ld: [crumbLd([['evidnovlennia.html', 'єВідновлення']])],
  });
};

// ============ ПРО КОМПАНІЮ ============
const about = () => {
  const body = `
${pageHero({
  crumbs: [['about.html', 'Про компанію']],
  kicker: 'Про компанію',
  title: 'Торус — склад-магазин будівельних матеріалів',
  lead: 'Понад 15 років спеціалізуємося на продажу будівельних та оздоблювальних матеріалів. Склад, магазин та інтернет-магазин — для приватних клієнтів, майстрів і компаній.',
})}
<section class="sec sec--top0">
  <div class="wrap">
    <dl class="facts facts--page">
      <div class="facts__item"><dt>${site.years}</dt><dd>років на ринку</dd></div>
      <div class="facts__item"><dt>2</dt><dd>міста — Запоріжжя та Дніпро</dd></div>
      <div class="facts__item"><dt>${storeCount}</dt><dd>складів-магазинів</dd></div>
      <div class="facts__item"><dt>30 т</dt><dd>максимальна вага доставки</dd></div>
    </dl>
  </div>
</section>
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('01', 'Формат', 'Склад + магазин + інтернет-магазин')}</div>
    <div class="split__body prose">
      <p class="prose__lead">Ми продаємо оптом і вроздріб: можна приїхати на склад, замовити телефоном чи онлайн — і отримати матеріали з доставкою на об’єкт.</p>
      <p>В асортименті — сухі суміші та цегла, сучасні утеплювачі та покрівельні покриття, гіпсокартон і профіль, плити OSB, фарби, хімія, інструмент і витратні матеріали.</p>
      <ul class="ticks">
        <li>${icon('check')}Ціни з ПДВ і без ПДВ, усі документи для звітності</li>
        <li>${icon('check')}Офіційний партнер програми «єВідновлення»</li>
        <li>${icon('check')}Бонусна система: 1 бонус = 1 гривня</li>
        <li>${icon('check')}Повернення товару протягом 14 днів</li>
      </ul>
    </div>
  </div>
</section>
<section class="sec sec--tint">
  <div class="wrap">
    ${sectionHead('02', 'Асортимент', 'Що є на наших складах', `<a class="link-arrow" href="catalog.html">До каталогу${icon('arrow')}</a>`)}
    <ul class="mini-cats">${categories.map((c) => `<li><a href="catalog.html#${c.id}">${icon(c.icon)}${c.name}</a></li>`).join('')}</ul>
  </div>
</section>
<section class="sec brands" aria-labelledby="brands-title">
  <div class="wrap"><div class="brands__in">
    <p class="brands__label" id="brands-title">Виробники в нашому каталозі</p>
    <ul class="brands__list">${brands.map((b) => `<li>${b}</li>`).join('')}</ul>
  </div></div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('03', 'Де нас знайти', 'Склади-магазини', citySwitch('cityswitch--lg'))}
    ${storesBlock()}
  </div>
</section>
${ctaBand()}`;
  return layout({
    file: 'about.html',
    title: 'Про компанію Торус — 15+ років продажу будматеріалів',
    description: 'Торус — склад-магазин будівельних та оздоблювальних матеріалів у Запоріжжі та Дніпрі. Понад 15 років, опт і роздріб, доставка до 30 тонн.',
    body,
    ld: [crumbLd([['about.html', 'Про компанію']])],
  });
};

// ============ КОНТАКТИ ============
const contacts = () => {
  const storeLd = Object.values(cities).flatMap((c) => c.stores.map((s) => ({
    '@context': 'https://schema.org',
    '@type': 'HardwareStore',
    name: `Торус — ${s.name.toLowerCase()}`,
    telephone: tel(s.phones[0]),
    email: site.email,
    url: site.baseUrl + 'contacts.html',
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: c.name, addressCountry: 'UA' },
    openingHours: ['Mo-Fr 08:00-17:00', 'Sa 08:00-16:00', 'Su 09:00-15:00'],
  })));
  const body = `
${pageHero({
  crumbs: [['contacts.html', 'Контакти']],
  kicker: 'Контакти',
  title: 'Склади-магазини та онлайн-замовлення',
  lead: 'Оберіть місто — покажемо найближчі склади, телефони й маршрут. Замовлення приймаємо телефоном, через форму та на складі.',
  aside: `<div class="phero__aside">${citySwitch('cityswitch--lg')}</div>`,
})}
<section class="sec sec--top0">
  <div class="wrap">
    ${storesBlock()}
    <div class="contact-extra">
      <div class="contact-extra__item">${icon('clock')}<div><p class="contact-extra__t">Графік роботи</p><ul class="hours">${site.hours.map(([d, h]) => `<li><span>${d}</span><span>${h}</span></li>`).join('')}</ul></div></div>
      <div class="contact-extra__item">${icon('mail')}<div><p class="contact-extra__t">Пошта</p><p><a class="strong-link" href="mailto:${site.email}">${site.email}</a><br><a class="strong-link" href="mailto:${site.email2}">${site.email2}</a></p></div></div>
      <div class="contact-extra__item">${icon('instagram')}<div><p class="contact-extra__t">Соцмережі</p><p><a class="strong-link" href="${site.instagram}" target="_blank" rel="noopener">Instagram</a> · <a class="strong-link" href="${site.facebook}" target="_blank" rel="noopener">Facebook</a></p></div></div>
    </div>
  </div>
</section>
${ctaBand({ title: 'Залиште заявку — ми зателефонуємо', text: 'Менеджер відповість на питання, перевірить наявність і прорахує замовлення з доставкою.', topic: 'Заявка зі сторінки контактів', button: 'Надіслати заявку' })}`;
  return layout({
    file: 'contacts.html',
    title: 'Контакти Торус — склади будматеріалів у Запоріжжі та Дніпрі',
    description: 'Адреси та телефони складів-магазинів Торус: Запоріжжя (Базова 1-Г, Південне шосе 1) та Дніпро (Любарського 98-К, Запорізьке шосе 26, Белелюбського 42). Графік роботи.',
    body,
    ld: [crumbLd([['contacts.html', 'Контакти']]), ...storeLd],
  });
};

// ============ 404 ============
const notFound = () => layout({
  file: '404.html',
  title: 'Сторінку не знайдено | Торус',
  description: 'Сторінку не знайдено. Перейдіть до каталогу будматеріалів Торус або залиште заявку на прорахунок.',
  current: '',
  body: `
<section class="nf">
  <img class="phero__torus" src="assets/img/torus.svg" alt="" width="900" height="900" aria-hidden="true">
  <div class="wrap">
    <p class="nf__code" aria-hidden="true">404</p>
    <h1 class="phero__title">Такої сторінки немає</h1>
    <p class="phero__lead">Можливо, її перенесли. Почніть з каталогу або надішліть список — прорахуємо замовлення.</p>
    <div class="hero__actions">
      <a class="btn btn--dark btn--lg" href="catalog.html">До каталогу${icon('arrow')}</a>
      <button type="button" class="btn btn--line btn--lg" data-open-lead>Прорахувати замовлення</button>
    </div>
  </div>
</section>`,
});

// ---------- запис ----------
const pages = {
  'index.html': home,
  'catalog.html': catalog,
  'delivery.html': deliveryPage,
  'business.html': business,
  'evidnovlennia.html': evid,
  'about.html': about,
  'contacts.html': contacts,
  '404.html': notFound,
};
for (const [file, fn] of Object.entries(pages)) {
  formSeq = 0;
  fs.writeFileSync(path.join(ROOT, file), fn());
}
fs.writeFileSync(path.join(ROOT, 'assets/img/torus.svg'), torusSvg());
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).filter((f) => f !== '404.html').map((f) => `  <url><loc>${site.baseUrl}${f === 'index.html' ? '' : f}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.baseUrl}sitemap.xml\n`);
console.log('Built', Object.keys(pages).length, 'pages');
