/* Налаштування відправки заявок.
   leadEndpoint — URL обробника, який приймає POST (JSON або FormData):
   власний PHP/Node-обробник, Google Apps Script, Formspree, Web3Forms, CRM-вебхук тощо.
   Поки endpoint не вказано, форма відкриває поштовий застосунок з готовим листом на fallbackEmail,
   тож жодна заявка не губиться. */
window.TORUS_CONFIG = {
  leadEndpoint: '',
  leadFormat: 'json', // 'json' | 'form'
  fallbackEmail: 'torusstroy@gmail.com',
};
