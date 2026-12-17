// The tag of Google Ads. index.ts gives GOOGLE_ADS_ID.
// BaseLayout and the forms call `gtag` from `window`.
const tag = document.createElement('script');
tag.async = true;
tag.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
document.head.appendChild(tag);

window.dataLayer = window.dataLayer || [];
// Google reads the `arguments` object, not an array.
window.gtag = function () {
  window.dataLayer.push(arguments);
};
window.gtag('js', new Date());
window.gtag('config', GOOGLE_ADS_ID);
