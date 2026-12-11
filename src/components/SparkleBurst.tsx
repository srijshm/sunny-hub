import type { CSSProperties } from 'react';

interface SparkleBurstProps {
  burstKey: number;
}

const PARTICLES = [
  { tx: '-26px', ty: '-22px', rot: '-40deg', color: '#F59E0B', shape: 'star', size: 11 },
  { tx: '24px', ty: '-24px', rot: '45deg', color: '#38BDF8', shape: 'star', size: 10 },
  { tx: '30px', ty: '8px', rot: '70deg', color: '#FB923C', shape: 'dot', size: 7 },
  { tx: '-28px', ty: '12px', rot: '-65deg', color: '#FACC15', shape: 'dot', size: 7 },
  { tx: '4px', ty: '-30px', rot: '20deg', color: '#FB7185', shape: 'confetti', size: 8 },
  { tx: '-10px', ty: '26px', rot: '-35deg', color: '#0EA5E9', shape: 'confetti', size: 8 },
  { tx: '18px', ty: '22px', rot: '50deg', color: '#FBBF24', shape: 'star', size: 9 },
  { tx: '-16px', ty: '-6px', rot: '-25deg', color: '#FDBA74', shape: 'dot', size: 6 },
];

export function SparkleBurst({ burstKey }: SparkleBurstProps) {
  if (burstKey === 0) return null;

  return (
    <span
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      {PARTICLES.map((p, idx) => {
        const style = {
          '--tx': p.tx,
          '--ty': p.ty,
          '--rot': p.rot,
        } as CSSProperties;

        return (
          <span
            key={idx}
            style={style}
            className="animate-sparkle-particle absolute flex items-center justify-center"
          >
            {p.shape === 'star' ? (
              <svg width={p.size} height={p.size} viewBox="0 0 12 12">
                <path
                  d="M6 0L7.6 4.4L12 6L7.6 7.6L6 12L4.4 7.6L0 6L4.4 4.4L6 0Z"
                  fill={p.color}
                />
              </svg>
            ) : p.shape === 'confetti' ? (
              <span
                style={{
                  width: p.size,
                  height: p.size * 0.55,
                  backgroundColor: p.color,
                  borderRadius: '2px',
                  display: 'block',
                }}
              />
            ) : (
              <span
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  borderRadius: '9999px',
                  display: 'block',
                }}
              />
            )}
          </span>
        );
      })}
    </span>
  );
}
