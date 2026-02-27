import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    ScrollView,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { t } from '../i18n';
import { ScreenName } from '../types';

interface HowToPlayScreenProps {
    onNavigate: (screen: ScreenName) => void;
}

const STEP_ICONS = ['👥', '🎯', '🎰', '🤔', '✅', '🏆'];

const HowToPlayScreen: React.FC<HowToPlayScreenProps> = ({ onNavigate }) => {
    const anims = useRef(
        Array.from({ length: 6 }, () => new Animated.Value(0))
    ).current;

    useEffect(() => {
        Animated.stagger(150,
            anims.map(anim =>
                Animated.spring(anim, {
                    toValue: 1,
                    friction: 6,
                    tension: 60,
                    useNativeDriver: true,
                })
            )
        ).start();
    }, []);

    const steps = t('howToPlay.steps') as unknown as string[];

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
                <Text style={styles.headerTitle}>{t('howToPlay.title')}</Text>
                <View style={styles.backButton} />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Steps */}
                {steps.map((step: string, index: number) => (
                    <Animated.View
                        key={index}
                        style={[
                            styles.stepCard,
                            {
                                opacity: anims[index],
                                transform: [
                                    {
                                        translateX: anims[index].interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [index % 2 === 0 ? -60 : 60, 0],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    >
                        <View style={styles.stepNumberContainer}>
                            <LinearGradient
                                colors={[...Colors.gradientPrimary]}
                                style={styles.stepNumberGradient}
                            >
                                <Text style={styles.stepIcon}>{STEP_ICONS[index]}</Text>
                            </LinearGradient>
                            {index < steps.length - 1 && <View style={styles.stepLine} />}
                        </View>
                        <View style={styles.stepContent}>
                            <Text style={styles.stepNumber}>
                                {getCurrentLanguage() === 'vi' ? `Bước ${index + 1}` : `Step ${index + 1}`}
                            </Text>
                            <Text style={styles.stepText}>{step}</Text>
                        </View>
                    </Animated.View>
                ))}

                {/* Tips section */}
                <View style={styles.tipsSection}>
                    <LinearGradient
                        colors={[...Colors.gradientSecondary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.tipsBorder}
                    >
                        <View style={styles.tipsInner}>
                            <Text style={styles.tipsIcon}>💡</Text>
                            <Text style={styles.tipsTitle}>Pro Tips</Text>
                            <Text style={styles.tipsText}>
                                {getCurrentLanguage() === 'vi'
                                    ? '• Hoàn thành thử thách: +10 điểm\n• Bỏ qua thử thách: -5 điểm\n• Càng chơi càng vui, hãy thử những câu hỏi khó nhé!'
                                    : '• Complete a challenge: +10 points\n• Skip a challenge: -5 points\n• The more you play, the more fun it gets!'}
                            </Text>
                        </View>
                    </LinearGradient>
                </View>
            </ScrollView>
        </LinearGradient>
    );
};

const getCurrentLanguage = () => {
    const { getCurrentLanguage: getLang } = require('../i18n');
    return getLang();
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
        marginBottom: Spacing.xl,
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
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
    },
    stepCard: {
        flexDirection: 'row',
        marginBottom: Spacing.sm,
    },
    stepNumberContainer: {
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    stepNumberGradient: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepIcon: {
        fontSize: 22,
    },
    stepLine: {
        width: 2,
        flex: 1,
        backgroundColor: Colors.primary,
        opacity: 0.3,
        marginVertical: Spacing.xs,
    },
    stepContent: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    stepNumber: {
        color: Colors.primary,
        fontSize: FontSize.xs,
        fontWeight: '700',
        letterSpacing: 1,
        textTransform: 'uppercase',
        marginBottom: Spacing.xs,
    },
    stepText: {
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '500',
        lineHeight: 22,
    },
    tipsSection: {
        marginTop: Spacing.xl,
    },
    tipsBorder: {
        borderRadius: BorderRadius.xl,
        padding: 2,
    },
    tipsInner: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: BorderRadius.xl - 1,
        padding: Spacing.xl,
        alignItems: 'center',
    },
    tipsIcon: {
        fontSize: 36,
        marginBottom: Spacing.sm,
    },
    tipsTitle: {
        color: Colors.textPrimary,
        fontSize: FontSize.xl,
        fontWeight: '800',
        marginBottom: Spacing.md,
    },
    tipsText: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        lineHeight: 24,
        textAlign: 'left',
        width: '100%',
    },
});

export default HowToPlayScreen;
