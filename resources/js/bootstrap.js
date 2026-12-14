import axios from 'axios';
import { route } from 'ziggy-js';

import { trans } from './Utils/i18n';

window.axios = axios;
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
window.trans = trans;
window.t = trans;
window.__ = trans;

if (typeof window !== 'undefined') {
    window.route = (name, params, absolute, config) => {
        try {
            const ziggyConfig = config || window.Ziggy;
            if (ziggyConfig && typeof ziggyConfig.url === 'string') {
                let baseUrl = ziggyConfig.url.replace(/\/+$/, '');
                if (window.location.protocol === 'https:' && baseUrl.startsWith('http://')) {
                    baseUrl = baseUrl.replace(/^http:\/\//, 'https://');
                }
                ziggyConfig.url = baseUrl;
            }
            return route(name, params, absolute, ziggyConfig);
        } catch (e) {
            // Fallback for simple names if Ziggy routes aren't populated yet
            const fallbacks = {
                'login': '/login',
                'register': '/register',
                'landing': '/',
            };
            return fallbacks[name] || `/${name.replace(/\./g, '/')}`;
        }
    };
}
