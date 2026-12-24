import React, { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Home,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getChapterById } from '../engine/chapters';
import { ROUND_DURATION_SECONDS } from '../engine/difficulty';
import { gameEventBus, type HudSnapshot } from '../engine/eventBus';
import { soundManager } from '../engine/soundManager';
import type { GameLaunchConfig, PlayerHudState, RoundResult } from '../engine/types';
import { createPhaserGame } from '../game/createPhaserGame';

interface GameViewProps {
  launchConfig: GameLaunchConfig;
  onRoundComplete: (result: RoundResult) => void;
  onExitToMenu: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function getTimerColor(ratio: number): string {
  if (ratio > 0.5) return '#4ade80';
  if (ratio > 0.25) return '#facc15';
  return '#f87171';
}

const PlayerMiniHud: React.FC<{
  player: PlayerHudState;
  accent: string;
  compact?: boolean;
}> = ({ player, accent, compact }) => {
  const ratio = Math.max(0, Math.min(1, player.questionTimeLeft / player.questionDuration));
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        background: 'rgba(7, 36, 66, 0.82)',
        border: `2px solid ${accent}`,
        borderRadius: 16,
        padding: compact ? '5px 8px' : '6px 12px',
        minWidth: 0,
        flex: 1,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontWeight: 900,
            fontSize: compact ? '0.78rem' : '0.9rem',
            color: accent,
            whiteSpace: 'nowrap',
          }}
        >
          {player.name}
        </span>

        <div
          style={{
            background: '#ffffff',
            color: '#0f172a',
            border: '2.5px solid #facc15',
            borderRadius: 12,
            padding: compact ? '2px 8px' : '3px 12px',
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: compact ? '1.05rem' : 'clamp(1.1rem, 2.5vw, 1.65rem)',
            whiteSpace: 'nowrap',
          }}
        >
          {player.currentQuestion.a} × {player.currentQuestion.b} = ?
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontWeight: 900,
              fontSize: compact ? '0.88rem' : '1.02rem',
              color: '#fde047',
            }}
          >
            {player.score} p
          </span>
          {player.streak >= 2 && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
                background: 'rgba(249, 115, 22, 0.35)',
                border: '1px solid #fb923c',
                borderRadius: 999,
                padding: '1px 6px',
                fontSize: '0.78rem',
                fontWeight: 900,
                color: '#fed7aa',
              }}
            >
              <Flame size={13} color="#fb923c" />
              {player.streak}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div className="timer-bar-track" style={{ height: 7 }}>
          <div
            className="timer-bar-fill"
            style={{
              width: `${ratio * 100}%`,
              backgroundColor: getTimerColor(ratio),
            }}
          />
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 800, minWidth: 26, textAlign: 'right' }}>
          {Math.ceil(player.questionTimeLeft)}s
        </span>
      </div>
    </div>
  );
};

