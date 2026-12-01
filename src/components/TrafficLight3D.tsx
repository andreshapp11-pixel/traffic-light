import React from 'react';
import { TrafficLightStatus } from '../types';

interface TrafficLight3DProps {
  status: TrafficLightStatus;
  points: number;
  size?: 'large' | 'mini';
}

function getLargePointFontSize(points: number): string {
  const digits = String(points).length;
  if (digits === 1) return 'clamp(2.25rem, min(9.5dvh, 18vw), 6.5rem)';
  if (digits === 2) return 'clamp(1.85rem, min(7.8dvh, 15vw), 5.25rem)';
  if (digits === 3) return 'clamp(1.5rem, min(6dvh, 12vw), 4rem)';
  return 'clamp(1.25rem, min(4.8dvh, 9.5vw), 3.25rem)';
}

function getMiniPointFontClass(points: number): string {
  const digits = String(points).length;
  if (digits === 1) return 'text-[10px]';
  if (digits === 2) return 'text-[9px]';
  return 'text-[8px]';
}

export const TrafficLight3D: React.FC<TrafficLight3DProps> = ({
  status,
  points,
  size = 'large',
}) => {
  const isLarge = size === 'large';
  const isRed = status === 'red';
  const isOrange = status === 'orange';
  const isGreen = status === 'green';

  if (!isLarge) {
    return (
      <div
        className="relative flex flex-col items-center gap-1.5 rounded-xl p-1.5 select-none shrink-0"
        style={{
          background: 'linear-gradient(155deg, #242b3d 0%, #141925 55%, #0c1018 100%)',
          boxShadow:
            'inset 0 1px 0.5px rgba(255,255,255,0.14), inset 0 -1px 2px rgba(0,0,0,0.8), 0 6px 14px rgba(0,0,0,0.55)',
          border: '1px solid rgba(148, 163, 184, 0.14)',
        }}
        aria-hidden="true"
      >
        {/* MINI RED */}
        <div
          className="relative flex items-center justify-center w-6 h-6 rounded-full transition-all duration-200 overflow-hidden"
          style={{
            background: isRed
              ? 'radial-gradient(circle at 38% 35%, #ff6b78 0%, #ef233c 55%, #991b1b 100%)'
              : 'radial-gradient(circle at 50% 45%, #301216 0%, #1c090c 75%, #120507 100%)',
            boxShadow: isRed
              ? '0 0 12px rgba(239, 68, 68, 0.85), 0 0 24px rgba(220, 38, 38, 0.45), inset 0 1px 2px rgba(255,255,255,0.45)'
              : 'inset 0 2px 4px rgba(0,0,0,0.85)',
          }}
        >
          <div className="absolute inset-0 lens-texture-mini opacity-60 pointer-events-none" />
          <div
            className="absolute top-0.5 left-1 w-2.5 h-1 rounded-full pointer-events-none"
            style={{
              background: isRed
                ? 'rgba(255,255,255,0.45)'
                : 'rgba(255,255,255,0.08)',
              transform: 'rotate(-20deg)',
            }}
          />
          {isRed && points > 0 && (
            <span
              className={`relative z-10 font-display font-extrabold text-white tabular-nums leading-none ${getMiniPointFontClass(points)}`}
              style={{ textShadow: '0 1px 3px rgba(69, 10, 10, 0.9)' }}
            >
              {points}
            </span>
          )}
        </div>

        {/* MINI ORANGE */}
        <div
          className="relative flex items-center justify-center w-6 h-6 rounded-full transition-all duration-200 overflow-hidden"
          style={{
            background: isOrange
              ? 'radial-gradient(circle at 38% 35%, #ffd07b 0%, #f97316 55%, #9a3412 100%)'
              : 'radial-gradient(circle at 50% 45%, #301d0a 0%, #1c1005 75%, #110903 100%)',
            boxShadow: isOrange
              ? '0 0 12px rgba(249, 115, 22, 0.85), 0 0 24px rgba(234, 88, 12, 0.45), inset 0 1px 2px rgba(255,255,255,0.45)'
              : 'inset 0 2px 4px rgba(0,0,0,0.85)',
          }}
        >
          <div className="absolute inset-0 lens-texture-mini opacity-60 pointer-events-none" />
          <div
            className="absolute top-0.5 left-1 w-2.5 h-1 rounded-full pointer-events-none"
            style={{
              background: isOrange
                ? 'rgba(255,255,255,0.45)'
                : 'rgba(255,255,255,0.08)',
              transform: 'rotate(-20deg)',
            }}
          />
        </div>

        {/* MINI GREEN */}
        <div
          className="relative flex items-center justify-center w-6 h-6 rounded-full transition-all duration-200 overflow-hidden"
          style={{
            background: isGreen
              ? 'radial-gradient(circle at 38% 35%, #86efac 0%, #10b981 55%, #065f46 100%)'
              : 'radial-gradient(circle at 50% 45%, #0c2619 0%, #07170f 75%, #040d09 100%)',
            boxShadow: isGreen
              ? '0 0 12px rgba(16, 185, 129, 0.85), 0 0 24px rgba(5, 150, 105, 0.45), inset 0 1px 2px rgba(255,255,255,0.45)'
              : 'inset 0 2px 4px rgba(0,0,0,0.85)',
          }}
        >
          <div className="absolute inset-0 lens-texture-mini opacity-60 pointer-events-none" />
          <div
            className="absolute top-0.5 left-1 w-2.5 h-1 rounded-full pointer-events-none"
            style={{
              background: isGreen
                ? 'rgba(255,255,255,0.45)'
                : 'rgba(255,255,255,0.08)',
              transform: 'rotate(-20deg)',
            }}
          />
        </div>
      </div>
    );
  }

  const circleDimension = 'clamp(74px, min(18.5dvh, 38vw), 210px)';

  return (
    <div
      className="relative flex flex-col items-center select-none"
      aria-label={`Traffic light: ${status}${isRed && points > 0 ? `, ${points} points` : ''}`}
    >
      {/* Top Signal Cap */}
      <div
        className="rounded-t-xl border-x border-t border-slate-700/45"
        style={{
          width: 'clamp(58px, min(11dvh, 22vw), 116px)',
          height: 'clamp(8px, 1.3dvh, 16px)',
          background: 'linear-gradient(180deg, #2b3449 0%, #161c28 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
        }}
      />

      {/* Main 3D Signal Housing */}
      <div
        className="relative flex flex-col items-center"
        style={{
          gap: 'clamp(12px, 1.9dvh, 26px)',
          padding: 'clamp(16px, 2.4dvh, 34px) clamp(20px, 3dvh, 44px)',
          borderRadius: 'clamp(1.75rem, 3.6dvh, 3rem)',
          background: 'linear-gradient(160deg, #283145 0%, #151b29 42%, #0b0f17 100%)',
          boxShadow:
            'inset 0 2px 1.5px rgba(255, 255, 255, 0.18), inset 0 -6px 14px rgba(0, 0, 0, 0.9), 0 36px 90px -16px rgba(0, 0, 0, 0.92), 0 0 0 1.5px rgba(148, 163, 184, 0.18)',
        }}
      >
        {/* Inner Housing Bevel */}
        <div
          className="absolute inset-2.5 pointer-events-none"
          style={{
            borderRadius: 'clamp(1.35rem, 2.9dvh, 2.45rem)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            boxShadow: 'inset 0 3px 16px rgba(0, 0, 0, 0.72)',
          }}
        />

        {/* TOP LIGHT: RED */}
        <div className="relative flex items-center justify-center">
          {/* 3D Hood / Visor */}
          <div
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-t-full pointer-events-none z-20"
            style={{
              width: 'calc(100% + 14px)',
              height: '52%',
              background: 'linear-gradient(180deg, #1f273a 0%, rgba(12, 16, 24, 0.94) 50%, transparent 100%)',
              boxShadow: 'inset 0 2px 3px rgba(255, 255, 255, 0.14)',
              maskImage: 'linear-gradient(to bottom, black 24%, transparent 66%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 24%, transparent 66%)',
            }}
          />
          {/* Recessed Socket */}
          <div
            className="relative flex items-center justify-center rounded-full"
            style={{
              width: circleDimension,
              height: circleDimension,
              padding: 'clamp(6px, 0.9dvh, 12px)',
              background: 'linear-gradient(180deg, #06080d 0%, #121724 100%)',
              boxShadow: isRed
                ? 'inset 0 8px 18px rgba(0,0,0,0.92), 0 0 40px rgba(239, 68, 68, 0.35)'
                : 'inset 0 8px 18px rgba(0,0,0,0.96), 0 1px 0 rgba(255,255,255,0.07)',
            }}
          >
            {/* Optical Glass Lens */}
            <div
              className="relative flex items-center justify-center w-full h-full rounded-full transition-all duration-200 ease-out overflow-hidden"
              style={{
                background: isRed
                  ? 'radial-gradient(circle at 42% 38%, #ff8590 0%, #f42c44 42%, #dc2626 74%, #7f1d1d 100%)'
                  : 'radial-gradient(circle at 50% 45%, #381318 0%, #1e080b 68%, #100406 100%)',
                boxShadow: isRed
                  ? '0 0 45px rgba(239, 68, 68, 0.95), 0 0 110px rgba(220, 38, 38, 0.65), 0 0 160px rgba(239, 68, 68, 0.3), inset 0 4px 12px rgba(255, 255, 255, 0.5), inset 0 -10px 22px rgba(127, 29, 29, 0.75)'
                  : 'inset 0 10px 22px rgba(0, 0, 0, 0.88), inset 0 -2px 8px rgba(255, 100, 100, 0.05)',
              }}
            >
              <div className="absolute inset-0 lens-texture opacity-75 pointer-events-none" />
              <div
                className="absolute top-[9%] left-[15%] w-[36%] h-[16%] rounded-full pointer-events-none transition-opacity duration-200"
                style={{
                  background: isRed
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.06) 100%)'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.01) 100%)',
                  transform: 'rotate(-24deg)',
                }}
              />
              {isRed && (
                <div
                  className="absolute bottom-[6%] inset-x-[18%] h-[12%] rounded-full pointer-events-none"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(254, 202, 202, 0.5) 0%, transparent 75%)',
                  }}
                />
              )}
              {/* NUMERICAL SCORE DIRECTLY INSIDE THE CENTER OF THE ACTIVE RED CIRCLE */}
              {isRed && points > 0 && (
                <span
                  className="relative z-10 font-display font-extrabold text-white tabular-nums leading-none tracking-tight select-none"
                  style={{
                    fontSize: getLargePointFontSize(points),
                    textShadow:
                      '0 3px 16px rgba(69, 10, 10, 0.95), 0 0 28px rgba(255, 255, 255, 0.5)',
                  }}
                >
                  {points}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE LIGHT: ORANGE */}
        <div className="relative flex items-center justify-center">
          {/* 3D Hood / Visor */}
          <div
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-t-full pointer-events-none z-20"
            style={{
              width: 'calc(100% + 14px)',
              height: '52%',
              background: 'linear-gradient(180deg, #1f273a 0%, rgba(12, 16, 24, 0.94) 50%, transparent 100%)',
              boxShadow: 'inset 0 2px 3px rgba(255, 255, 255, 0.14)',
              maskImage: 'linear-gradient(to bottom, black 24%, transparent 66%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 24%, transparent 66%)',
            }}
          />
          {/* Recessed Socket */}
          <div
            className="relative flex items-center justify-center rounded-full"
            style={{
              width: circleDimension,
              height: circleDimension,
              padding: 'clamp(6px, 0.9dvh, 12px)',
              background: 'linear-gradient(180deg, #06080d 0%, #121724 100%)',
              boxShadow: isOrange
                ? 'inset 0 8px 18px rgba(0,0,0,0.92), 0 0 40px rgba(249, 115, 22, 0.35)'
                : 'inset 0 8px 18px rgba(0,0,0,0.96), 0 1px 0 rgba(255,255,255,0.07)',
            }}
          >
            {/* Optical Glass Lens */}
            <div
              className="relative flex items-center justify-center w-full h-full rounded-full transition-all duration-200 ease-out overflow-hidden"
              style={{
                background: isOrange
                  ? 'radial-gradient(circle at 42% 38%, #ffe094 0%, #fb923c 42%, #ea580c 74%, #9a3412 100%)'
                  : 'radial-gradient(circle at 50% 45%, #38210a 0%, #1c1005 68%, #0f0802 100%)',
                boxShadow: isOrange
                  ? '0 0 45px rgba(249, 115, 22, 0.95), 0 0 110px rgba(234, 88, 12, 0.65), 0 0 160px rgba(249, 115, 22, 0.3), inset 0 4px 12px rgba(255, 255, 255, 0.5), inset 0 -10px 22px rgba(124, 45, 18, 0.75)'
                  : 'inset 0 10px 22px rgba(0, 0, 0, 0.88), inset 0 -2px 8px rgba(251, 146, 60, 0.05)',
              }}
            >
              <div className="absolute inset-0 lens-texture opacity-75 pointer-events-none" />
              <div
                className="absolute top-[9%] left-[15%] w-[36%] h-[16%] rounded-full pointer-events-none transition-opacity duration-200"
                style={{
                  background: isOrange
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.06) 100%)'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.01) 100%)',
                  transform: 'rotate(-24deg)',
                }}
              />
              {isOrange && (
                <div
                  className="absolute bottom-[6%] inset-x-[18%] h-[12%] rounded-full pointer-events-none"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(254, 215, 170, 0.52) 0%, transparent 75%)',
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM LIGHT: GREEN */}
        <div className="relative flex items-center justify-center">
          {/* 3D Hood / Visor */}
          <div
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-t-full pointer-events-none z-20"
            style={{
              width: 'calc(100% + 14px)',
              height: '52%',
              background: 'linear-gradient(180deg, #1f273a 0%, rgba(12, 16, 24, 0.94) 50%, transparent 100%)',
              boxShadow: 'inset 0 2px 3px rgba(255, 255, 255, 0.14)',
              maskImage: 'linear-gradient(to bottom, black 24%, transparent 66%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 24%, transparent 66%)',
            }}
          />
          {/* Recessed Socket */}
          <div
            className="relative flex items-center justify-center rounded-full"
            style={{
              width: circleDimension,
              height: circleDimension,
              padding: 'clamp(6px, 0.9dvh, 12px)',
              background: 'linear-gradient(180deg, #06080d 0%, #121724 100%)',
              boxShadow: isGreen
                ? 'inset 0 8px 18px rgba(0,0,0,0.92), 0 0 40px rgba(16, 185, 129, 0.35)'
                : 'inset 0 8px 18px rgba(0,0,0,0.96), 0 1px 0 rgba(255,255,255,0.07)',
            }}
          >
            {/* Optical Glass Lens */}
            <div
              className="relative flex items-center justify-center w-full h-full rounded-full transition-all duration-200 ease-out overflow-hidden"
              style={{
                background: isGreen
                  ? 'radial-gradient(circle at 42% 38%, #bbf7d0 0%, #34d399 42%, #059669 74%, #064e3b 100%)'
                  : 'radial-gradient(circle at 50% 45%, #0d2b1c 0%, #071810 68%, #040c08 100%)',
                boxShadow: isGreen
                  ? '0 0 45px rgba(16, 185, 129, 0.95), 0 0 110px rgba(5, 150, 105, 0.65), 0 0 160px rgba(16, 185, 129, 0.3), inset 0 4px 12px rgba(255, 255, 255, 0.5), inset 0 -10px 22px rgba(6, 78, 59, 0.75)'
                  : 'inset 0 10px 22px rgba(0, 0, 0, 0.88), inset 0 -2px 8px rgba(52, 211, 153, 0.05)',
              }}
            >
              <div className="absolute inset-0 lens-texture opacity-75 pointer-events-none" />
              <div
                className="absolute top-[9%] left-[15%] w-[36%] h-[16%] rounded-full pointer-events-none transition-opacity duration-200"
                style={{
                  background: isGreen
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.06) 100%)'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.01) 100%)',
                  transform: 'rotate(-24deg)',
                }}
              />
              {isGreen && (
                <div
                  className="absolute bottom-[6%] inset-x-[18%] h-[12%] rounded-full pointer-events-none"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(167, 243, 208, 0.52) 0%, transparent 75%)',
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
