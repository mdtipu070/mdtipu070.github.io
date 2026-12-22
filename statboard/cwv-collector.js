/**
 * StatBoard Real User Monitoring (RUM) Beacon Collector
 * Drop into any site to stream real LCP, INP, CLS, TTFB, and FCP to your endpoint.
 */
export function initStatBoardRUM(endpointUrl) {
  const send = (metric) => {
    const payload = JSON.stringify({
      name: metric.name,
      value: Number(metric.value.toFixed(3)),
      rating: metric.rating,
      path: window.location.pathname,
      ts: Date.now()
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpointUrl, payload);
    } else {
      fetch(endpointUrl, { method: 'POST', body: payload, keepalive: true });
    }
  };
  import('https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.js?module')
    .then(({ onLCP, onINP, onCLS, onTTFB, onFCP }) => {
      onLCP(send); onINP(send); onCLS(send); onTTFB(send); onFCP(send);
    });
}
