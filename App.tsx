import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { loadSavedLanguage } from './src/i18n';
import { ScreenName, Player } from './src/types';
import { CategoryType } from './src/data/questions';
import HomeScreen from './src/screens/HomeScreen';
import SetupScreen from './src/screens/SetupScreen';
import GameScreen from './src/screens/GameScreen';
import GameOverScreen from './src/screens/GameOverScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HowToPlayScreen from './src/screens/HowToPlayScreen';
import { Colors } from './src/constants/theme';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Home');
  const [gamePlayers, setGamePlayers] = useState<Player[]>([]);
  const [gameCategory, setGameCategory] = useState<CategoryType>('classic');
  const [finalPlayers, setFinalPlayers] = useState<Player[]>([]);
  const [, setForceUpdate] = useState(0);

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const handleNavigate = useCallback((screen: ScreenName) => {
    setCurrentScreen(screen);
  }, []);

  const handleStartGame = useCallback((players: Player[], category: CategoryType) => {
    setGamePlayers(players);
    setGameCategory(category);
    setCurrentScreen('Game');
  }, []);

  const handleGameEnd = useCallback((players: Player[]) => {
    setFinalPlayers(players);
    setCurrentScreen('GameOver');
  }, []);

  const handlePlayAgain = useCallback(() => {
    // Reset scores and go to setup
    setCurrentScreen('Setup');
  }, []);

  const handleLanguageChange = useCallback(() => {
    // Force re-render to update all translations
    setForceUpdate(prev => prev + 1);
  }, []);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Home':
        return <HomeScreen onNavigate={handleNavigate} />;
      case 'Setup':
        return (
          <SetupScreen
            onNavigate={handleNavigate}
            onStartGame={handleStartGame}
          />
        );
      case 'Game':
        return (
          <GameScreen
            players={gamePlayers}
            category={gameCategory}
            onNavigate={handleNavigate}
            onGameEnd={handleGameEnd}
          />
        );
      case 'GameOver':
        return (
          <GameOverScreen
            players={finalPlayers}
            onNavigate={handleNavigate}
            onPlayAgain={handlePlayAgain}
          />
        );
      case 'Settings':
        return (
          <SettingsScreen
            onNavigate={handleNavigate}
            onLanguageChange={handleLanguageChange}
          />
        );
      case 'HowToPlay':
        return <HowToPlayScreen onNavigate={handleNavigate} />;
      default:
        return <HomeScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      {renderScreen()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
