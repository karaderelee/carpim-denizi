import React from 'react';
import {
  Compass,
  Play,
  Settings,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameSettings, PlayerProgress } from '../engine/types';
import { soundManager } from '../engine/soundManager';
import { AnimatedOceanBg } from './AnimatedOceanBg';

interface MainMenuProps {
  progress: PlayerProgress;
  settings: GameSettings;
  onChangePlayer1Name: (name: string) => void;
  onQuickStart: () => void;
  onSinglePlayer: () => void;
  onTwoPlayer: () => void;
  onChapters: () => void;
  onAchievements: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  progress,
  settings,
  onChangePlayer1Name,
  onQuickStart,
  onSinglePlayer,
  onTwoPlayer,
  onChapters,
  onAchievements,
  onOpenSettings,
  onToggleSound,
}) => {
  const click = (fn: () => void) => () => {
    soundManager.unlock();
    soundManager.playMenuClick();
    fn();
  };

  return (
    <div className="ocean-screen">
      <AnimatedOceanBg />

      {/* Top quick sound bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 960,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '14px 18px 0',
        }}
      >
        <div className="stat-chip">
          <span>🏆 Rekor:</span>
          <span style={{ color: '#fde047' }}>{progress.highestScore}</span>
        </div>

        <button
          type="button"
          className="stat-chip"
          onClick={click(onToggleSound)}
          aria-label={settings.soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
          style={{ color: '#ffffff', cursor: 'pointer' }}
        >
          {settings.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          <span>{settings.soundEnabled ? 'Ses Açık' : 'Ses Kapalı'}</span>
        </button>
      </div>

      {/* Center hero */}
      <main
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 680,
          padding: '16px 20px 44px',
          margin: 'auto 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        {/* Animated Logo */}
        <div className="float-logo" style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              marginBottom: 8,
            }}
          >
            <svg width="74" height="52" viewBox="0 0 192 140" aria-hidden="true">
              <path
                d="M46 70 L14 34 Q26 70 14 106 Z"
                fill="#fb923c"
                stroke="#fff7ed"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <ellipse
                cx="108"
                cy="70"
                rx="60"
                ry="42"
                fill="#f97316"
                stroke="#fff7ed"
                strokeWidth="7"
              />
              <path
                d="M92 30 Q106 70 92 110"
                stroke="#fff7ed"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="144" cy="58" r="11" fill="#ffffff" />
              <circle cx="147" cy="58" r="6" fill="#0f172a" />
              <circle cx="149" cy="56" r="2.2" fill="#ffffff" />
            </svg>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.4rem, 7.5vw, 4.4rem)',
                fontWeight: 900,
                letterSpacing: '0.03em',
                background: 'linear-gradient(180deg, #fef08a 0%, #facc15 55%, #f97316 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 5px 0 rgba(7, 36, 66, 0.85))',
                lineHeight: 1,
              }}
            >
              ÇARPIM DENİZİ
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 'clamp(0.98rem, 2.4vw, 1.2rem)',
              fontWeight: 700,
              color: '#e0f2fe',
              textShadow: '0 2px 6px rgba(2, 20, 40, 0.5)',
            }}
          >
            Çarpım Tablosu Su Altı Kavrama Oyunu
          </p>
        </div>

        {/* Menu Buttons Panel */}
        <div
          className="glass-panel"
          style={{
            width: '100%',
            padding: '22px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 13,
          }}
        >
          {/* Player Name Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label
              htmlFor="menu-player-name"
              style={{ fontSize: '0.88rem', fontWeight: 800, color: '#bae6fd' }}
            >
              👤 Oyuncu Adı
            </label>
            <input
              id="menu-player-name"
              type="text"
              className="name-input"
              maxLength={20}
              placeholder="Adını yaz (ör. Zeynep, Ali...)"
              value={settings.player1Name}
              onChange={(e) => onChangePlayer1Name(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="game-btn btn-primary"
            style={{ width: '100%', padding: '16px 24px', fontSize: 'clamp(1.15rem, 2.8vw, 1.45rem)' }}
            onClick={click(onQuickStart)}
          >
            <Play size={26} fill="currentColor" />
            Oyuna Başla
          </button>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
              gap: 12,
            }}
          >
            <button
              type="button"
              className="game-btn btn-sky"
              onClick={click(onSinglePlayer)}
            >
              <User size={22} />
              Tek Kişilik
            </button>

            <button
              type="button"
              className="game-btn btn-coral"
              onClick={click(onTwoPlayer)}
            >
              <Users size={22} />
              İki Kişilik
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: 12,
            }}
          >
            <button
              type="button"
              className="game-btn btn-purple"
              onClick={click(onChapters)}
            >
              <Compass size={21} />
              Bölümler
            </button>

            <button
              type="button"
              className="game-btn btn-gold"
              onClick={click(onAchievements)}
            >
              <Trophy size={21} />
              Başarılarım
            </button>

            <button
              type="button"
              className="game-btn btn-slate"
              onClick={click(onOpenSettings)}
            >
              <Settings size={21} />
              Ayarlar
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
