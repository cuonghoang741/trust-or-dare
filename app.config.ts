import { ExpoConfig, ConfigContext } from 'expo/config';

const IS_DEV = process.env.APP_VARIANT === 'development';
const IS_PREVIEW = process.env.APP_VARIANT === 'preview';

const getBundleId = () => {
    if (IS_DEV) return 'com.nb.trustordare.dev';
    if (IS_PREVIEW) return 'com.nb.trustordare.preview';
    return 'com.nb.trustordare';
};

const getAppName = () => {
    if (IS_DEV) return 'Trust or Dare (Dev)';
    if (IS_PREVIEW) return 'Trust or Dare (Preview)';
    return 'Trust or Dare';
};

export default ({ config }: ConfigContext): ExpoConfig => ({
    ...config,
    name: getAppName(),
    slug: 'trust-or-dare',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    splash: {
        image: './assets/splash-icon.png',
        resizeMode: 'contain',
        backgroundColor: '#0D0B1E',
    },
    ios: {
        supportsTablet: true,
        bundleIdentifier: getBundleId(),
        buildNumber: '1',
        infoPlist: {
            CFBundleAllowMixedLocalizations: true,
        },
    },
    android: {
        adaptiveIcon: {
            backgroundColor: '#0D0B1E',
            foregroundImage: './assets/android-icon-foreground.png',
            backgroundImage: './assets/android-icon-background.png',
            monochromeImage: './assets/android-icon-monochrome.png',
        },
        package: getBundleId(),
        versionCode: 1,
    },
    web: {
        favicon: './assets/favicon.png',
    },
    plugins: ['expo-localization'],
    developmentClient: {
        silentLaunch: true,
    },
    extra: {
        eas: {
            projectId: process.env.EAS_PROJECT_ID ?? '',
        },
    },
    owner: process.env.EXPO_OWNER ?? undefined,
    runtimeVersion: {
        policy: 'appVersion',
    },
    updates: {
        url: `https://u.expo.dev/${process.env.EAS_PROJECT_ID ?? ''}`,
    },
});
