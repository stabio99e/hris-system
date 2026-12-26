export function trackEvent(eventName, params = {}) {
    if (typeof window === 'undefined') return;

    const payload = {
        ...params,
        page_path: window.location.pathname,
    };

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        event: eventName,
        ...payload,
    });

    if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
    }
}

export function trackPageView(url) {
    if (typeof window === 'undefined') return;

    const path = url || `${window.location.pathname}${window.location.search}`;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        event: 'page_view',
        page_path: path,
        page_title: document.title,
        page_location: window.location.href,
    });

    if (typeof window.gtag === 'function') {
        window.gtag('event', 'page_view', {
            page_path: path,
            page_title: document.title,
            page_location: window.location.href,
        });
    }
}
