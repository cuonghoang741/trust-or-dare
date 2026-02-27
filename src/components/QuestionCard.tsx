import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Easing,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../constants/theme';

const { width } = Dimensions.get('window');

interface QuestionCardProps {
    question: string;
    type: 'trust' | 'dare';
    playerName: string;
    playerAvatar: string;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, type, playerName, playerAvatar }) => {
    const scaleAnim = useRef(new Animated.Value(0)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Entry animation
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 6,
                tension: 80,
                useNativeDriver: true,
            }),
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 600,
                easing: Easing.out(Easing.back(1.5)),
                useNativeDriver: true,
            }),
        ]).start();

        // Glow loop
        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: false,
                }),
                Animated.timing(glowAnim, {
                    toValue: 0,
                    duration: 1500,
                    useNativeDriver: false,
                }),
            ])
        ).start();
    }, [question]);

    const isTrust = type === 'trust';
    const gradient = isTrust ? Colors.gradientTrust : Colors.gradientDare;
    const icon = isTrust ? '🛡️' : '🔥';
    const label = isTrust ? 'TRUST' : 'DARE';

    const rotateInterpolation = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['-5deg', '0deg'],
    });

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    transform: [
                        { scale: scaleAnim },
                        { rotate: rotateInterpolation },
                    ],
                },
            ]}
        >
            <LinearGradient
                colors={[...gradient]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientBorder}
            >
                <View style={styles.innerCard}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={[styles.typeBadge, { backgroundColor: isTrust ? Colors.trust : Colors.dare }]}>
                            <Text style={styles.typeBadgeIcon}>{icon}</Text>
                            <Text style={styles.typeBadgeText}>{label}</Text>
                        </View>
                    </View>

                    {/* Player info */}
                    <View style={styles.playerInfo}>
                        <Text style={styles.playerAvatar}>{playerAvatar}</Text>
                        <Text style={styles.playerName}>{playerName}</Text>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={[styles.dividerLine, { backgroundColor: isTrust ? Colors.trust : Colors.dare }]} />
                        <Text style={styles.dividerIcon}>{isTrust ? '💬' : '⚡'}</Text>
                        <View style={[styles.dividerLine, { backgroundColor: isTrust ? Colors.trust : Colors.dare }]} />
                    </View>

                    {/* Question */}
                    <Text style={styles.questionText}>{question}</Text>

                    {/* Decorative elements */}
                    <View style={styles.decorativeCornerTL}>
                        <Text style={styles.decorativeText}>✦</Text>
                    </View>
                    <View style={styles.decorativeCornerBR}>
                        <Text style={styles.decorativeText}>✦</Text>
                    </View>
                </View>
            </LinearGradient>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: width - 48,
        alignSelf: 'center',
        marginVertical: Spacing.md,
    },
    gradientBorder: {
        borderRadius: BorderRadius.xl,
        padding: 2.5,
        ...Shadow.large,
    },
    innerCard: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: BorderRadius.xl - 1,
        padding: Spacing.xl,
        alignItems: 'center',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.round,
    },
    typeBadgeIcon: {
        fontSize: 18,
        marginRight: Spacing.xs,
    },
    typeBadgeText: {
        color: Colors.white,
        fontSize: FontSize.md,
        fontWeight: '800',
        letterSpacing: 2,
    },
    playerInfo: {
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    playerAvatar: {
        fontSize: 40,
        marginBottom: Spacing.xs,
    },
    playerName: {
        color: Colors.textPrimary,
        fontSize: FontSize.lg,
        fontWeight: '700',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.md,
        width: '100%',
    },
    dividerLine: {
        flex: 1,
        height: 1,
        opacity: 0.3,
    },
    dividerIcon: {
        fontSize: 20,
        marginHorizontal: Spacing.md,
    },
    questionText: {
        color: Colors.textPrimary,
        fontSize: FontSize.xl,
        fontWeight: '600',
        textAlign: 'center',
        lineHeight: 30,
        paddingHorizontal: Spacing.sm,
    },
    decorativeCornerTL: {
        position: 'absolute',
        top: 12,
        left: 12,
        opacity: 0.15,
    },
    decorativeCornerBR: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        opacity: 0.15,
    },
    decorativeText: {
        color: Colors.accent,
        fontSize: 20,
    },
});

export default QuestionCard;
