import { CategoryType } from '../data/questions';

export interface Player {
    id: string;
    name: string;
    avatar: string;
    score: number;
    completedCount: number;
    skippedCount: number;
}

export interface GameState {
    players: Player[];
    currentPlayerIndex: number;
    category: CategoryType;
    round: number;
    usedQuestionIds: string[];
    isSpinning: boolean;
    selectedPlayer: Player | null;
    currentQuestion: string | null;
    currentQuestionType: 'trust' | 'dare' | null;
    gamePhase: 'spinning' | 'choosing' | 'answering' | 'result' | 'gameover';
    maxRounds: number;
}

export type ScreenName = 'Home' | 'Setup' | 'Game' | 'Settings' | 'HowToPlay' | 'GameOver';

export interface AppSettings {
    language: string;
    soundEnabled: boolean;
    vibrationEnabled: boolean;
}
