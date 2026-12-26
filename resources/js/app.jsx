import '../css/app.css';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp, router } from '@inertiajs/react';
import { trackEvent, trackPageView } from './lib/analytics';

router.on('navigate', (event) => {
    trackPageView(event.detail?.page?.url);
});

if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
        const anchor = e.target?.closest?.('a[href]');
        if (!anchor) return;
        const href = anchor.getAttribute('href') || '';
        const label = (anchor.textContent || '').trim().slice(0, 80);

        if (href.startsWith('/register')) {
            trackEvent('click_trial_14_days', { link_url: href, button_text: label });
        } else if (href.startsWith('/konsultasi')) {
            trackEvent('click_consultation', { link_url: href, button_text: label });
        } else if (href.startsWith('/login')) {
            trackEvent('click_login', { link_url: href, button_text: label });
        }
    });
}

createInertiaApp({
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
        return pages[`./Pages/${name}.jsx`];
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
