import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, BorderRadius } from '../constants/theme';
import { t, setLanguage, getCurrentLanguage, SUPPORTED_LANGUAGES } from '../i18n';
import { ScreenName } from '../types';

interface SettingsScreenProps {
    onNavigate: (screen: ScreenName) => void;
    onLanguageChange: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onNavigate, onLanguageChange }) => {
    const [currentLang, setCurrentLang] = useState(getCurrentLanguage());

    const handleSelectLanguage = async (code: string) => {
        await setLanguage(code);
        setCurrentLang(code);
        onLanguageChange();
    };

    return (
        <LinearGradient
            colors={[...Colors.gradientBackground]}
            style={styles.container}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => onNavigate('Home')}
                    style={styles.backButton}
                    activeOpacity={0.7}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('settings.title')}</Text>
                <View style={styles.backButton} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Language Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🌐 {t('settings.language')}</Text>
                    <View style={styles.languageGrid}>
                        {SUPPORTED_LANGUAGES.map(lang => {
                            const isSelected = currentLang === lang.code;
                            return (
                                <TouchableOpacity
                                    key={lang.code}
                                    onPress={() => handleSelectLanguage(lang.code)}
                                    activeOpacity={0.8}
                                    style={[
                                        styles.languageCard,
                                        isSelected && styles.languageCardSelected,
                                    ]}
                                >
                                    {isSelected && (
                                        <LinearGradient
                                            colors={[...Colors.gradientPrimary]}
                                            style={StyleSheet.absoluteFill}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        />
                                    )}
                                    <Text style={styles.languageFlag}>{lang.flag}</Text>
                                    <Text
                                        style={[
                                            styles.languageLabel,
                                            isSelected && styles.languageLabelSelected,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {lang.label}
                                    </Text>
                                    {isSelected && (
                                        <View style={styles.checkBadge}>
                                            <Text style={styles.checkBadgeText}>✓</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>



                {/* About */}
                <View style={styles.aboutSection}>
                    <Text style={styles.aboutEmoji}>🎰</Text>
                    <Text style={styles.aboutTitle}>Trust or Dare</Text>
                    <Text style={styles.aboutVersion}>{t('settings.version')} 1.0.0</Text>
                    <Text style={styles.aboutDesc}>Made with 💜</Text>
                </View>
            </ScrollView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButtonText: {
        color: Colors.textPrimary,
        fontSize: 22,
        fontWeight: '600',
    },
    headerTitle: {
        color: Colors.textPrimary,
        fontSize: FontSize.xxl,
        fontWeight: '800',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
    },
    section: {
        marginBottom: Spacing.xl,
    },
    sectionTitle: {
        color: Colors.textPrimary,
        fontSize: FontSize.lg,
        fontWeight: '700',
        marginBottom: Spacing.md,
    },
    languageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    languageCard: {
        width: '48%',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        overflow: 'hidden',
        position: 'relative',
    },
    languageCardSelected: {
        borderColor: Colors.primary,
    },
    languageFlag: {
        fontSize: 22,
        marginRight: Spacing.sm,
    },
    languageLabel: {
        color: Colors.textSecondary,
        fontSize: FontSize.sm,
        fontWeight: '600',
        flex: 1,
    },
    languageLabelSelected: {
        color: Colors.white,
        fontWeight: '700',
    },
    checkBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: Colors.success,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkBadgeText: {
        color: Colors.white,
        fontSize: 11,
        fontWeight: '800',
    },

    aboutSection: {
        alignItems: 'center',
        paddingVertical: Spacing.xl,
    },
    aboutEmoji: {
        fontSize: 40,
        marginBottom: Spacing.sm,
    },
    aboutTitle: {
        color: Colors.textPrimary,
        fontSize: FontSize.xl,
        fontWeight: '800',
    },
    aboutVersion: {
        color: Colors.textMuted,
        fontSize: FontSize.sm,
        marginTop: Spacing.xs,
    },
    aboutDesc: {
        color: Colors.textMuted,
        fontSize: FontSize.sm,
        marginTop: Spacing.xs,
    },
});

export default SettingsScreen;
