import React from 'react';
import { Award, CheckCircle2, Clock, Flame, Home, RotateCcw, Star, Trophy, XCircle } from 'lucide-react';
import { ACHIEVEMENTS } from '../engine/achievements';
import { getChapterById } from '../engine/chapters';
import { getDifficultyById } from '../engine/difficulty';
import { soundManager } from '../engine/soundManager';
import type { LeaderboardEntry, PlayerRoundSummary, RoundResult } from '../engine/types';
import { AnimatedOceanBg } from './AnimatedOceanBg';
import { LeaderboardCard } from './LeaderboardCard';

interface ResultScreenProps {
  result: RoundResult;
  leaderboard: LeaderboardEntry[];
  onReplay: () => void;
  onMainMenu: () => void;
  onChooseChapter: () => void;
}

const PlayerResultCard: React.FC<{
  player: PlayerRoundSummary;
  isWinner?: boolean;
  accent: string;
}> = ({ player, isWinner, accent }) => {
  return (
    <div
      className="glass-panel"
      style={{
        padding: '18px',
        flex: 1,
        minWidth: 260,
        borderColor: isWinner ? '#fde047' : accent,
        boxShadow: isWinner
          ? '0 0 28px rgba(250, 204, 21, 0.45), 0 14px 36px rgba(2,20,40,0.45)'
          : undefined,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <div>
          <div style={{ fontWeight: 900, fontSize: '1.25rem', color: accent }}>
            {isWinner ? '👑 ' : ''}
            {player.name}
          </div>
          <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={20}
                fill={s <= player.starsEarned ? '#fde047' : 'transparent'}
                color={s <= player.starsEarned ? '#fde047' : 'rgba(255,255,255,0.35)'}
              />
            ))}
          </div>
        </div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)',
            fontWeight: 900,
            color: '#fde047',
          }}
        >
          {player.score}
          <span style={{ fontSize: '0.9rem', color: '#e0f2fe', marginLeft: 4 }}>puan</span>
        </div>
      </div>

      {/* Metrics grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            background: 'rgba(34, 197, 94, 0.18)',
            border: '1.5px solid rgba(74, 222, 128, 0.4)',
            borderRadius: 14,
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <CheckCircle2 size={20} color="#4ade80" />
          <div>
            <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>Doğru</div>
            <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>{player.correctCount}</div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(239, 68, 68, 0.18)',
            border: '1.5px solid rgba(248, 113, 113, 0.4)',
            borderRadius: 14,
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <XCircle size={20} color="#f87171" />
          <div>
            <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>Yanlış</div>
            <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>{player.wrongCount}</div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(250, 204, 21, 0.15)',
            border: '1.5px solid rgba(250, 204, 21, 0.4)',
            borderRadius: 14,
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Clock size={20} color="#fde047" />
          <div>
            <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>Süre Biten</div>
            <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>{player.timeoutCount}</div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(249, 115, 22, 0.18)',
            border: '1.5px solid rgba(251, 146, 60, 0.4)',
            borderRadius: 14,
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Flame size={20} color="#fb923c" />
          <div>
            <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>En Uzun Seri</div>
            <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>{player.bestStreak}</div>
          </div>
        </div>
      </div>

      {/* Accuracy & educational feedback */}
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.45)',
          borderRadius: 14,
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          fontSize: '0.9rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
          <span>Başarı Yüzdesi:</span>
          <span style={{ color: player.accuracy >= 80 ? '#4ade80' : '#fde047' }}>
            %{player.accuracy}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
          <span>En Başarılı Tablo:</span>
          <span style={{ color: '#38bdf8' }}>
            {player.bestTable !== null ? `${player.bestTable}'ler Tablosu` : '—'}
          </span>
        </div>

        {player.weakestTables.length > 0 && (
          <div style={{ marginTop: 4, color: '#fed7aa', fontSize: '0.84rem' }}>
            <strong>Pratik Önerisi:</strong>{' '}
            {player.weakestTables.map((t) => `${t}'ler`).join(', ')} tablosunda biraz daha pratik
            yapabilirsin!
          </div>
        )}

        {player.missedOperations.length > 0 && (
          <div style={{ marginTop: 2, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {player.missedOperations.slice(0, 4).map((op) => (
              <span
                key={op.key}
                style={{
                  background: 'rgba(248, 113, 113, 0.22)',
                  border: '1px solid rgba(248, 113, 113, 0.45)',
                  borderRadius: 999,
                  padding: '2px 9px',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                }}
              >
                {op.a} × {op.b} = {op.answer}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  leaderboard,
  onReplay,
  onMainMenu,
  onChooseChapter,
}) => {
  const chapter = getChapterById(result.chapterId);
  const difficulty = getDifficultyById(result.difficultyId);

  const click = (fn: () => void) => () => {
    soundManager.playMenuClick();
    fn();
  };

  const winnerPlayer =
    result.winner === 1
      ? result.players[0]
      : result.winner === 2
        ? result.players[1]
        : null;

  const headline =
    result.mode === 'two'
      ? result.winner === 'draw'
        ? '🤝 Harika Yarış — Berabere!'
        : `🏆 ${winnerPlayer?.name ?? 'Kazanan'} Kazandı!`
      : result.players[0].accuracy >= 80
        ? `🌟 Muhteşem Av, ${result.players[0].name}!`
        : result.players[0].score >= 50
          ? `🐟 Harika Gidiyorsun, ${result.players[0].name}!`
          : `🌊 Güzel Deneme, ${result.players[0].name}!`;

  const unlockedDefs = ACHIEVEMENTS.filter((a) =>
    result.newlyUnlockedAchievements.includes(a.id)
  );

  return (
    <div className="ocean-screen">
      <AnimatedOceanBg />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 960,
          padding: '22px 16px 44px',
          margin: 'auto 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        {/* Title & Banner */}
        <div style={{ textAlign: 'center' }}>
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.7rem, 5vw, 2.8rem)',
              color: '#fde047',
              textShadow: '0 4px 10px rgba(2,20,40,0.55)',
            }}
          >
            {headline}
          </h1>
          <p style={{ margin: '6px 0 0', color: '#bae6fd', fontWeight: 700 }}>
            {chapter.title} • {difficulty.label} • {result.durationSec} Saniye Tamamlandı
          </p>
          {result.isNewHighScore && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
                background: 'linear-gradient(90deg, #f59e0b, #eab308)',
                color: '#0f172a',
                fontWeight: 900,
                padding: '5px 14px',
                borderRadius: 999,
                fontSize: '0.9rem',
              }}
            >
              <Trophy size={16} />
              YENİ REKOR!
            </div>
          )}
        </div>

        {/* Player Result Cards */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            width: '100%',
            justifyContent: 'center',
          }}
        >
          {result.players.map((p) => (
            <PlayerResultCard
              key={p.playerId}
              player={p}
              isWinner={result.mode === 'two' && result.winner === p.playerId}
              accent={p.playerId === 1 ? '#38bdf8' : '#fb923c'}
            />
          ))}
        </div>

        {/* Newly Unlocked Achievements */}
        {unlockedDefs.length > 0 && (
          <div className="glass-panel" style={{ width: '100%', padding: '14px 18px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 900,
                color: '#fde047',
                marginBottom: 8,
              }}
            >
              <Award size={20} />
              Yeni Başarılar Kazandın!
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {unlockedDefs.map((ach) => (
                <div
                  key={ach.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    background: 'rgba(250, 204, 21, 0.16)',
                    border: '1.5px solid #facc15',
                    borderRadius: 14,
                    padding: '6px 12px',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                  }}
                >
                  <span>{ach.icon}</span>
                  <span>{ach.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Leaderboard */}
        <LeaderboardCard
          entries={leaderboard}
          highlightIds={result.newLeaderboardIds}
          limit={10}
          title="Liderlik Tablosu"
        />

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <button type="button" className="game-btn btn-primary" onClick={click(onReplay)}>
            <RotateCcw size={21} />
            Yeniden Oyna
          </button>

          <button type="button" className="game-btn btn-sky" onClick={click(onChooseChapter)}>
            Bölüm Değiştir
          </button>

          <button type="button" className="game-btn btn-slate" onClick={click(onMainMenu)}>
            <Home size={21} />
            Ana Menü
          </button>
        </div>
      </div>
    </div>
  );
};
