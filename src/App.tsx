import React, { useCallback, useEffect, useState } from 'react';
import { AchievementsScreen } from './components/AchievementsScreen';
import { ChapterSelect } from './components/ChapterSelect';
import { GameView } from './components/GameView';
import { MainMenu } from './components/MainMenu';
import { ResultScreen } from './components/ResultScreen';
import { SettingsModal } from './components/SettingsModal';
import { gameEventBus } from './engine/eventBus';
import { soundManager } from './engine/soundManager';
import {
  getWeakOperationsList,
  loadProgress,
  loadSettings,
  recordRoundProgress,
  resetProgress,
  saveSettings,
} from './engine/storage';
import type {
  ChapterId,
  DifficultyId,
  GameLaunchConfig,
  GameMode,
  GameSettings,
  PlayerProgress,
  RoundResult,
  ScreenId,
} from './engine/types';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenId>('menu');
  const [mode, setMode] = useState<GameMode>('single');
  const [chapterId, setChapterId] = useState<ChapterId>('table-2');
  const [difficultyId, setDifficultyId] = useState<DifficultyId>('baslangic');

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [showSettings, setShowSettings] = useState(false);

  const [launchConfig, setLaunchConfig] = useState<GameLaunchConfig | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);

  useEffect(() => {
    soundManager.setSettings(settings.soundEnabled, settings.musicEnabled);
    saveSettings(settings);
    gameEventBus.emit('settings:changed', settings);
  }, [settings]);

  const startRound = useCallback(
    (overrideMode?: GameMode, overrideChapter?: ChapterId, overrideDiff?: DifficultyId) => {
      const m = overrideMode ?? mode;
      const c = overrideChapter ?? chapterId;
      const d = overrideDiff ?? difficultyId;
      setMode(m);
      setChapterId(c);
      setDifficultyId(d);

      setLaunchConfig({
        mode: m,
        chapterId: c,
        difficultyId: d,
        settings,
        weakOperations: getWeakOperationsList(progress),
      });
      setGameKey((k) => k + 1);
      setScreen('playing');
    },
    [mode, chapterId, difficultyId, settings, progress]
  );

  const handleRoundComplete = useCallback((rawResult: RoundResult) => {
    setProgress((prev) => {
      const {
        progress: updated,
        newlyUnlocked,
        isNewHighScore,
        newLeaderboardIds,
      } = recordRoundProgress(prev, rawResult);
      setLastResult({
        ...rawResult,
        newlyUnlockedAchievements: newlyUnlocked,
        isNewHighScore,
        newLeaderboardIds,
      });
      return updated;
    });
    setScreen('results');
  }, []);

  const handlePlayer1NameChange = useCallback((player1Name: string) => {
    setSettings((prev) => ({ ...prev, player1Name }));
  }, []);

  const handlePlayer2NameChange = useCallback((player2Name: string) => {
    setSettings((prev) => ({ ...prev, player2Name }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(resetProgress());
  }, []);

  return (
    <div className={settings.reducedMotion ? 'reduced-motion' : ''}>
      {screen === 'menu' && (
        <MainMenu
          progress={progress}
          settings={settings}
          onChangePlayer1Name={handlePlayer1NameChange}
          onQuickStart={() => startRound('single', chapterId, difficultyId)}
          onSinglePlayer={() => {
            setMode('single');
            setScreen('chapters');
          }}
          onTwoPlayer={() => {
            setMode('two');
            setScreen('chapters');
          }}
          onChapters={() => setScreen('chapters')}
          onAchievements={() => setScreen('achievements')}
          onOpenSettings={() => setShowSettings(true)}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === 'chapters' && (
        <ChapterSelect
          mode={mode}
          selectedChapter={chapterId}
          selectedDifficulty={difficultyId}
          player1Name={settings.player1Name}
          player2Name={settings.player2Name}
          progress={progress}
          onChangeMode={setMode}
          onChangePlayer1Name={handlePlayer1NameChange}
          onChangePlayer2Name={handlePlayer2NameChange}
          onSelectChapter={setChapterId}
          onSelectDifficulty={setDifficultyId}
          onStartGame={() => startRound()}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'playing' && launchConfig && (
        <GameView
          key={gameKey}
          launchConfig={launchConfig}
          onRoundComplete={handleRoundComplete}
          onExitToMenu={() => setScreen('menu')}
          onRestart={() => startRound()}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === 'results' && lastResult && (
        <ResultScreen
          result={lastResult}
          leaderboard={progress.leaderboard ?? []}
          onReplay={() => startRound()}
          onMainMenu={() => setScreen('menu')}
          onChooseChapter={() => setScreen('chapters')}
        />
      )}

      {screen === 'achievements' && (
        <AchievementsScreen progress={progress} onBack={() => setScreen('menu')} />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={setSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};

export default App;
