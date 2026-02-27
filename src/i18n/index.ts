import { I18n } from 'i18n-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import en from './locales/en';
import vi from './locales/vi';
import ja from './locales/ja';
import ko from './locales/ko';
import zh from './locales/zh';
import es from './locales/es';
import fr from './locales/fr';
import pt from './locales/pt';
import th from './locales/th';
import id from './locales/id';

const i18n = new I18n({
    en,
    vi,
    ja,
    ko,
    zh,
    es,
    fr,
    pt,
    th,
    id,
});

i18n.defaultLocale = 'en';
i18n.enableFallback = true;

// Supported language codes
export const SUPPORTED_LANGUAGES = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'ja', label: '日本語', flag: '🇯🇵' },
    { code: 'ko', label: '한국어', flag: '🇰🇷' },
    { code: 'zh', label: '中文', flag: '🇨🇳' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
    { code: 'th', label: 'ไทย', flag: '🇹🇭' },
    { code: 'id', label: 'Indonesia', flag: '🇮🇩' },
] as const;

const SUPPORTED_CODES = SUPPORTED_LANGUAGES.map(l => l.code);

// Get device locale and match to supported
const deviceLocale = Localization.getLocales()[0]?.languageCode || 'en';
i18n.locale = SUPPORTED_CODES.includes(deviceLocale as any) ? deviceLocale : 'en';

const LANGUAGE_KEY = '@trust_or_dare_language';

export const loadSavedLanguage = async () => {
    try {
        const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
        if (savedLang && SUPPORTED_CODES.includes(savedLang as any)) {
            i18n.locale = savedLang;
        }
    } catch (error) {
        console.log('Error loading language:', error);
    }
};

export const setLanguage = async (lang: string) => {
    i18n.locale = lang;
    try {
        await AsyncStorage.setItem(LANGUAGE_KEY, lang);
    } catch (error) {
        console.log('Error saving language:', error);
    }
};

export const getCurrentLanguage = () => i18n.locale;

export const t = (scope: string, options?: any) => i18n.t(scope, options);

export default i18n;
