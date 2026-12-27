/**
 * 시험용 gtag.js·gtm.js 대역. 실제 라이브러리는 받지 않는다. 뜨는 즉시 지금 주소와
 * document.referrer 를 담은 수집 요청을 보내고, dataLayer 명령과 화면 이동도 바로 보낸다.
 * 앱이 주소를 지우기 전에 로더가 뜨면 그 토큰이 요청에 실려 유출 시험이 실패한다.
 */
(() => {
  if (window.__gtagStub) return;
  window.__gtagStub = true;
  window.dataLayer = window.dataLayer || [];
  const queue = window.dataLayer;
  let measurementId = '';

  const send = (name, params) => {
    const url = new URL('https://www.google-analytics.com/g/collect');
    url.searchParams.set('v', '2');
    url.searchParams.set('tid', params?.send_to || measurementId);
    url.searchParams.set('en', String(name));
    url.searchParams.set('dl', params?.page_location || location.href);
    url.searchParams.set('dr', document.referrer);
    fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true }).catch(
      () => {},
    );
  };

  // 명령은 arguments 객체(gtag)나 {event} 객체(GTM)로 들어온다.
  const handle = (item) => {
    if (!item) return;
    if (typeof item.length === 'number') {
      const [command, first, second] = item;
      if (command === 'config') {
        measurementId = first;
        if (second?.send_page_view !== false) send('page_view');
      } else if (command === 'event') {
        send(first, second);
      }
    } else if (item.event && !String(item.event).startsWith('gtm.')) {
      send(item.event, item);
    }
  };

  queue.forEach(handle);
  const push = queue.push.bind(queue);
  queue.push = (...items) => {
    items.forEach(handle);
    return push(...items);
  };

  // 향상된 측정처럼 화면 이동도 보낸다.
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method].bind(history);
    history[method] = (...args) => {
      const before = location.href;
      original(...args);
      if (location.href !== before) send('page_view');
    };
  }
  window.addEventListener('popstate', () => send('page_view'));

  send('stub_loaded');
})();
