// Лінійні іконки 24×24, stroke = currentColor. Підключаються як inline-спрайт.
const I = {
  bag: '<path d="M6 7.5 7.5 4h9L18 7.5"/><path d="M5.5 7.5h13l-1 12.5h-11z"/><path d="M9 12h6M9 15.5h6"/>',
  board: '<path d="M4 5h16v14H4z"/><path d="M4 9.5h16M9.5 19V9.5"/>',
  profile: '<path d="M4 6h4v12H4"/><path d="M20 6h-4v12h4"/><path d="M8 12h8"/><path d="M11 10l-2 2 2 2M13 10l2 2-2 2"/>',
  insulation: '<path d="M3 7c2-1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M3 12c2-1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M3 17c2-1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/>',
  cement: '<path d="M7 4h10l2 4v12H5V8z"/><path d="M5 8h14"/><path d="M9 13h6M9 16.5h4"/>',
  brick: '<path d="M3 6h18v12H3z"/><path d="M3 10h18M3 14h18M9 6v4M15 6v4M6 10v4M12 10v4M18 10v4M9 14v4M15 14v4"/>',
  osb: '<path d="M3 7l9-3 9 3-9 3z"/><path d="M3 7v4l9 3 9-3V7"/><path d="M8 7.5l2-.6M13 6.4l2 .6M11 8.6l2-.3"/>',
  roof: '<path d="M2.5 12 12 4.5l9.5 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M8.5 13.5l3.5-2.7 3.5 2.7"/>',
  paint: '<path d="M5 8h12v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M5 8c0-2 2.7-3.5 6-3.5S17 6 17 8"/><path d="M17 10h1.5a1.5 1.5 0 0 1 1.5 1.5V14"/><path d="M8.5 12v3"/>',
  tools: '<path d="M14.5 4.5a4 4 0 0 0-4.9 5.3L4 15.4 6.6 18l5.6-5.6a4 4 0 0 0 5.3-4.9l-2.3 2.3-2.2-.4-.4-2.2z"/>',
  glove: '<path d="M7 20v-5.5L5 11a1.4 1.4 0 0 1 2.3-1.5L9 11.5V5a1.25 1.25 0 0 1 2.5 0v5.5V4a1.25 1.25 0 0 1 2.5 0v6.5-5a1.25 1.25 0 0 1 2.5 0V11v-3a1.25 1.25 0 0 1 2.5 0v6.5c0 3-2 5.5-5 5.5z"/>',
  truck: '<path d="M2.5 6.5h11v9h-11z"/><path d="M13.5 9.5h4l3 3.5v2.5h-7"/><circle cx="6.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',
  phone: '<path d="M6.6 3.5h2.6l1.4 4-1.9 1.3a10 10 0 0 0 6.5 6.5l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  mail: '<path d="M3.5 6h17v12h-17z"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  cash: '<path d="M2.5 6.5h19v11h-19z"/><circle cx="12" cy="12" r="2.6"/><path d="M5.5 9.5v5M18.5 9.5v5"/>',
  invoice: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 14.5h7M9 18h4"/>',
  card: '<path d="M2.5 5.5h19v13h-19z"/><path d="M2.5 9.5h19M6 15h4"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  gift: '<path d="M3.5 8.5h17v4h-17zM5 12.5h14V20H5z"/><path d="M12 8.5V20M12 8.5C10.5 5 7 4.5 7 6.5S10 8.5 12 8.5zm0 0c1.5-3.5 5-4 5-2s-3 2-5 2z"/>',
  docs: '<path d="M8 3.5h8.5l3 3V18H8z"/><path d="M16.5 3.5v3h3"/><path d="M5 7v13.5h11"/><path d="M11 10.5h5.5M11 13.5h5.5"/>',
  warehouse: '<path d="M2.5 9 12 4l9.5 5v11h-19z"/><path d="M6.5 20v-7h11v7M6.5 16h11"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.75" cy="6.5" r="1"/><circle cx="4.75" cy="12" r="1"/><circle cx="4.75" cy="17.5" r="1"/>',
  return: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2"/><path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.5c1.9.6 3.2 2.3 3.5 5"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9v11h12V9"/><path d="M10 20v-5.5h4V20"/>',
  building: '<path d="M4 20.5V5l8-2v17.5M12 7.5l8 2.5v10.5"/><path d="M2.5 20.5h19M7 8h2M7 11.5h2M7 15h2M15 12.5h2M15 16h2"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
  facebook: '<path d="M14 8.5h2.5V5H14c-2.2 0-3.5 1.6-3.5 3.7V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V9.3c0-.5.4-.8 1-.8z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
};

const sprite = () =>
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${Object.entries(I)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`)
    .join('')}</defs></svg>`;

const icon = (name, cls = '') =>
  `<svg class="ico${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

module.exports = { sprite, icon };
