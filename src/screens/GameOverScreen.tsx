import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Easing,
    Platform,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { t } from '../i18n';
import { Player, ScreenName } from '../types';

const { width } = Dimensions.get('window');

interface GameOverScreenProps {
    players: Player[];
    onNavigate: (screen: ScreenName) => void;
    onPlayAgain: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ players, onNavigate, onPlayAgain }) => {
    const titleAnim = useRef(new Animated.Value(0)).current;
    const crownAnim = useRef(new Animated.Value(0)).current;
    const listAnim = useRef(new Animated.Value(0)).current;
    const buttonAnim = useRef(new Animated.Value(0)).current;
    const bounceAnim = useRef(new Animated.Value(0)).current;

    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    const winner = sortedPlayers[0];

    useEffect(() => {
        Animated.stagger(300, [
            Animated.spring(titleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
            Animated.spring(crownAnim, { toValue: 1, friction: 4, tension: 100, useNativeDriver: true }),
            Animated.spring(listAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
            Animated.spring(buttonAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
        ]).start();

        // Bounce animation for crown
        Animated.loop(
            Animated.sequence([
                Animated.timing(bounceAnim, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(bounceAnim, {
                    toValue: 0,
                    duration: 1000,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const bounceTrans = bounceAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -10],
    });

    return (
        <LinearGradient
            colors={[...Colors.gradientBackground]}
            style={styles.container}
        >
            {/* Confetti emojis */}
            <View style={styles.confettiContainer}>
                {['🎉', '🎊', '✨', '🏆', '⭐', '🎇', '💫', '🥳'].map((emoji, i) => (
                    <Animated.Text
                        key={i}
                        style={[
                            styles.confettiEmoji,
                            {
                                left: `${5 + (i * 12)}%` as any,
                                top: `${5 + (i % 4) * 8}%` as any,
                                opacity: titleAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, 0.4 + (i % 3) * 0.2],
                                }),
                                transform: [{ translateY: bounceTrans }],
                            },
                        ]}
                    >
                        {emoji}
                    </Animated.Text>
                ))}
            </View>

            {/* Title */}
            <Animated.View
                style={[
                    styles.titleContainer,
                    {
                        opacity: titleAnim,
                        transform: [
                            {
                                translateY: titleAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [-30, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                <Text style={styles.gameOverEmoji}>🎊</Text>
                <Text style={styles.gameOverTitle}>{t('game.gameOver')}</Text>
            </Animated.View>

            {/* Winner */}
            <Animated.View
                style={[
                    styles.winnerContainer,
                    {
                        opacity: crownAnim,
                        transform: [
                            {
                                scale: crownAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0.5, 1],
                                }),
                            },
                        ],
                    },
                ]}
            >
                <LinearGradient
                    colors={[...Colors.gradientGold]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.winnerGradient}
                >
                    <View style={styles.winnerInner}>
                        <Animated.Text
                            style={[
                                styles.crownEmoji,
                                { transform: [{ translateY: bounceTrans }] },
                            ]}
                        >
                            👑
                        </Animated.Text>
                        <Text style={styles.winnerAvatar}>{winner.avatar}</Text>
                        <Text style={styles.winnerName}>{winner.name}</Text>
                        <Text style={styles.winnerLabel}>{t('game.winner')}</Text>
                        <View style={styles.winnerScoreBadge}>
                            <Text style={styles.winnerScore}>{winner.score}</Text>
                            <Text style={styles.winnerScoreLabel}>{t('game.points')}</Text>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* All Players Ranking */}
            <Animated.View
                style={[
                    styles.rankingContainer,
                    {
                        opacity: listAnim,
                        transform: [
                            {
                                translateY: listAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [50, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                {sortedPlayers.map((player, index) => (
                    <View key={player.id} style={styles.rankItem}>
                        <View style={styles.rankItemLeft}>
                            <Text style={styles.rankNumber}>
                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                            </Text>
                            <Text style={styles.rankAvatar}>{player.avatar}</Text>
                            <View>
                                <Text style={styles.rankName}>{player.name}</Text>
                                <Text style={styles.rankStats}>
                                    ✓{player.completedCount}  ✕{player.skippedCount}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.rankScore}>{player.score}</Text>
                    </View>
                ))}
            </Animated.View>

            {/* Action Buttons */}
            <Animated.View
                style={[
                    styles.actionButtons,
                    {
                        opacity: buttonAnim,
                        transform: [
                            {
                                translateY: buttonAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [40, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                <TouchableOpacity
                    onPress={onPlayAgain}
                    activeOpacity={0.85}
                    style={styles.playAgainWrapper}
                >
                    <LinearGradient
                        colors={[...Colors.gradientPrimary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.playAgainButton}
                    >
                        <Text style={styles.playAgainIcon}>🔄</Text>
                        <Text style={styles.playAgainText}>{t('game.playAgain')}</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => onNavigate('Home')}
                    activeOpacity={0.8}
                    style={styles.homeButton}
                >
                    <Text style={styles.homeButtonText}>🏠 {t('game.backToHome')}</Text>
                </TouchableOpacity>
            </Animated.View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: Spacing.lg,
    },
    confettiContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 0,
    },
    confettiEmoji: {
        position: 'absolute',
        fontSize: 24,
    },
    titleContainer: {
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    gameOverEmoji: {
        fontSize: 40,
    },
    gameOverTitle: {
        fontSize: FontSize.xxxl,
        fontWeight: '900',
        color: Colors.textPrimary,
        textAlign: 'center',
    },
    winnerContainer: {
        marginBottom: Spacing.lg,
        alignSelf: 'center',
        width: '80%',
        ...Shadow.glow(Colors.accent),
    },
    winnerGradient: {
        borderRadius: BorderRadius.xl,
        padding: 2.5,
    },
    winnerInner: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: BorderRadius.xl - 1,
        paddingVertical: Spacing.xl,
        alignItems: 'center',
    },
    crownEmoji: {
        fontSize: 36,
        marginBottom: Spacing.xs,
    },
    winnerAvatar: {
        fontSize: 56,
        marginBottom: Spacing.xs,
    },
    winnerName: {
        color: Colors.textPrimary,
        fontSize: FontSize.xxl,
        fontWeight: '800',
    },
    winnerLabel: {
        color: Colors.accent,
        fontSize: FontSize.sm,
        fontWeight: '700',
        letterSpacing: 2,
        textTransform: 'uppercase',
        marginTop: Spacing.xs,
    },
    winnerScoreBadge: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginTop: Spacing.sm,
        gap: Spacing.xs,
    },
    winnerScore: {
        color: Colors.accent,
        fontSize: FontSize.xxxl,
        fontWeight: '900',
    },
    winnerScoreLabel: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    rankingContainer: {
        flex: 1,
        gap: Spacing.sm,
    },
    rankItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm + 2,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    rankItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    rankNumber: {
        fontSize: 20,
        width: 28,
        textAlign: 'center',
        color: Colors.textSecondary,
    },
    rankAvatar: {
        fontSize: 24,
    },
    rankName: {
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    rankStats: {
        color: Colors.textMuted,
        fontSize: FontSize.xs,
        marginTop: 2,
    },
    rankScore: {
        color: Colors.accent,
        fontSize: FontSize.xl,
        fontWeight: '800',
    },
    actionButtons: {
        paddingVertical: Spacing.lg,
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
        gap: Spacing.sm,
    },
    playAgainWrapper: {
        ...Shadow.large,
    },
    playAgainButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md + 4,
        borderRadius: BorderRadius.xl,
    },
    playAgainIcon: {
        fontSize: 20,
        marginRight: Spacing.sm,
    },
    playAgainText: {
        color: Colors.white,
        fontSize: FontSize.xl,
        fontWeight: '800',
    },
    homeButton: {
        paddingVertical: Spacing.md,
        alignItems: 'center',
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    homeButtonText: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
});

export default GameOverScreen;
