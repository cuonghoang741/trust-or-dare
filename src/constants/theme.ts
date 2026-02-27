export const Colors = {
    // Primary
    primary: '#6C5CE7',
    primaryLight: '#A29BFE',
    primaryDark: '#5A4BD1',

    // Secondary
    secondary: '#FD79A8',
    secondaryLight: '#FDCB9E',
    secondaryDark: '#E84393',

    // Trust colors
    trust: '#00B894',
    trustLight: '#55EFC4',
    trustDark: '#00A085',

    // Dare colors
    dare: '#FF6B6B',
    dareLight: '#FF9F9F',
    dareDark: '#EE5A24',

    // Backgrounds
    background: '#0D0B1E',
    backgroundLight: '#1A1831',
    backgroundCard: '#252347',
    backgroundCardLight: '#2D2B4E',

    // Surface
    surface: '#1E1C38',
    surfaceLight: '#2A2850',

    // Text
    textPrimary: '#FFFFFF',
    textSecondary: '#B8B5D4',
    textMuted: '#6C6892',

    // Accents
    accent: '#FDCB6E',
    accentGreen: '#00B894',
    accentPink: '#E84393',
    accentBlue: '#74B9FF',
    accentOrange: '#F39C12',

    // Status
    success: '#00B894',
    error: '#FF6B6B',
    warning: '#FDCB6E',
    info: '#74B9FF',

    // Misc
    white: '#FFFFFF',
    black: '#000000',
    overlay: 'rgba(0, 0, 0, 0.6)',
    transparent: 'transparent',

    // Gradient combos
    gradientPrimary: ['#6C5CE7', '#A29BFE'] as const,
    gradientSecondary: ['#FD79A8', '#FDCB9E'] as const,
    gradientTrust: ['#00B894', '#55EFC4'] as const,
    gradientDare: ['#FF6B6B', '#FD79A8'] as const,
    gradientBackground: ['#0D0B1E', '#1A1831', '#252347'] as const,
    gradientGold: ['#F39C12', '#FDCB6E'] as const,
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
};

export const FontSize = {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 48,
};

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    round: 9999,
};

export const Shadow = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 3,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    large: {
        shadowColor: '#6C5CE7',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 12,
    },
    glow: (color: string) => ({
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 8,
    }),
};

export const WHEEL_COLORS = [
    '#6C5CE7', '#FD79A8', '#00B894', '#FDCB6E',
    '#74B9FF', '#E84393', '#55EFC4', '#F39C12',
    '#A29BFE', '#FF6B6B', '#00CEC9', '#FF9F43',
];

export const CATEGORY_ICONS: Record<string, string> = {
    classic: '🎯',
    party: '🎉',
    couples: '💕',
    extreme: '🔥',
    kids: '🧒',
};

export const PLAYER_AVATARS = [
    '😎', '🤩', '😈', '🥳', '🤪', '😜', '🦊', '🐱',
    '🦁', '🐯', '🐼', '🐨', '🐸', '🦄', '🐙', '🦋',
];
