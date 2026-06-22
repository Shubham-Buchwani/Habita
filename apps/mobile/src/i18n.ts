import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import enTranslation from './locales/en.json';
import hiTranslation from './locales/hi.json';

const resources = {
  en: { translation: enTranslation },
  hi: { translation: hiTranslation }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Fallback synchronously
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

// Load saved language asynchronously
AsyncStorage.getItem('user-language').then((savedLanguage) => {
  if (savedLanguage) {
    i18n.changeLanguage(savedLanguage);
  }
}).catch((e) => {
  console.error('Failed to load language', e);
});

export default i18n;
