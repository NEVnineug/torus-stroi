// Генерує каркасний тор (фірмовий графічний мотив: «Торус» = тор) як легкий SVG.
const torusSvg = ({ R = 1, r = 0.46, tilt = 62, meridians = 30, parallels = 14, size = 900 } = {}) => {
  const a = (tilt * Math.PI) / 180;
  const s = size / (2 * (R + r) * 1.04);
  const c = size / 2;
  const pt = (u, v) => {
    const x = (R + r * Math.cos(v)) * Math.cos(u);
    const y = (R + r * Math.cos(v)) * Math.sin(u);
    const z = r * Math.sin(v);
    const y2 = y * Math.cos(a) - z * Math.sin(a);
    return [(c + x * s).toFixed(1), (c + y2 * s).toFixed(1)];
  };
  const poly = (fn, n) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const [x, y] = fn((i / n) * Math.PI * 2);
      d += (i ? 'L' : 'M') + x + ' ' + y;
    }
    return d + 'Z';
  };
  const paths = [];
  for (let i = 0; i < meridians; i++) {
    const u = (i / meridians) * Math.PI * 2;
    paths.push(poly((v) => pt(u, v), 40));
  }
  const par = [];
  for (let j = 0; j < parallels; j++) {
    const v = (j / parallels) * Math.PI * 2;
    par.push(poly((u) => pt(u, v), 96));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" fill="none" stroke-linejoin="round"><g stroke="#16181c" stroke-opacity=".22" stroke-width="1"><path d="${paths.join('')}"/></g><g stroke="#16181c" stroke-opacity=".32" stroke-width="1.1"><path d="${par.join('')}"/></g></svg>`;
};

module.exports = { torusSvg };
