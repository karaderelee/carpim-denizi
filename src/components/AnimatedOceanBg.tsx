import React from 'react';

const BUBBLES = [
  { left: '6%', size: 18, dur: '9s', delay: '0s' },
  { left: '15%', size: 28, dur: '12s', delay: '2s' },
  { left: '26%', size: 14, dur: '8s', delay: '4s' },
  { left: '38%', size: 22, dur: '11s', delay: '1s' },
  { left: '52%', size: 16, dur: '10s', delay: '3s' },
  { left: '66%', size: 26, dur: '13s', delay: '0.5s' },
  { left: '78%', size: 15, dur: '9.5s', delay: '5s' },
  { left: '88%', size: 24, dur: '11.5s', delay: '2.5s' },
  { left: '94%', size: 12, dur: '8.5s', delay: '6s' },
];

export const AnimatedOceanBg: React.FC = () => {
  return (
    <div className="ocean-bubbles-bg" aria-hidden="true">
      {/* Sun rays */}
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '65%',
          opacity: 0.22,
        }}
      >
        <defs>
          <linearGradient id="rayGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="100,0 220,0 340,600 180,600" fill="url(#rayGrad)" />
        <polygon points="440,0 590,0 740,600 540,600" fill="url(#rayGrad)" />
        <polygon points="820,0 950,0 1120,600 940,600" fill="url(#rayGrad)" />
      </svg>

      {/* Background swimming fish silhouettes */}
      <svg
        className="menu-fish-swim"
        width="96"
        height="58"
        viewBox="0 0 96 58"
        style={{ top: '22%', '--dur': '22s', '--delay': '0s' } as React.CSSProperties}
      >
        <path d="M24 29 L4 12 Q12 29 4 46 Z" fill="#bae6fd" />
        <ellipse cx="56" cy="29" rx="34" ry="20" fill="#bae6fd" />
      </svg>
      <svg
        className="menu-fish-swim"
        width="74"
        height="46"
        viewBox="0 0 96 58"
        style={{ top: '58%', '--dur': '28s', '--delay': '-10s' } as React.CSSProperties}
      >
        <path d="M24 29 L4 12 Q12 29 4 46 Z" fill="#fed7aa" />
        <ellipse cx="56" cy="29" rx="34" ry="20" fill="#fed7aa" />
      </svg>

      {/* Rising bubbles */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="ocean-bubble"
          style={
            {
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              '--dur': b.dur,
              '--delay': b.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Sandy seabed & coral silhouette */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '110px',
        }}
      >
        <defs>
          <linearGradient id="sandGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        <path
          d="M0,95 Q280,35 580,82 T1140,74 T1440,86 L1440,160 L0,160 Z"
          fill="rgba(7, 36, 66, 0.35)"
        />
        <path
          d="M0,112 Q320,66 720,104 T1440,94 L1440,160 L0,160 Z"
          fill="url(#sandGrad)"
        />
      </svg>
    </div>
  );
};
