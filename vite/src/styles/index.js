import { LOGO_DATA_URI } from '../assets/logo.js';

const cssModules = import.meta.glob('./css/*.css', {
    eager: true,
    query: '?tpl',
    import: 'default',
});

// Объединённый CSS-код всех модулей стилей с подставленным логотипом
export const styles = Object.keys(cssModules)
    .sort()
    .map(key => cssModules[key])
    .join('')
    .replaceAll('__LOGO_DATA_URI__', LOGO_DATA_URI);
