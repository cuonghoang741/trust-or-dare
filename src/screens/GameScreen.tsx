import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Alert,
    Platform,
    Dimensions,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { t, getCurrentLanguage } from '../i18n';
import { Player, ScreenName, GameState } from '../types';
import { CategoryType, getRandomQuestion } from '../data/questions';
import SpinWheel from '../components/SpinWheel';
import QuestionCard from '../components/QuestionCard';

const { width } = Dimensions.get('window');
const MAX_ROUNDS = 3; // Each player gets MAX_ROUNDS turns

interface GameScreenProps {
    players: Player[];
    category: CategoryType;
    onNavigate: (screen: ScreenName) => void;
    onGameEnd: (players: Player[]) => void;
}

const GameScreen: React.FC<GameScreenProps> = ({
    players: initialPlayers,
    category,
    onNavigate,
    onGameEnd,
}) => {
    const [gameState, setGameState] = useState<GameState>({
        players: initialPlayers,
        currentPlayerIndex: 0,
        category,
        round: 1,
        usedQuestionIds: [],
        isSpinning: false,
        selectedPlayer: null,
        currentQuestion: null,
        currentQuestionType: null,
        gamePhase: 'spinning',
        maxRounds: MAX_ROUNDS,
    });

    const lang = getCurrentLanguage() as 'en' | 'vi';
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;
    const resultAnim = useRef(new Animated.Value(0)).current;
    const turnCounter = useRef(0);

    const totalTurns = gameState.players.length * MAX_ROUNDS;

    const animateTransition = useCallback((callback: () => void) => {
        Animated.sequence([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();

        setTimeout(callback, 200);
    }, [fadeAnim]);

    const handleSpinStart = useCallback(() => {
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch { }
        setGameState(prev => ({ ...prev, isSpinning: true, gamePhase: 'spinning' }));
    }, []);

    const handleSpinComplete = useCallback((selectedIndex: number) => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch { }

        const selectedPlayer = gameState.players[selectedIndex];

        animateTransition(() => {
            setGameState(prev => ({
                ...prev,
                isSpinning: false,
                selectedPlayer,
                currentPlayerIndex: selectedIndex,
                gamePhase: 'choosing',
            }));
        });
    }, [gameState.players, animateTransition]);

    const handleChooseType = useCallback((type: 'trust' | 'dare') => {
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch { }

        const question = getRandomQuestion(gameState.category, type, gameState.usedQuestionIds);
        if (!question) {
            // Reset used questions if all have been used
            const newQuestion = getRandomQuestion(gameState.category, type, []);
            if (!newQuestion) return;

            setGameState(prev => ({
                ...prev,
                currentQuestion: newQuestion.text[lang],
                currentQuestionType: type,
                gamePhase: 'answering',
                usedQuestionIds: [newQuestion.id],
            }));
        } else {
            setGameState(prev => ({
                ...prev,
                currentQuestion: question.text[lang],
                currentQuestionType: type,
                gamePhase: 'answering',
                usedQuestionIds: [...prev.usedQuestionIds, question.id],
            }));
        }
    }, [gameState.category, gameState.usedQuestionIds, lang]);

    const handleComplete = useCallback(() => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch { }

        turnCounter.current += 1;

        setGameState(prev => {
            const updatedPlayers = prev.players.map((p, i) =>
                i === prev.currentPlayerIndex
                    ? { ...p, score: p.score + 10, completedCount: p.completedCount + 1 }
                    : p
            );

            // Check if game is over
            if (turnCounter.current >= totalTurns) {
                setTimeout(() => onGameEnd(updatedPlayers), 500);
                return { ...prev, players: updatedPlayers, gamePhase: 'gameover' };
            }

            return {
                ...prev,
                players: updatedPlayers,
                gamePhase: 'result',
            };
        });

        // Show result animation
        Animated.spring(resultAnim, {
            toValue: 1,
            friction: 6,
            tension: 80,
            useNativeDriver: true,
        }).start();
    }, [totalTurns, onGameEnd]);

    const handleSkip = useCallback(() => {
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch { }

        turnCounter.current += 1;

        setGameState(prev => {
            const updatedPlayers = prev.players.map((p, i) =>
                i === prev.currentPlayerIndex
                    ? { ...p, score: Math.max(0, p.score - 5), skippedCount: p.skippedCount + 1 }
                    : p
            );

            if (turnCounter.current >= totalTurns) {
                setTimeout(() => onGameEnd(updatedPlayers), 500);
                return { ...prev, players: updatedPlayers, gamePhase: 'gameover' };
            }

            return {
                ...prev,
                players: updatedPlayers,
                gamePhase: 'result',
            };
        });

        Animated.spring(resultAnim, {
            toValue: 1,
            friction: 6,
            tension: 80,
            useNativeDriver: true,
        }).start();
    }, [totalTurns, onGameEnd]);

    const handleNextRound = useCallback(() => {
        resultAnim.setValue(0);

        const newRound = Math.floor(turnCounter.current / gameState.players.length) + 1;

        animateTransition(() => {
            setGameState(prev => ({
                ...prev,
                selectedPlayer: null,
                currentQuestion: null,
                currentQuestionType: null,
                gamePhase: 'spinning',
                round: newRound,
            }));
        });
    }, [animateTransition, gameState.players.length]);

    const handleQuit = useCallback(() => {
        Alert.alert(
            t('game.quit'),
            t('game.quitConfirm'),
            [
                { text: t('game.no'), style: 'cancel' },
                { text: t('game.yes'), onPress: () => onNavigate('Home') },
            ]
        );
    }, [onNavigate]);

    const renderSpinPhase = () => (
        <View style={styles.phaseContainer}>
            {/* Round info */}
            <View style={styles.roundInfo}>
                <Text style={styles.roundText}>
                    {t('game.round')} {gameState.round}
                </Text>
                <Text style={styles.turnCounter}>
                    {turnCounter.current + 1} / {totalTurns}
                </Text>
            </View>

            {/* Spin Wheel */}
            <SpinWheel
                players={gameState.players}
                onSpinComplete={handleSpinComplete}
                isSpinning={gameState.isSpinning}
                onSpinStart={handleSpinStart}
                spinLabel={t('game.spin')}
                spinningLabel={t('game.spinning')}
            />

            <Text style={styles.spinHint}>
                {gameState.isSpinning ? t('game.spinning') : t('game.spinToStart')}
            </Text>
        </View>
    );

    const renderChoosingPhase = () => (
        <View style={styles.phaseContainer}>
            {/* Selected player announcement */}
            <View style={styles.selectedPlayerContainer}>
                <Text style={styles.selectedPlayerAvatar}>
                    {gameState.selectedPlayer?.avatar}
                </Text>
                <Text style={styles.selectedPlayerName}>
                    {gameState.selectedPlayer?.name}{t('game.turnOf')}
                </Text>
                <Text style={styles.chooseText}>{t('game.chooseAction')}</Text>
            </View>

            {/* Trust or Dare buttons */}
            <View style={styles.choiceContainer}>
                <TouchableOpacity
                    onPress={() => handleChooseType('trust')}
                    activeOpacity={0.85}
                    style={styles.choiceButtonWrapper}
                >
                    <LinearGradient
                        colors={[...Colors.gradientTrust]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.choiceButton}
                    >
                        <Text style={styles.choiceEmoji}>🛡️</Text>
                        <Text style={styles.choiceButtonText}>{t('game.trust')}</Text>
                        <Text style={styles.choiceSubtext}>+10 {t('game.points')}</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => handleChooseType('dare')}
                    activeOpacity={0.85}
                    style={styles.choiceButtonWrapper}
                >
                    <LinearGradient
                        colors={[...Colors.gradientDare]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.choiceButton}
                    >
                        <Text style={styles.choiceEmoji}>🔥</Text>
                        <Text style={styles.choiceButtonText}>{t('game.dare')}</Text>
                        <Text style={styles.choiceSubtext}>+10 {t('game.points')}</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderAnsweringPhase = () => (
        <ScrollView
            contentContainerStyle={styles.answeringContainer}
            showsVerticalScrollIndicator={false}
        >
            {/* Question Card */}
            {gameState.currentQuestion && gameState.selectedPlayer && gameState.currentQuestionType && (
                <QuestionCard
                    question={gameState.currentQuestion}
                    type={gameState.currentQuestionType}
                    playerName={gameState.selectedPlayer.name}
                    playerAvatar={gameState.selectedPlayer.avatar}
                />
            )}

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
                <TouchableOpacity
                    onPress={handleComplete}
                    activeOpacity={0.85}
                    style={styles.actionButtonWrapper}
                >
                    <LinearGradient
                        colors={[...Colors.gradientTrust]}
                        style={styles.doneButton}
                    >
                        <Text style={styles.actionButtonText}>{t('game.done')}</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleSkip}
                    activeOpacity={0.8}
                    style={styles.skipButton}
                >
                    <Text style={styles.skipButtonText}>{t('game.skip')} (-5)</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );

    const renderResultPhase = () => (
        <Animated.View
            style={[
                styles.resultContainer,
                {
                    opacity: resultAnim,
                    transform: [
                        {
                            scale: resultAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.8, 1],
                            }),
                        },
                    ],
                },
            ]}
        >
            {/* Mini Scoreboard */}
            <Text style={styles.scoresTitle}>📊 {t('game.scores')}</Text>
            <View style={styles.scoresList}>
                {[...gameState.players]
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                        <View key={player.id} style={styles.scoreItem}>
                            <View style={styles.scoreItemLeft}>
                                <Text style={styles.scoreRank}>
                                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                                </Text>
                                <Text style={styles.scoreAvatar}>{player.avatar}</Text>
                                <Text style={styles.scoreName}>{player.name}</Text>
                            </View>
                            <View style={styles.scoreItemRight}>
                                <Text style={styles.scorePoints}>{player.score}</Text>
                                <Text style={styles.scorePointsLabel}>{t('game.points')}</Text>
                            </View>
                        </View>
                    ))}
            </View>

            <TouchableOpacity
                onPress={handleNextRound}
                activeOpacity={0.85}
                style={styles.nextRoundWrapper}
            >
                <LinearGradient
                    colors={[...Colors.gradientPrimary]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.nextRoundButton}
                >
                    <Text style={styles.nextRoundText}>
                        {t('game.nextRound')} →
                    </Text>
                </LinearGradient>
            </TouchableOpacity>
        </Animated.View>
    );

    const renderPhase = () => {
        switch (gameState.gamePhase) {
            case 'spinning':
                return renderSpinPhase();
            case 'choosing':
                return renderChoosingPhase();
            case 'answering':
                return renderAnsweringPhase();
            case 'result':
                return renderResultPhase();
            case 'gameover':
                return (
                    <View style={styles.phaseContainer}>
                        <Text style={styles.gameOverText}>🎊 {t('game.gameOver')}</Text>
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <LinearGradient
            colors={[...Colors.gradientBackground]}
            style={styles.container}
        >
            {/* Top Bar */}
            <View style={styles.topBar}>
                <TouchableOpacity
                    onPress={handleQuit}
                    style={styles.quitButton}
                    activeOpacity={0.7}
                >
                    <Text style={styles.quitButtonText}>✕</Text>
                </TouchableOpacity>

                {/* Mini player scores */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.miniScores}>
                    {gameState.players.map(player => (
                        <View
                            key={player.id}
                            style={[
                                styles.miniScoreItem,
                                gameState.selectedPlayer?.id === player.id && styles.miniScoreItemActive,
                            ]}
                        >
                            <Text style={styles.miniScoreAvatar}>{player.avatar}</Text>
                            <Text style={styles.miniScorePoints}>{player.score}</Text>
                        </View>
                    ))}
                </ScrollView>
            </View>

            {/* Main Content */}
            <Animated.View style={[styles.mainContent, { opacity: fadeAnim }]}>
                {renderPhase()}
            </Animated.View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.sm,
    },
    quitButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    quitButtonText: {
        color: Colors.textSecondary,
        fontSize: 18,
        fontWeight: '600',
    },
    miniScores: {
        flex: 1,
    },
    miniScoreItem: {
        alignItems: 'center',
        marginHorizontal: Spacing.xs,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surface,
        minWidth: 48,
    },
    miniScoreItemActive: {
        backgroundColor: Colors.primaryDark,
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    miniScoreAvatar: {
        fontSize: 16,
    },
    miniScorePoints: {
        color: Colors.textSecondary,
        fontSize: FontSize.xs,
        fontWeight: '700',
    },
    mainContent: {
        flex: 1,
    },
    phaseContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.lg,
    },
    // Spin Phase
    roundInfo: {
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    roundText: {
        color: Colors.textPrimary,
        fontSize: FontSize.xl,
        fontWeight: '800',
    },
    turnCounter: {
        color: Colors.textSecondary,
        fontSize: FontSize.sm,
        fontWeight: '600',
        marginTop: Spacing.xs,
    },
    spinHint: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        fontWeight: '600',
        marginTop: Spacing.lg,
        textAlign: 'center',
    },
    // Choosing Phase
    selectedPlayerContainer: {
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    selectedPlayerAvatar: {
        fontSize: 72,
        marginBottom: Spacing.md,
    },
    selectedPlayerName: {
        color: Colors.textPrimary,
        fontSize: FontSize.xxl,
        fontWeight: '800',
        marginBottom: Spacing.sm,
    },
    chooseText: {
        color: Colors.textSecondary,
        fontSize: FontSize.lg,
        fontWeight: '600',
    },
    choiceContainer: {
        flexDirection: 'row',
        gap: Spacing.md,
        width: '100%',
    },
    choiceButtonWrapper: {
        flex: 1,
        ...Shadow.large,
    },
    choiceButton: {
        paddingVertical: Spacing.xxl,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    choiceEmoji: {
        fontSize: 48,
        marginBottom: Spacing.md,
    },
    choiceButtonText: {
        color: Colors.white,
        fontSize: FontSize.xxl,
        fontWeight: '900',
        letterSpacing: 2,
    },
    choiceSubtext: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: FontSize.sm,
        fontWeight: '600',
        marginTop: Spacing.xs,
    },
    // Answering Phase
    answeringContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingBottom: Spacing.xxl,
    },
    actionButtons: {
        paddingHorizontal: Spacing.xl,
        gap: Spacing.md,
        marginTop: Spacing.lg,
    },
    actionButtonWrapper: {
        ...Shadow.medium,
    },
    doneButton: {
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
    },
    actionButtonText: {
        color: Colors.white,
        fontSize: FontSize.xl,
        fontWeight: '800',
        letterSpacing: 1,
    },
    skipButton: {
        paddingVertical: Spacing.md,
        alignItems: 'center',
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    skipButtonText: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    // Result Phase
    resultContainer: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
    },
    scoresTitle: {
        color: Colors.textPrimary,
        fontSize: FontSize.xxl,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    scoresList: {
        gap: Spacing.sm,
        marginBottom: Spacing.xl,
    },
    scoreItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    scoreItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    scoreRank: {
        fontSize: 20,
        width: 28,
        textAlign: 'center',
    },
    scoreAvatar: {
        fontSize: 24,
    },
    scoreName: {
        color: Colors.textPrimary,
        fontSize: FontSize.lg,
        fontWeight: '600',
    },
    scoreItemRight: {
        alignItems: 'flex-end',
    },
    scorePoints: {
        color: Colors.accent,
        fontSize: FontSize.xl,
        fontWeight: '800',
    },
    scorePointsLabel: {
        color: Colors.textMuted,
        fontSize: FontSize.xs,
    },
    nextRoundWrapper: {
        ...Shadow.large,
    },
    nextRoundButton: {
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
    },
    nextRoundText: {
        color: Colors.white,
        fontSize: FontSize.xl,
        fontWeight: '800',
        letterSpacing: 1,
    },
    gameOverText: {
        color: Colors.textPrimary,
        fontSize: FontSize.xxxl,
        fontWeight: '900',
        textAlign: 'center',
    },
});

export default GameScreen;
