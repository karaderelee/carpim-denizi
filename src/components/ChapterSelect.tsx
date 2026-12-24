import React from 'react';
import { ArrowLeft, Play, Star, User, Users } from 'lucide-react';
import { CHAPTERS } from '../engine/chapters';
import { DIFFICULTIES } from '../engine/difficulty';
import { soundManager } from '../engine/soundManager';
import type { ChapterId, DifficultyId, GameMode, PlayerProgress } from '../engine/types';
import { AnimatedOceanBg } from './AnimatedOceanBg';

interface ChapterSelectProps {
  mode: GameMode;
  selectedChapter: ChapterId;
  selectedDifficulty: DifficultyId;
  player1Name: string;
  player2Name: string;
  progress: PlayerProgress;
  onChangeMode: (mode: GameMode) => void;
  onChangePlayer1Name: (name: string) => void;
  onChangePlayer2Name: (name: string) => void;
  onSelectChapter: (id: ChapterId) => void;
  onSelectDifficulty: (id: DifficultyId) => void;
  onStartGame: () => void;
  onBack: () => void;
}

export const ChapterSelect: React.FC<ChapterSelectProps> = ({
  mode,
  selectedChapter,
  selectedDifficulty,
  player1Name,
  player2Name,
  progress,
  onChangeMode,
  onChangePlayer1Name,
  onChangePlayer2Name,
  onSelectChapter,
  onSelectDifficulty,
  onStartGame,
  onBack,
}) => {
  const click = (fn: () => void) => () => {
    soundManager.unlock();
    soundManager.playMenuClick();
    fn();
  };

  return (
    <div className="ocean-screen">
      <AnimatedOceanBg />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 1080,
          padding: '16px 16px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Header */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <button
            type="button"
            className="game-btn btn-slate"
            style={{ padding: '10px 18px', fontSize: '0.98rem' }}
            onClick={click(onBack)}
          >
            <ArrowLeft size={20} />
            Ana Menü
          </button>

          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.4rem, 3.8vw, 2.2rem)',
              textShadow: '0 3px 6px rgba(2,20,40,0.45)',
            }}
          >
            Bölüm ve Zorluk Seç
          </h1>

          {/* Mode Toggle */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`game-btn ${mode === 'single' ? 'btn-sky' : 'btn-slate'}`}
              style={{
                padding: '9px 14px',
                fontSize: '0.92rem',
                opacity: mode === 'single' ? 1 : 0.78,
              }}
              onClick={click(() => onChangeMode('single'))}
            >
              <User size={18} />
              Tek Kişilik
            </button>
            <button
              type="button"
              className={`game-btn ${mode === 'two' ? 'btn-coral' : 'btn-slate'}`}
              style={{
                padding: '9px 14px',
                fontSize: '0.92rem',
                opacity: mode === 'two' ? 1 : 0.78,
              }}
              onClick={click(() => onChangeMode('two'))}
            >
              <Users size={18} />
              İki Kişilik
            </button>
          </div>
        </header>

        {/* Player Names */}
        <section className="glass-panel" style={{ padding: '14px 16px' }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: '1rem',
              marginBottom: 10,
              color: '#bae6fd',
            }}
          >
            {mode === 'two' ? 'Oyuncu İsimleri' : 'Oyuncu İsmi'}
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                mode === 'two' ? 'repeat(auto-fit, minmax(210px, 1fr))' : '1fr',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label
                htmlFor="p1-name-input"
                style={{ fontSize: '0.84rem', fontWeight: 800, color: '#38bdf8' }}
              >
                {mode === 'two' ? '1. Oyuncu (Sol Alan)' : 'Oyuncu Adı'}
              </label>
              <input
                id="p1-name-input"
                type="text"
                className="name-input"
                maxLength={20}
                placeholder={mode === 'two' ? 'Mavi Kaptan' : 'Oyuncu'}
                value={player1Name}
                onChange={(e) => onChangePlayer1Name(e.target.value)}
                style={{ borderColor: 'rgba(56, 189, 248, 0.55)' }}
              />
            </div>

            {mode === 'two' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <label
                  htmlFor="p2-name-input"
                  style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fb923c' }}
                >
                  2. Oyuncu (Sağ Alan)
                </label>
                <input
                  id="p2-name-input"
                  type="text"
                  className="name-input"
                  maxLength={20}
                  placeholder="Mercan Kaptan"
                  value={player2Name}
                  onChange={(e) => onChangePlayer2Name(e.target.value)}
                  style={{ borderColor: 'rgba(251, 146, 60, 0.55)' }}
                />
              </div>
            )}
          </div>
        </section>

        {/* Difficulty Selector */}
        <section className="glass-panel" style={{ padding: '14px 16px' }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: '1rem',
              marginBottom: 10,
              color: '#bae6fd',
            }}
          >
            Zorluk Seviyesi
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: 10,
            }}
          >
            {DIFFICULTIES.map((diff) => {
              const active = diff.id === selectedDifficulty;
              return (
                <button
                  key={diff.id}
                  type="button"
                  onClick={click(() => onSelectDifficulty(diff.id))}
                  style={{
                    padding: '11px 12px',
                    borderRadius: 16,
                    textAlign: 'left',
                    background: active
                      ? `linear-gradient(135deg, ${diff.color}, #0f172a)`
                      : 'rgba(15, 23, 42, 0.5)',
                    border: active ? '2.5px solid #fde047' : '2px solid rgba(186,230,253,0.2)',
                    color: '#ffffff',
                    boxShadow: active ? '0 0 18px rgba(250, 204, 21, 0.35)' : 'none',
                    transition: 'transform 0.12s ease',
                  }}
                >
                  <div style={{ fontWeight: 900, fontSize: '1.05rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{diff.label}</span>
                    <span>{'⭐'.repeat(diff.stars)}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.88, marginTop: 4 }}>
                    {diff.description}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 10 Chapters Grid */}
        <section className="glass-panel" style={{ padding: '16px' }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: '1rem',
              marginBottom: 12,
              color: '#bae6fd',
            }}
          >
            Denizler (10 Bölüm)
          </div>
          <div className="chapters-grid">
            {CHAPTERS.map((ch) => {
              const active = ch.id === selectedChapter;
              const rec = progress.chapterRecords[`${ch.id}:${selectedDifficulty}`];
              const stars = rec?.stars ?? 0;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={click(() => onSelectChapter(ch.id))}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '14px 13px',
                    borderRadius: 18,
                    textAlign: 'left',
                    background: `linear-gradient(155deg, ${ch.gradientFrom}, ${ch.gradientTo})`,
                    border: active ? '3.5px solid #fde047' : '2px solid rgba(255,255,255,0.28)',
                    boxShadow: active
                      ? '0 0 22px rgba(250, 204, 21, 0.55), 0 6px 0 rgba(0,0,0,0.28)'
                      : '0 5px 0 rgba(0,0,0,0.24)',
                    color: '#ffffff',
                    transform: active ? 'translateY(-2px)' : 'none',
                    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span
                      style={{
                        background: 'rgba(15, 23, 42, 0.35)',
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontWeight: 900,
                        fontSize: '0.95rem',
                      }}
                    >
                      {ch.badge}
                    </span>
                    <div style={{ display: 'flex', gap: 2 }} aria-label={`${stars} yıldız`}>
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={16}
                          fill={s <= stars ? '#fde047' : 'transparent'}
                          color={s <= stars ? '#fde047' : 'rgba(255,255,255,0.45)'}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontWeight: 900, fontSize: '1.08rem', lineHeight: 1.2 }}>
                      {ch.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.9, marginTop: 3, lineHeight: 1.25 }}>
                      {ch.subtitle}
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      opacity: 0.92,
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '1px solid rgba(255,255,255,0.22)',
                      paddingTop: 6,
                    }}
                  >
                    <span>Rekor: {rec?.bestScore ?? 0}</span>
                    <span>{rec ? `%${rec.bestAccuracy}` : 'Yeni'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Big Launch Button */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="game-btn btn-primary"
            style={{
              width: '100%',
              maxWidth: 420,
              padding: '16px 28px',
              fontSize: 'clamp(1.15rem, 2.8vw, 1.45rem)',
            }}
            onClick={click(onStartGame)}
          >
            <Play size={26} fill="currentColor" />
            {mode === 'two' ? 'İki Kişilik Yarışı Başlat!' : 'Çarpım Denizine Başla!'}
          </button>
        </div>
      </div>
    </div>
  );
};
