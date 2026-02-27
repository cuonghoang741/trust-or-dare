import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Easing,
    StatusBar,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { t } from '../i18n';
import { ScreenName } from '../types';

const { width, height } = Dimensions.get('window');

interface HomeScreenProps {
    onNavigate: (screen: ScreenName) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
    const titleAnim = useRef(new Animated.Value(0)).current;
    const subtitleAnim = useRef(new Animated.Value(0)).current;
    const buttonAnim = useRef(new Animated.Value(0)).current;
    const floatAnim = useRef(new Animated.Value(0)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const sparkleAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Entrance animations
        Animated.stagger(200, [
            Animated.spring(titleAnim, {
                toValue: 1,
                friction: 6,
                tension: 60,
                useNativeDriver: true,
            }),
            Animated.spring(subtitleAnim, {
                toValue: 1,
                friction: 6,
                tension: 60,
                useNativeDriver: true,
            }),
            Animated.spring(buttonAnim, {
                toValue: 1,
                friction: 6,
                tension: 60,
                useNativeDriver: true,
            }),
        ]).start();

        // Float animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: 2000,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: 2000,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Rotate animation
        Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 8000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();

        // Sparkle animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(sparkleAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true,
                }),
                Animated.timing(sparkleAnim, {
                    toValue: 0.3,
                    duration: 1500,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const floatTranslate = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -15],
    });

    const rotateInterpolation = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <LinearGradient
            colors={[...Colors.gradientBackground]}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" />

            {/* Decorative background elements */}
            <Animated.View
                style={[
                    styles.bgOrb1,
                    {
                        transform: [{ rotate: rotateInterpolation }],
                        opacity: sparkleAnim,
                    },
                ]}
            />
            <Animated.View
                style={[
                    styles.bgOrb2,
                    {
                        transform: [{ rotate: rotateInterpolation }],
                        opacity: sparkleAnim,
                    },
                ]}
            />

            {/* Floating emoji decorations */}
            <View style={styles.floatingEmojis}>
                {['🎯', '🔥', '💫', '🎲', '⚡', '✨'].map((emoji, i) => (
                    <Animated.Text
                        key={i}
                        style={[
                            styles.floatingEmoji,
                            {
                                left: `${15 + (i * 15)}%` as any,
                                top: `${10 + (i % 3) * 20}%` as any,
                                opacity: sparkleAnim,
                                transform: [
                                    { translateY: floatTranslate },
                                    { scale: 0.8 + (i % 3) * 0.2 },
                                ],
                            },
                        ]}
                    >
                        {emoji}
                    </Animated.Text>
                ))}
            </View>

            {/* Main Content */}
            <View style={styles.content}>
                {/* Logo/Title Area */}
                <Animated.View
                    style={[
                        styles.titleContainer,
                        {
                            opacity: titleAnim,
                            transform: [
                                {
                                    translateY: titleAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [50, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    <Animated.View
                        style={[
                            styles.logoContainer,
                            { transform: [{ translateY: floatTranslate }] },
                        ]}
                    >
                        <Text style={styles.logoEmoji}>🎰</Text>
                    </Animated.View>

                    <Text style={styles.title}>{t('home.title')}</Text>

                    <Animated.View style={{ opacity: subtitleAnim }}>
                        <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
                    </Animated.View>
                </Animated.View>

                {/* Buttons */}
                <Animated.View
                    style={[
                        styles.buttonsContainer,
                        {
                            opacity: buttonAnim,
                            transform: [
                                {
                                    translateY: buttonAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [80, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    {/* Play Button */}
                    <TouchableOpacity
                        onPress={() => onNavigate('Setup')}
                        activeOpacity={0.85}
                        style={styles.playButtonWrapper}
                    >
                        <LinearGradient
                            colors={[...Colors.gradientPrimary]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.playButton}
                        >
                            <Text style={styles.playButtonIcon}>🎮</Text>
                            <Text style={styles.playButtonText}>{t('home.play')}</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Secondary buttons */}
                    <View style={styles.secondaryRow}>
                        <TouchableOpacity
                            onPress={() => onNavigate('HowToPlay')}
                            activeOpacity={0.8}
                            style={styles.secondaryButton}
                        >
                            <Text style={styles.secondaryButtonIcon}>📖</Text>
                            <Text style={styles.secondaryButtonText}>{t('home.howToPlay')}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => onNavigate('Settings')}
                            activeOpacity={0.8}
                            style={styles.secondaryButton}
                        >
                            <Text style={styles.secondaryButtonIcon}>⚙️</Text>
                            <Text style={styles.secondaryButtonText}>{t('home.settings')}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>

            {/* Bottom decorative wave */}
            <View style={styles.bottomDecoration}>
                <Text style={styles.versionText}>v1.0.0</Text>
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    bgOrb1: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: Colors.primary,
        opacity: 0.08,
        top: -50,
        right: -100,
    },
    bgOrb2: {
        position: 'absolute',
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: Colors.secondary,
        opacity: 0.06,
        bottom: 100,
        left: -80,
    },
    floatingEmojis: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 0,
    },
    floatingEmoji: {
        position: 'absolute',
        fontSize: 24,
        opacity: 0.3,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        zIndex: 1,
    },
    titleContainer: {
        alignItems: 'center',
        marginBottom: Spacing.xxxl,
    },
    logoContainer: {
        marginBottom: Spacing.lg,
    },
    logoEmoji: {
        fontSize: 80,
    },
    title: {
        fontSize: FontSize.display,
        fontWeight: '900',
        color: Colors.textPrimary,
        textAlign: 'center',
        letterSpacing: -1,
        textShadowColor: Colors.primary,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 20,
    },
    subtitle: {
        fontSize: FontSize.lg,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: Spacing.sm,
        letterSpacing: 1,
    },
    buttonsContainer: {
        width: '100%',
        alignItems: 'center',
    },
    playButtonWrapper: {
        width: '100%',
        marginBottom: Spacing.lg,
        ...Shadow.large,
    },
    playButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.xl,
    },
    playButtonIcon: {
        fontSize: 24,
        marginRight: Spacing.sm,
    },
    playButtonText: {
        color: Colors.white,
        fontSize: FontSize.xxl,
        fontWeight: '800',
        letterSpacing: 2,
    },
    secondaryRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: Spacing.md,
    },
    secondaryButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    secondaryButtonIcon: {
        fontSize: 18,
        marginRight: Spacing.sm,
    },
    secondaryButtonText: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    bottomDecoration: {
        paddingBottom: Spacing.xxl,
        alignItems: 'center',
    },
    versionText: {
        color: Colors.textMuted,
        fontSize: FontSize.xs,
    },
});

export default HomeScreen;
