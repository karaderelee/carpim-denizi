import React from 'react';
import { Trophy } from 'lucide-react';
import { getChapterById } from '../engine/chapters';
import { getDifficultyById } from '../engine/difficulty';
import type { LeaderboardEntry } from '../engine/types';

interface LeaderboardCardProps {
  entries: LeaderboardEntry[];
  highlightIds?: string[];
  limit?: number;
  title?: string;
}

const RANK_MEDALS = ['🥇', '🥈', '🥉'];

export const LeaderboardCard: React.FC<LeaderboardCardProps> = ({
  entries,
  highlightIds = [],
  limit = 10,
  title = 'Liderlik Tablosu',
}) => {
  const visible = entries.slice(0, limit);
  const highlightSet = new Set(highlightIds);

  return (
    <section className="glass-panel" style={{ width: '100%', padding: '16px 18px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 12,
        }}
      >
        <h2
          style={{
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            color: '#fde047',
          }}
        >
          <Trophy size={22} color="#fde047" />
          {title}
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#bae6fd', fontWeight: 700 }}>
          En İyi {Math.min(limit, entries.length)} Skor
        </span>
      </div>

      {visible.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '18px 12px',
            color: '#bae6fd',
            fontSize: '0.92rem',
            background: 'rgba(15, 23, 42, 0.35)',
            borderRadius: 14,
          }}
        >
          Henüz kayıtlı skor yok. İlk lider sen ol!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {visible.map((entry, idx) => {
            const isCurrent = highlightSet.has(entry.id);
            const chapter = getChapterById(entry.chapterId);
            const difficulty = getDifficultyById(entry.difficultyId);

            return (
              <div
                key={entry.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  padding: '10px 14px',
                  borderRadius: 14,
                  background: isCurrent
                    ? 'linear-gradient(90deg, rgba(250, 204, 21, 0.28), rgba(56, 189, 248, 0.22))'
                    : 'rgba(15, 23, 42, 0.48)',
                  border: isCurrent
                    ? '2px solid #fde047'
                    : idx === 0
                      ? '1.5px solid rgba(250, 204, 21, 0.5)'
                      : '1.5px solid rgba(186, 230, 253, 0.16)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      width: 30,
                      textAlign: 'center',
                      fontWeight: 900,
                      fontSize: idx < 3 ? '1.25rem' : '0.95rem',
                      color: '#bae6fd',
                      flexShrink: 0,
                    }}
                  >
                    {idx < 3 ? RANK_MEDALS[idx] : `#${idx + 1}`}
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 900,
                        fontSize: '1rem',
                        color: isCurrent ? '#fef08a' : '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span>{entry.playerName}</span>
                      {isCurrent && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            background: '#fde047',
                            color: '#0f172a',
                            padding: '1px 7px',
                            borderRadius: 999,
                            fontWeight: 900,
                          }}
                        >
                          YENİ
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#bae6fd', opacity: 0.9 }}>
                      {chapter.title} • {difficulty.label} • {entry.durationSec} sn • %
                      {entry.accuracy}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: '1.2rem',
                    color: '#fde047',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {entry.score}{' '}
                  <span style={{ fontSize: '0.78rem', color: '#e0f2fe', fontWeight: 700 }}>
                    puan
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
