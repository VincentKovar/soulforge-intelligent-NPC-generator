import React from 'react';
import { CenterAccentTheme } from '../engine/enneagram';

interface GrimoireCardProps {
  children: React.ReactNode;
  className?: string;
  ornaments?: boolean;
  foilFrame?: boolean;
  watermark?: boolean;
  accentTheme?: CenterAccentTheme;
  id?: string;
}

const CornerFlourish: React.FC<{ className: string; color?: string }> = ({
  className,
  color = '#C59B27',
}) => (
  <svg
    viewBox="0 0 24 24"
    className={`w-4 h-4 pointer-events-none select-none z-20 ${className}`}
    style={{ color }}
    aria-hidden="true"
  >
    <path d="M2 2 L10 2 L2 10 Z" fill="currentColor" fillOpacity="0.16" />
    <path d="M2 2 L14 2 M2 2 L2 14" stroke="currentColor" strokeWidth="1.2" fill="none" />
    <polygon points="6,6 9,4 11,6 9,8" fill="currentColor" fillOpacity="0.85" />
  </svg>
);

const AstrolabeWatermark: React.FC<{ color: string }> = ({ color }) => (
  <svg
    viewBox="0 0 320 320"
    className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-[0.045] z-0"
    style={{ color }}
    aria-hidden="true"
    preserveAspectRatio="xMidYMid slice"
  >
    <g transform="translate(160,160)" fill="none" stroke="currentColor">
      <circle r="138" strokeWidth="1" strokeDasharray="3 5" />
      <circle r="112" strokeWidth="1.25" />
      <circle r="76" strokeWidth="1" strokeDasharray="2 4" />
      <circle r="40" strokeWidth="1" />
      <polygon points="0,-138 14,-22 138,0 14,22 0,138 -14,22 -138,0 -14,-22" strokeWidth="1" />
      <polygon points="98,-98 20,0 98,98 0,20 -98,98 -20,0 -98,-98 0,-20" strokeWidth="0.9" />
      <line x1="-148" y1="0" x2="148" y2="0" strokeWidth="0.75" />
      <line x1="0" y1="-148" x2="0" y2="148" strokeWidth="0.75" />
    </g>
  </svg>
);

export const GrimoireCard: React.FC<GrimoireCardProps> = ({
  children,
  className = '',
  ornaments = true,
  foilFrame = false,
  watermark = false,
  accentTheme,
  id,
}) => {
  if (foilFrame && accentTheme) {
    return (
      <div
        id={id}
        className="relative rounded-2xl p-[2px] transition-all duration-300"
        style={{
          background: accentTheme.borderGradient,
          boxShadow: accentTheme.cardShadow,
        }}
      >
        <div
          className={`relative rounded-[14px] bg-[#FFFDF9] overflow-hidden ${className}`}
        >
          {/* 4px Inner Inset Frame */}
          <div
            className="pointer-events-none absolute inset-[4px] rounded-[11px] z-10"
            style={{ border: '1px solid rgba(212, 175, 55, 0.35)' }}
            aria-hidden="true"
          />

          {/* Subtle Astrolabe / Starburst Watermark */}
          {watermark && <AstrolabeWatermark color={accentTheme.solidBorder} />}

          {/* 4-Point Corner Diamond Glyphs (✦) */}
          {ornaments && (
            <>
              <span
                className="pointer-events-none select-none absolute top-2 left-2.5 text-[11px] leading-none z-20"
                style={{ color: accentTheme.solidBorder }}
                aria-hidden="true"
              >
                ✦
              </span>
              <span
                className="pointer-events-none select-none absolute top-2 right-2.5 text-[11px] leading-none z-20"
                style={{ color: accentTheme.solidBorder }}
                aria-hidden="true"
              >
                ✦
              </span>
              <span
                className="pointer-events-none select-none absolute bottom-2 right-2.5 text-[11px] leading-none z-20"
                style={{ color: accentTheme.solidBorder }}
                aria-hidden="true"
              >
                ✦
              </span>
              <span
                className="pointer-events-none select-none absolute bottom-2 left-2.5 text-[11px] leading-none z-20"
                style={{ color: accentTheme.solidBorder }}
                aria-hidden="true"
              >
                ✦
              </span>
            </>
          )}

          <div className="relative z-10">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      className={`relative grimoire-card rounded-xl overflow-hidden ${className}`}
      style={accentTheme ? { boxShadow: accentTheme.cardShadow } : undefined}
    >
      {watermark && (
        <AstrolabeWatermark color={accentTheme?.solidBorder ?? '#C59B27'} />
      )}
      {ornaments && (
        <>
          <CornerFlourish
            className="absolute top-2 left-2"
            color={accentTheme?.solidBorder ?? '#C59B27'}
          />
          <CornerFlourish
            className="absolute top-2 right-2 rotate-90"
            color={accentTheme?.solidBorder ?? '#C59B27'}
          />
          <CornerFlourish
            className="absolute bottom-2 right-2 rotate-180"
            color={accentTheme?.solidBorder ?? '#C59B27'}
          />
          <CornerFlourish
            className="absolute bottom-2 left-2 -rotate-90"
            color={accentTheme?.solidBorder ?? '#C59B27'}
          />
        </>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
