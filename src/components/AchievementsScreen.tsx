import React from 'react';
import { ArrowLeft, Flame, Target, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../engine/achievements';
import { getChapterById } from '../engine/chapters';
import { getDifficultyById } from '../engine/difficulty';
import { calculateAccuracy } from '../engine/scoring';
import { soundManager } from '../engine/soundManager';
import type { PlayerProgress } from '../engine/types';
import { AnimatedOceanBg } from './AnimatedOceanBg';
import { LeaderboardCard } from './LeaderboardCard';

interface AchievementsScreenProps {
  progress: PlayerProgress;
  onBack: () => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ progress, onBack }) => {
  const overallAccuracy = calculateAccuracy(
    progress.totalCorrect,
    progress.totalWrong,
    progress.totalTimeout
  );

  const mostMissed = Object.entries(progress.operationErrors)
    .map(([key, val]) => ({ key, ...val }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <div className="ocean-screen">
      <AnimatedOceanBg />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 1020,
          padding: '16px 16px 44px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <button
            type="button"
            className="game-btn btn-slate"
            style={{ padding: '10px 18px', fontSize: '0.98rem' }}
            onClick={() => {
              soundManager.playMenuClick();
              onBack();
            }}
          >
            <ArrowLeft size={20} />
            Ana Menü
          </button>
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.4rem, 4vw, 2.2rem)',
            }}
          >
            Başarılarım ve Gelişim
          </h1>
          <div style={{ width: 90 }} />
        </header>

        {/* Top KPI Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
          }}
        >
          <div className="glass-panel" style={{ padding: 14, textAlign: 'center' }}>
            <Trophy size={24} color="#fde047" />
            <div style={{ fontSize: '0.82rem', color: '#bae6fd', marginTop: 4 }}>En Yüksek Puan</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fde047' }}>
              {progress.highestScore}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 14, textAlign: 'center' }}>
            <Target size={24} color="#4ade80" />
            <div style={{ fontSize: '0.82rem', color: '#bae6fd', marginTop: 4 }}>Genel Başarı</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#4ade80' }}>
              %{overallAccuracy}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 14, textAlign: 'center' }}>
            <Flame size={24} color="#fb923c" />
            <div style={{ fontSize: '0.82rem', color: '#bae6fd', marginTop: 4 }}>En Uzun Seri</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fb923c' }}>
              {progress.longestStreak}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 14, textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem' }}>🐟</div>
            <div style={{ fontSize: '0.82rem', color: '#bae6fd', marginTop: 2 }}>Doğru Balık</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900 }}>{progress.totalCorrect}</div>
          </div>
        </div>

        {/* Leaderboard */}
        <LeaderboardCard
          entries={progress.leaderboard ?? []}
          limit={10}
          title="Liderlik Tablosu"
        />

        {/* Per-Table Mastery Bars */}
        <section className="glass-panel" style={{ padding: 16 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem', color: '#bae6fd' }}>
            Çarpım Tablosu Başarı Oranları
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: 10,
            }}
          >
            {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
              const stat = progress.tableStats[num];
              const total = stat ? stat.correct + stat.wrong + stat.timeout : 0;
              const acc = stat ? calculateAccuracy(stat.correct, stat.wrong, stat.timeout) : 0;
              return (
                <div
                  key={num}
                  style={{
                    background: 'rgba(15, 23, 42, 0.5)',
                    borderRadius: 14,
                    padding: '10px 12px',
                    border: '1.5px solid rgba(186,230,253,0.18)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.92rem' }}>
                    <span>{num}’ler Tablosu</span>
                    <span style={{ color: total === 0 ? '#94a3b8' : acc >= 80 ? '#4ade80' : '#fde047' }}>
                      {total === 0 ? '—' : `%${acc}`}
                    </span>
                  </div>
                  <div className="timer-bar-track" style={{ marginTop: 6, height: 8 }}>
                    <div
                      className="timer-bar-fill"
                      style={{
                        width: `${total === 0 ? 0 : acc}%`,
                        backgroundColor: acc >= 80 ? '#4ade80' : acc >= 50 ? '#facc15' : '#f87171',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '0.74rem', opacity: 0.78, marginTop: 4 }}>
                    {total === 0 ? 'Henüz oynanmadı' : `${stat.correct} doğru / ${total} soru`}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Most Missed Operations */}
        {mostMissed.length > 0 && (
          <section className="glass-panel" style={{ padding: 16 }}>
            <h2 style={{ margin: '0 0 10px', fontSize: '1.15rem', color: '#fed7aa' }}>
              Daha Fazla Pratik Yapılacak İşlemler
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {mostMissed.map((op) => (
                <div
                  key={op.key}
                  style={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    border: '1.5px solid rgba(248, 113, 113, 0.45)',
                    borderRadius: 14,
                    padding: '8px 14px',
                    fontWeight: 900,
                    fontSize: '0.98rem',
                  }}
                >
                  {op.a} × {op.b} = {op.a * op.b}{' '}
                  <span style={{ fontSize: '0.78rem', opacity: 0.8 }}>({op.count} hata)</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Badges */}
        <section className="glass-panel" style={{ padding: 16 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem', color: '#fde047' }}>
            Rozetler ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </h2>
          <div className="achievements-grid">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = progress.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px',
                    borderRadius: 16,
                    background: unlocked ? 'rgba(250, 204, 21, 0.16)' : 'rgba(15, 23, 42, 0.45)',
                    border: unlocked
                      ? `2px solid ${ach.color}`
                      : '1.5px solid rgba(148, 163, 184, 0.25)',
                    opacity: unlocked ? 1 : 0.62,
                  }}
                >
                  <div style={{ fontSize: '1.9rem', filter: unlocked ? 'none' : 'grayscale(1)' }}>
                    {ach.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '0.96rem' }}>{ach.title}</div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent High Scores */}
        {progress.recentScores.length > 0 && (
          <section className="glass-panel" style={{ padding: 16 }}>
            <h2 style={{ margin: '0 0 10px', fontSize: '1.15rem', color: '#bae6fd' }}>
              Son Oyunlar
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {progress.recentScores.slice(0, 6).map((rec, idx) => (
                <div
                  key={`${rec.date}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                    background: 'rgba(15, 23, 42, 0.45)',
                    borderRadius: 12,
                    padding: '9px 14px',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                  }}
                >
                  <span>
                    {getChapterById(rec.chapterId).title} •{' '}
                    {getDifficultyById(rec.difficultyId).label} (
                    {rec.mode === 'two' ? '2 Kişilik' : 'Tek Kişilik'})
                  </span>
                  <span style={{ color: '#fde047', fontWeight: 900 }}>
                    {rec.score} puan • %{rec.accuracy}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
