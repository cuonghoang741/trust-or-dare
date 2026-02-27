import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    FlatList,
    Animated,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Dimensions,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, Spacing, BorderRadius, Shadow, PLAYER_AVATARS, CATEGORY_ICONS } from '../constants/theme';
import { t } from '../i18n';
import { Player, ScreenName } from '../types';
import { CategoryType } from '../data/questions';

const { width } = Dimensions.get('window');

interface SetupScreenProps {
    onNavigate: (screen: ScreenName) => void;
    onStartGame: (players: Player[], category: CategoryType) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onNavigate, onStartGame }) => {
    const [players, setPlayers] = useState<Player[]>([]);
    const [playerName, setPlayerName] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<CategoryType>('classic');
    const containerAnim = useRef(new Animated.Value(0)).current;
    const inputRef = useRef<TextInput>(null);

    useEffect(() => {
        Animated.spring(containerAnim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        }).start();
    }, []);

    const addPlayer = () => {
        const name = playerName.trim();
        if (!name) return;
        if (players.length >= 12) {
            Alert.alert('', 'Maximum 12 players allowed');
            return;
        }

        const newPlayer: Player = {
            id: Date.now().toString(),
            name: name,
            avatar: PLAYER_AVATARS[players.length % PLAYER_AVATARS.length],
            score: 0,
            completedCount: 0,
            skippedCount: 0,
        };

        setPlayers(prev => [...prev, newPlayer]);
        setPlayerName('');
        inputRef.current?.focus();
    };

    const removePlayer = (id: string) => {
        setPlayers(prev => prev.filter(p => p.id !== id));
    };

    const startGame = () => {
        if (players.length < 2) {
            Alert.alert('', t('setup.minPlayers'));
            return;
        }
        onStartGame(players, selectedCategory);
    };

    const categories: CategoryType[] = ['classic', 'party', 'couples', 'extreme', 'kids'];

    const renderPlayerItem = ({ item, index }: { item: Player; index: number }) => {
        return (
            <Animated.View style={[styles.playerItem]}>
                <View style={styles.playerItemLeft}>
                    <Text style={styles.playerAvatar}>{item.avatar}</Text>
                    <Text style={styles.playerItemName}>{item.name}</Text>
                </View>
                <TouchableOpacity
                    onPress={() => removePlayer(item.id)}
                    style={styles.removeButton}
                    activeOpacity={0.7}
                >
                    <Text style={styles.removeButtonText}>✕</Text>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    return (
        <LinearGradient
            colors={[...Colors.gradientBackground]}
            style={styles.container}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <Animated.View
                    style={[
                        styles.content,
                        {
                            opacity: containerAnim,
                            transform: [
                                {
                                    translateY: containerAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [30, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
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
                        <Text style={styles.headerTitle}>{t('setup.title')}</Text>
                        <View style={styles.backButton} />
                    </View>

                    <ScrollView
                        style={styles.scrollContainer}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Add Player Section */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>👥 {t('setup.addPlayer')}</Text>
                            <View style={styles.inputRow}>
                                <TextInput
                                    ref={inputRef}
                                    style={styles.input}
                                    placeholder={t('setup.playerName')}
                                    placeholderTextColor={Colors.textMuted}
                                    value={playerName}
                                    onChangeText={setPlayerName}
                                    onSubmitEditing={addPlayer}
                                    returnKeyType="done"
                                    maxLength={15}
                                />
                                <TouchableOpacity
                                    onPress={addPlayer}
                                    activeOpacity={0.85}
                                    style={styles.addButtonWrapper}
                                >
                                    <LinearGradient
                                        colors={[...Colors.gradientPrimary]}
                                        style={styles.addButton}
                                    >
                                        <Text style={styles.addButtonText}>+</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Players List */}
                        {players.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionSubtitle}>
                                    {t('setup.player')}: {players.length}/12
                                </Text>
                                <FlatList
                                    data={players}
                                    renderItem={renderPlayerItem}
                                    keyExtractor={item => item.id}
                                    scrollEnabled={false}
                                    contentContainerStyle={styles.playersList}
                                />
                            </View>
                        )}

                        {/* Category Selection */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>🎯 {t('setup.category')}</Text>
                            <View style={styles.categoriesGrid}>
                                {categories.map(cat => {
                                    const isSelected = selectedCategory === cat;
                                    return (
                                        <TouchableOpacity
                                            key={cat}
                                            onPress={() => setSelectedCategory(cat)}
                                            activeOpacity={0.8}
                                            style={[
                                                styles.categoryCard,
                                                isSelected && styles.categoryCardSelected,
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
                                            <Text style={styles.categoryIcon}>{CATEGORY_ICONS[cat]}</Text>
                                            <Text
                                                style={[
                                                    styles.categoryText,
                                                    isSelected && styles.categoryTextSelected,
                                                ]}
                                            >
                                                {t(`setup.categories.${cat}`)}
                                            </Text>
                                            {isSelected && (
                                                <View style={styles.checkMark}>
                                                    <Text style={styles.checkMarkText}>✓</Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    </ScrollView>

                    {/* Start Button */}
                    <View style={styles.startButtonContainer}>
                        <TouchableOpacity
                            onPress={startGame}
                            activeOpacity={0.85}
                            disabled={players.length < 2}
                            style={[
                                styles.startButtonWrapper,
                                players.length < 2 && styles.startButtonDisabled,
                            ]}
                        >
                            <LinearGradient
                                colors={players.length >= 2 ? [...Colors.gradientPrimary] : ['#444', '#333']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.startButton}
                            >
                                <Text style={styles.startButtonIcon}>🚀</Text>
                                <Text style={styles.startButtonText}>
                                    {players.length < 2 ? t('setup.minPlayers') : t('setup.startGame')}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    content: {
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
    scrollContainer: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xl,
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
    sectionSubtitle: {
        color: Colors.textSecondary,
        fontSize: FontSize.sm,
        fontWeight: '600',
        marginBottom: Spacing.sm,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        color: Colors.textPrimary,
        fontSize: FontSize.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    addButtonWrapper: {
        ...Shadow.small,
    },
    addButton: {
        width: 52,
        height: 52,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addButtonText: {
        color: Colors.white,
        fontSize: 28,
        fontWeight: '600',
    },
    playersList: {
        gap: Spacing.sm,
    },
    playerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm + 2,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    playerItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    playerAvatar: {
        fontSize: 24,
    },
    playerItemName: {
        color: Colors.textPrimary,
        fontSize: FontSize.lg,
        fontWeight: '600',
    },
    removeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,107,107,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeButtonText: {
        color: Colors.error,
        fontSize: 14,
        fontWeight: '700',
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    categoryCard: {
        width: (width - Spacing.lg * 2 - Spacing.sm * 2) / 3,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        overflow: 'hidden',
        position: 'relative',
    },
    categoryCardSelected: {
        borderColor: Colors.primary,
        ...Shadow.glow(Colors.primary),
    },
    categoryIcon: {
        fontSize: 28,
        marginBottom: Spacing.xs,
    },
    categoryText: {
        color: Colors.textSecondary,
        fontSize: FontSize.xs,
        fontWeight: '600',
    },
    categoryTextSelected: {
        color: Colors.white,
        fontWeight: '700',
    },
    checkMark: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: Colors.success,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkMarkText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: '800',
    },
    startButtonContainer: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
        paddingTop: Spacing.sm,
    },
    startButtonWrapper: {
        ...Shadow.large,
    },
    startButtonDisabled: {
        opacity: 0.5,
    },
    startButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.xl,
    },
    startButtonIcon: {
        fontSize: 22,
        marginRight: Spacing.sm,
    },
    startButtonText: {
        color: Colors.white,
        fontSize: FontSize.xl,
        fontWeight: '800',
        letterSpacing: 1,
    },
});

export default SetupScreen;