export const GameView: React.FC<GameViewProps> = ({
  launchConfig,
  onRoundComplete,
  onExitToMenu,
  onRestart,
  onToggleSound,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [dismissRotateHint, setDismissRotateHint] = useState(false);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  const chapter = getChapterById(launchConfig.chapterId);

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;

    const unsubHud = gameEventBus.on('hud:update', (snapshot) => {
      setHud(snapshot);
    });
    const unsubComplete = gameEventBus.on('round:complete', (result) => {
      onRoundComplete(result);
    });

    const game = createPhaserGame(mountRef.current, launchConfig);

    return () => {
      unsubHud();
      unsubComplete();
      game.destroy(true);
    };
  }, [launchConfig, onRoundComplete]);

  const togglePause = () => {
    soundManager.playMenuClick();
    const next = !isPaused;
    setIsPaused(next);
    gameEventBus.emit('game:pause', next);
  };

  const isPortraitCompact = viewport.h > viewport.w && viewport.w < 640;
  const roundTimeLeft =
    hud?.roundTimeLeft ?? launchConfig.settings.roundDurationSec ?? ROUND_DURATION_SECONDS;
  const isTimeLow = roundTimeLeft <= 15;

  return (
    <div className="game-stage-root">
      {/* Phaser 3 Canvas Mount */}
      <div ref={mountRef} className="phaser-mount" />

      {/* SINGLE PLAYER HUD */}
      {launchConfig.mode === 'single' && hud?.players[0] && (
        <div className="hud-overlay">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'start',
              gap: 8,
              maxWidth: 1280,
              margin: '0 auto',
            }}
          >
            {/* Left controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="stat-chip hud-interactive"
                onClick={togglePause}
                aria-label="Duraklat"
                style={{ color: '#ffffff', cursor: 'pointer' }}
              >
                <Pause size={17} />
                <span style={{ display: viewport.w < 480 ? 'none' : 'inline' }}>Duraklat</span>
              </button>

              <button
                type="button"
                className="stat-chip hud-interactive"
                onClick={() => {
                  soundManager.playMenuClick();
                  onToggleSound();
                }}
                aria-label="Ses"
                style={{ color: '#ffffff', cursor: 'pointer' }}
              >
                {launchConfig.settings.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
              </button>

              {viewport.w >= 720 && (
                <div className="stat-chip" style={{ color: '#bae6fd' }}>
                  {chapter.title}
                </div>
              )}
            </div>

            {/* Center multiplication operation + question timer */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                minWidth: viewport.w < 420 ? 150 : 210,
              }}
            >
              <div className="question-pill" aria-live="polite">
                {hud.players[0].currentQuestion.a} × {hud.players[0].currentQuestion.b} = ?
              </div>
              <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6 }}>
                <div className="timer-bar-track">
                  <div
                    className="timer-bar-fill"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(
                          100,
                          (hud.players[0].questionTimeLeft / hud.players[0].questionDuration) * 100
                        )
                      )}%`,
                      backgroundColor: getTimerColor(
                        hud.players[0].questionTimeLeft / hud.players[0].questionDuration
                      ),
                    }}
                  />
                </div>
                <span
                  style={{
                    fontWeight: 900,
                    fontSize: '0.82rem',
                    minWidth: 26,
                    textShadow: '0 1px 3px rgba(0,0,0,0.6)',
                  }}
                >
                  {Math.ceil(hud.players[0].questionTimeLeft)}s
                </span>
              </div>
            </div>

            {/* Right score, streak & 90s timer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <div
                className="stat-chip"
                style={{
                  borderColor: isTimeLow ? '#f87171' : 'rgba(186,230,253,0.35)',
                  color: isTimeLow ? '#fca5a5' : '#ffffff',
                }}
              >
                <Timer size={17} />
                <span>{formatTime(roundTimeLeft)}</span>
              </div>

              <div className="stat-chip" style={{ color: '#fde047' }}>
                <span>⭐ {hud.players[0].score}</span>
              </div>

              <div
                className="stat-chip"
                style={{
                  color: hud.players[0].streak >= 5 ? '#fde047' : '#fed7aa',
                  borderColor: hud.players[0].streak >= 5 ? '#facc15' : 'rgba(251,146,60,0.45)',
                }}
              >
                <Flame size={16} color="#fb923c" />
                <span>{hud.players[0].streak}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TWO PLAYER HUD (Landscape / Tablet / Desktop / Whiteboard) */}
      {launchConfig.mode === 'two' && hud && hud.players.length === 2 && !isPortraitCompact && (
        <div className="hud-overlay">
          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              gap: 8,
              width: '100%',
              maxWidth: 1600,
              margin: '0 auto',
            }}
          >
            <PlayerMiniHud player={hud.players[0]} accent="#38bdf8" />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                minWidth: 88,
              }}
            >
              <div
                className="stat-chip"
                style={{
                  borderColor: isTimeLow ? '#f87171' : '#fde047',
                  color: isTimeLow ? '#fca5a5' : '#fde047',
                  fontSize: '1.05rem',
                }}
              >
                <Timer size={17} />
                <span>{formatTime(roundTimeLeft)}</span>
              </div>
              <button
                type="button"
                className="stat-chip hud-interactive"
                onClick={togglePause}
                aria-label="Duraklat"
                style={{ color: '#ffffff', cursor: 'pointer', padding: '4px 10px' }}
              >
                <Pause size={15} />
              </button>
            </div>

            <PlayerMiniHud player={hud.players[1]} accent="#fb923c" />
          </div>
        </div>
      )}

      {/* TWO PLAYER HUD (Compact Portrait Phone fallback + Landscape suggestion) */}
      {launchConfig.mode === 'two' && hud && hud.players.length === 2 && isPortraitCompact && (
        <>
          <div className="hud-overlay">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <PlayerMiniHud player={hud.players[0]} accent="#38bdf8" compact />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className="stat-chip" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                  {formatTime(roundTimeLeft)}
                </div>
                <button
                  type="button"
                  className="stat-chip hud-interactive"
                  onClick={togglePause}
                  aria-label="Duraklat"
                  style={{ color: '#ffffff', padding: '4px 8px', justifyContent: 'center' }}
                >
                  <Pause size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Player 2 HUD anchored at mid-screen divider */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 8,
              right: 8,
              transform: 'translateY(-14px)',
              zIndex: 30,
              pointerEvents: 'none',
            }}
          >
            <PlayerMiniHud player={hud.players[1]} accent="#fb923c" compact />
          </div>

          {!dismissRotateHint && (
            <div
              style={{
                position: 'absolute',
                bottom: 10,
                left: 10,
                right: 10,
                zIndex: 45,
                background: 'rgba(15, 23, 42, 0.92)',
                border: '2px solid #facc15',
                borderRadius: 16,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                fontSize: '0.84rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Smartphone size={20} color="#fde047" />
                <span>İki kişilik yarış için cihazı yatay çevirmeniz önerilir!</span>
              </div>
              <button
                type="button"
                className="game-btn btn-sky"
                style={{ padding: '5px 12px', fontSize: '0.78rem', borderRadius: 10 }}
                onClick={() => setDismissRotateHint(true)}
              >
                Tamam
              </button>
            </div>
          )}
        </>
      )}

      {/* PAUSE MODAL */}
      {isPaused && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Oyun Duraklatıldı">
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: 380,
              padding: '26px 22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              textAlign: 'center',
            }}
          >
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.8rem' }}>
              Oyun Duraklatıldı
            </h2>
            <p style={{ margin: 0, color: '#bae6fd', fontSize: '0.95rem' }}>
              {chapter.title} • Kalan Süre: {formatTime(roundTimeLeft)}
            </p>

            <button
              type="button"
              className="game-btn btn-primary"
              style={{ width: '100%' }}
              onClick={togglePause}
            >
              <Play size={22} fill="currentColor" />
              Devam Et
            </button>

            <button
              type="button"
              className="game-btn btn-sky"
              style={{ width: '100%' }}
              onClick={() => {
                soundManager.playMenuClick();
                setIsPaused(false);
                onRestart();
              }}
            >
              <RotateCcw size={20} />
              Yeniden Başla
            </button>

            <button
              type="button"
              className="game-btn btn-slate"
              style={{ width: '100%' }}
              onClick={() => {
                soundManager.playMenuClick();
                onExitToMenu();
              }}
            >
              <Home size={20} />
              Ana Menüye Dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
