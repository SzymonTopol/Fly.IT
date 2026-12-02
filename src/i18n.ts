import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import languageDetector from 'i18next-browser-languagedetector';

import enTranslation from './locales/en.json';
import plTranslation from './locales/pl.json';

export const SUPPORTED_LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'pl', name: 'Polski' }
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]['code'];

i18n
    .use(languageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: enTranslation },
            pl: { translation: plTranslation },
        },
        supportedLngs: SUPPORTED_LANGUAGES.map(lang => lang.code),
        fallbackLng: 'en',
        nonExplicitSupportedLngs: true,
        interpolation: {
            escapeValue: false, // React already does escaping
        },
    });

document.documentElement.lang = i18n.resolvedLanguage ?? 'en';
i18n.on('languageChanged', (lng) => {
    document.documentElement.lang = lng;
});
export default i18n;