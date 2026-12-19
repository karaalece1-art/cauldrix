const panels = Array.from(document.querySelectorAll('article[data-language]'));
const names = new Set(panels.map(panel => panel.dataset.language));
const selector = document.querySelector('#language');

function resolveLanguage(tag) {
  if (!tag) return;
  const locale = tag.replaceAll('_', '-').toLowerCase();
  const base = locale.split('-')[0];
  if (base === 'zh') {
    if (locale.includes('-hans')) return 'zh-Hans';
    return /-(hant|tw|hk|mo)(-|$)/.test(locale) ? 'zh-Hant' : 'zh-Hans';
  }
  if (base === 'no') return 'nb';
  if (locale === 'pt-br') return 'pt-BR';
  if (names.has(base)) return base;
}

function chooseLanguage() {
  const url = new URL(location.href);
  const anchorLanguage = [...names].find(code => url.hash === '#' + code || url.hash.endsWith('-' + code));
  const requested = url.searchParams.get('lang') || anchorLanguage;
  const language = requested
    ? resolveLanguage(requested) || 'en'
    : resolveLanguage(navigator.language) || 'en';
  const active = panels.find(panel => panel.dataset.language === language);

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = active.dataset.title;
  selector.value = language;
  selector.setAttribute('aria-label', active.dataset.languageLabel);
  for (const panel of panels) {
    panel.hidden = panel !== active;
  }
  for (const key of ['support', 'privacy']) {
    const file = key === 'support' ? './' : 'privacy.html';
    for (const link of document.querySelectorAll('[data-link="' + key + '"]')) {
      if (!link.hasAttribute('data-keep-label')) link.textContent = active.dataset[key];
      link.setAttribute('href', file + '?lang=' + language);
    }
  }
  for (const link of document.querySelectorAll('[data-section]')) {
    const key = link.dataset.section;
    const section = key === 'how' ? 'how-to-play' : key;
    link.textContent = active.dataset[key];
    link.setAttribute('href', '#' + section + '-' + language);
  }
  if (url.hash === '#data-deletion') {
    document.getElementById('data-deletion-' + language)?.scrollIntoView();
  }
}

selector.hidden = false;
selector.addEventListener('change', () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', selector.value);
  url.hash = url.hash.startsWith('#data-deletion') ? '#data-deletion' : '';
  history.replaceState(null, '', url);
  chooseLanguage();
});

window.addEventListener('hashchange', chooseLanguage);
window.addEventListener('pageshow', chooseLanguage);
chooseLanguage();
