import React, { useState } from 'react';
import { Music, Sparkles, Timer, Trash2, Volume2, X } from 'lucide-react';
import { ROUND_DURATION_OPTIONS } from '../engine/difficulty';
import { soundManager } from '../engine/soundManager';
import type { GameSettings, RoundDurationSec } from '../engine/types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: 'soundEnabled' | 'musicEnabled' | 'reducedMotion') => {
    soundManager.unlock();
    soundManager.playMenuClick();
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const selectDuration = (duration: RoundDurationSec) => {
    soundManager.unlock();
    soundManager.playMenuClick();
    onUpdateSettings({
      ...settings,
      roundDurationSec: duration,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Ayarlar">
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: 440,
          padding: '22px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
            Ayarlar
          </h2>
          <button
            type="button"
            className="stat-chip"
            onClick={() => {
              soundManager.playMenuClick();
              onClose();
            }}
            aria-label="Kapat"
            style={{ color: '#ffffff', cursor: 'pointer', padding: '6px 10px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Sound Effects */}
        <button
          type="button"
          onClick={() => toggle('soundEnabled')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '13px 16px',
            borderRadius: 16,
            background: 'rgba(15, 23, 42, 0.55)',
            border: '2px solid rgba(186,230,253,0.22)',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '1rem',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Volume2 size={20} color="#38bdf8" />
            Ses Efektleri
          </span>
          <span style={{ color: settings.soundEnabled ? '#4ade80' : '#f87171' }}>
            {settings.soundEnabled ? 'AÇIK' : 'KAPALI'}
          </span>
        </button>

        {/* Background Music */}
        <button
          type="button"
          onClick={() => toggle('musicEnabled')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '13px 16px',
            borderRadius: 16,
            background: 'rgba(15, 23, 42, 0.55)',
            border: '2px solid rgba(186,230,253,0.22)',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '1rem',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Music size={20} color="#c084fc" />
            Arka Plan Müziği
          </span>
          <span style={{ color: settings.musicEnabled ? '#4ade80' : '#94a3b8' }}>
            {settings.musicEnabled ? 'AÇIK' : 'KAPALI'}
          </span>
        </button>

        {/* Round Duration */}
        <div
          style={{
            padding: '13px 16px',
            borderRadius: 16,
            background: 'rgba(15, 23, 42, 0.55)',
            border: '2px solid rgba(186,230,253,0.22)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 800 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Timer size={20} color="#4ade80" />
              Oyun Süresi
            </span>
            <span style={{ color: '#fde047', fontSize: '0.92rem' }}>
              {settings.roundDurationSec} saniye
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {ROUND_DURATION_OPTIONS.map((sec) => {
              const active = settings.roundDurationSec === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => selectDuration(sec)}
                  style={{
                    padding: '9px 6px',
                    borderRadius: 12,
                    fontWeight: 900,
                    fontSize: '0.92rem',
                    color: active ? '#0f172a' : '#ffffff',
                    background: active
                      ? 'linear-gradient(180deg, #fde047 0%, #f59e0b 100%)'
                      : 'rgba(30, 58, 95, 0.75)',
                    border: active ? '2px solid #ffffff' : '1.5px solid rgba(186,230,253,0.28)',
                    transition: 'transform 0.1s ease',
                  }}
                >
                  {sec} sn
                </button>
              );
            })}
          </div>
        </div>

        {/* Reduced Motion */}
        <button
          type="button"
          onClick={() => toggle('reducedMotion')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '13px 16px',
            borderRadius: 16,
            background: 'rgba(15, 23, 42, 0.55)',
            border: '2px solid rgba(186,230,253,0.22)',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '1rem',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={20} color="#fde047" />
            Animasyonları Azalt
          </span>
          <span style={{ color: settings.reducedMotion ? '#4ade80' : '#94a3b8' }}>
            {settings.reducedMotion ? 'AÇIK' : 'KAPALI'}
          </span>
        </button>

        {/* Reset Progress */}
        <div
          style={{
            borderTop: '1px solid rgba(186, 230, 253, 0.2)',
            paddingTop: 12,
            marginTop: 4,
          }}
        >
          {!confirmReset ? (
            <button
              type="button"
              className="game-btn btn-danger"
              style={{ width: '100%', padding: '11px 18px', fontSize: '0.95rem' }}
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={18} />
              İlerlemeyi Sıfırla
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}>
              <div style={{ fontSize: '0.88rem', color: '#fca5a5', fontWeight: 700 }}>
                Tüm puanlar, başarılar ve istatistikler silinsin mi?
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="game-btn btn-danger"
                  style={{ flex: 1, padding: '10px', fontSize: '0.9rem' }}
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Evet, Sıfırla
                </button>
                <button
                  type="button"
                  className="game-btn btn-slate"
                  style={{ flex: 1, padding: '10px', fontSize: '0.9rem' }}
                  onClick={() => setConfirmReset(false)}
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
