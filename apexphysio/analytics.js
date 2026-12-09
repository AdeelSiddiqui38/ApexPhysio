/* GA4: page views + Book Online (Jane App) and phone-call click events. */
(function () {
  var GA_ID = 'G-XXXXXXXXXX'; // TODO: real GA4 Measurement ID
  if (!/^G-[A-Z0-9]+$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX') return;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);

  function label(el) {
    return (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var params = { link_url: href, link_text: label(a), page_path: location.pathname, transport_type: 'beacon' };
    if (/janeapp\.com/i.test(href)) gtag('event', 'book_online_click', params);
    else if (/^tel:/i.test(href)) gtag('event', 'phone_call_click', params);
  }, true);
})();
