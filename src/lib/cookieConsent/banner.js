// The cookie banner. index.ts gives the constants in capitals.
(() => {
  // The tracking scripts go in an inline script, thus they run in the global
  // scope (window.gtag, window.posthog). They are in this file, thus Accept
  // sends no second request: the server of a different domain does not get
  // the cookie and would send the banner again.
  function addScripts() {
    const script = document.createElement('script');
    script.textContent = TRACKING_SCRIPT;
    document.getElementsByTagName('head')[0].appendChild(script);
  }

  // The tracking scripts wait for the load of the page: they do not take
  // the network from the content.
  function onLoad(cb) {
    if (document.readyState === 'complete') {
      cb();
    } else {
      window.addEventListener('load', cb);
    }
  }

  // The banner waits only for the DOM. If it waits for the load (the images
  // and the fonts), it is the last large element that paints, thus the
  // Largest Contentful Paint of a first visit is late.
  function onDomReady(cb) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', cb);
    } else {
      cb();
    }
  }

  const getCookie = (name) => {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]+)'));
    if (match) return match[1];
  };

  // The cookie is for the domain of the page and all its subdomains
  // (www.datocms.com and dashboard.datocms.com share it). The domain comes
  // from the page, not from the host of this script: a page on a different
  // domain can load this script, and the browser rejects a cookie for a
  // domain that is not the domain of the page. On localhost or on an IP
  // address, the cookie has no domain.
  const cookieDomain = () => {
    const host = location.hostname;
    if (!host.includes('.') || /^[0-9.]+$/.test(host)) return '';
    return ' domain=.' + host.split('.').slice(-2).join('.') + ';';
  };

  const setCookie = (name, value) => {
    const expiration = new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie =
      name +
      '=' +
      value +
      '; expires=' +
      expiration +
      '; path=/;' +
      cookieDomain() +
      ' samesite=none; secure';
  };

  // 'true' after Accept, 'false' after Reject. Each choice stays for a year.
  const choice = getCookie(CONSENT_COOKIE_NAME);

  if (choice === 'true') {
    onLoad(addScripts);
    return;
  }

  // Without consent, the source of the visit does not stay on the device.
  for (const name of ['datoUtm', 'latestDatoUtm']) {
    document.cookie = name + '=; max-age=0; path=/;' + cookieDomain() + ' samesite=none; secure';
  }

  if (choice === 'false') {
    return;
  }

  onDomReady(() => {
    const container = document.createElement('div');
    container.innerHTML = BANNER_HTML;
    document.body.appendChild(container);

    const style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.appendChild(document.createTextNode(BANNER_CSS));
    document.getElementsByTagName('head')[0].appendChild(style);

    document.querySelector('.consent--cookies [data-consent]').addEventListener('click', () => {
      container.parentNode.removeChild(container);
      setCookie(CONSENT_COOKIE_NAME, 'true');
      addScripts();
    });

    document.querySelector('.consent--cookies [data-decline]').addEventListener('click', () => {
      container.parentNode.removeChild(container);
      setCookie(CONSENT_COOKIE_NAME, 'false');
    });
  });
})();
