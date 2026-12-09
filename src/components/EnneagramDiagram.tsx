import React from 'react';
import { ENNEAGRAM_DEFINITIONS, getCenterAccentTheme } from '../engine/enneagram';
import { EnneagramNumber } from '../types/npc';
import { GrimoireCard } from './GrimoireCard';

export interface EnneagramDiagramProps {
  coreType?: EnneagramNumber;
  wing?: EnneagramNumber;
  stressArrow?: EnneagramNumber;
  growthArrow?: EnneagramNumber;
  typeName?: string;
  instinctStack?: string;
  stressLevel?: number;
  onSelectType?: (typeNum: EnneagramNumber) => void;
}

const ALL_TYPES: EnneagramNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const EnneagramDiagram: React.FC<EnneagramDiagramProps> = ({
  coreType = 6,
  wing = 5,
  stressArrow = 3,
  growthArrow = 9,
  typeName = 'The Loyalist',
  instinctStack = 'sp/so',
  stressLevel = 50,
  onSelectType,
}) => {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 116;
  const nodeRadius = 18;
  const accentTheme = getCenterAccentTheme(coreType);

  const getNodeCoords = (num: EnneagramNumber) => {
    const index = num === 9 ? 0 : num;
    const angleDeg = -90 + index * 40;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(angleRad),
      y: cy + radius * Math.sin(angleRad),
    };
  };

  const getTrimmedLine = (
    fromNum: EnneagramNumber,
    toNum: EnneagramNumber,
    padStart = 20,
    padEnd = 24
  ) => {
    const p1 = getNodeCoords(fromNum);
    const p2 = getNodeCoords(toNum);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    return {
      x1: p1.x + ux * padStart,
      y1: p1.y + uy * padStart,
      x2: p2.x - ux * padEnd,
      y2: p2.y - uy * padEnd,
    };
  };

  const trianglePoints = ([9, 3, 6] as EnneagramNumber[])
    .map((n) => `${getNodeCoords(n).x},${getNodeCoords(n).y}`)
    .join(' ');

  const hexadPoints = ([1, 4, 2, 8, 5, 7] as EnneagramNumber[])
    .map((n) => `${getNodeCoords(n).x},${getNodeCoords(n).y}`)
    .join(' ');

  const stressLine = getTrimmedLine(coreType, stressArrow);
  const growthLine = getTrimmedLine(coreType, growthArrow);
  const wingArc = getTrimmedLine(coreType, wing, 18, 18);

  const isStressed = stressLevel > 70;
  const isIntegrated = stressLevel < 25;

  return (
    <GrimoireCard
      foilFrame
      watermark
      accentTheme={accentTheme}
      className="flex flex-col items-center p-5 text-[#1E1B18] select-none"
    >
      {/* Subtle Inner Art Deco Frame Header */}
      <div className="w-full flex items-center justify-between gap-3 mb-3 pb-2.5 border-b border-[#E6DCC6]">
        <div>
          <span
            className="text-[11px] font-bold uppercase tracking-widest"
            style={{ color: accentTheme.badgeText }}
          >
            ✦ Soul Ink Matrix
          </span>
          <h3 className="text-lg font-display font-bold text-[#1E1B18]">
            Type {coreType}w{wing} — {typeName}
          </h3>
        </div>
        <span
          className="px-3 py-1 text-xs font-mono font-bold tracking-wide uppercase rounded-full border shrink-0"
          style={{
            backgroundColor: accentTheme.badgeBg,
            color: accentTheme.badgeText,
            borderColor: accentTheme.badgeBorder,
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 0 0 1px rgba(212, 175, 55, 0.35)',
          }}
        >
          {instinctStack}
        </span>
      </div>

      {/* Illuminated SVG Canvas */}
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[320px] h-auto overflow-visible"
        role="img"
        aria-label={`Enneagram diagram highlighting Type ${coreType} with wing ${wing}`}
      >
        <defs>
          <marker
            id="arrow-stress-light"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="#DC2626" />
          </marker>

          <marker
            id="arrow-growth-light"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="#059669" />
          </marker>

          <radialGradient id="parchment-disc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="100%" stopColor="#F4EDE0" />
          </radialGradient>
        </defs>

        {/* Soft Parchment Astrolabe Backing */}
        <circle
          cx={cx}
          cy={cy}
          r={radius + 10}
          fill="url(#parchment-disc)"
          stroke="#E6DCC6"
          strokeWidth="1"
        />

        {/* Outer Gold Filigree Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#C59B27"
          strokeWidth="2"
        />

        {/* Base Inner Triangle (3-6-9) */}
        <polygon
          points={trianglePoints}
          fill="none"
          stroke="#D6C7A9"
          strokeWidth="1.5"
        />

        {/* Base Inner Hexad (1-4-2-8-5-7) */}
        <polygon
          points={hexadPoints}
          fill="none"
          stroke="#D6C7A9"
          strokeWidth="1.5"
        />

        {/* Wing Connection Highlight (Dashed Royal Amethyst) */}
        <line
          x1={wingArc.x1}
          y1={wingArc.y1}
          x2={wingArc.x2}
          y2={wingArc.y2}
          stroke="#7E22CE"
          strokeWidth="2.5"
          strokeDasharray="4 3"
          opacity="0.85"
        />

        {/* Growth / Integration Vector (Emerald Ink) */}
        <line
          x1={growthLine.x1}
          y1={growthLine.y1}
          x2={growthLine.x2}
          y2={growthLine.y2}
          stroke="#059669"
          strokeWidth={isIntegrated ? 3.5 : 2.2}
          opacity={isStressed ? 0.35 : 0.95}
          markerEnd="url(#arrow-growth-light)"
          className="transition-all duration-300"
        />

        {/* Stress / Disintegration Vector (Ruby Ink) */}
        <line
          x1={stressLine.x1}
          y1={stressLine.y1}
          x2={stressLine.x2}
          y2={stressLine.y2}
          stroke="#DC2626"
          strokeWidth={isStressed ? 3.5 : 2.2}
          opacity={isIntegrated ? 0.35 : 0.95}
          markerEnd="url(#arrow-stress-light)"
          className="transition-all duration-300"
        />

        {/* 9 Perimeter Medallions */}
        {ALL_TYPES.map((num) => {
          const { x, y } = getNodeCoords(num);
          const isCore = num === coreType;
          const isWing = num === wing;
          const isStressTarget = num === stressArrow;
          const isGrowthTarget = num === growthArrow;

          let fill = '#FFFDF9';
          let stroke = '#C59B27';
          let textColor = '#5C5346';
          let strokeWidth = 1.5;

          if (isCore) {
            fill = '#D97706';
            stroke = '#78350F';
            textColor = '#FFFFFF';
            strokeWidth = 2.5;
          } else if (isWing) {
            fill = '#F3E8FF';
            stroke = '#7E22CE';
            textColor = '#6B21A8';
            strokeWidth = 2;
          } else if (isStressTarget) {
            fill = '#FEE2E2';
            stroke = '#DC2626';
            textColor = '#991B1B';
            strokeWidth = 2;
          } else if (isGrowthTarget) {
            fill = '#D1FAE5';
            stroke = '#059669';
            textColor = '#065F46';
            strokeWidth = 2;
          }

          return (
            <g
              key={num}
              className={onSelectType ? 'cursor-pointer transition-all duration-300' : 'transition-all duration-300'}
              onClick={() => onSelectType?.(num)}
            >
              <title>{`Type ${num}: ${ENNEAGRAM_DEFINITIONS[num].title}${onSelectType ? ' (click to align sliders)' : ''}`}</title>
              <circle
                cx={x}
                cy={y}
                r={isCore ? nodeRadius + 2 : nodeRadius}
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textColor}
                fontSize={isCore ? '14' : '12'}
                fontWeight="700"
                fontFamily="Georgia, serif"
              >
                {num}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Jewel-Toned Legend Footer */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3 pt-3 border-t border-[#E6DCC6] w-full text-xs font-medium text-[#443C32]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] inline-block" aria-hidden="true" />
          <span>Core: Type {coreType}</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full border border-[#7E22CE] bg-[#F3E8FF] inline-block"
            aria-hidden="true"
          />
          <span>Wing: w{wing}</span>
        </div>
        <div className={`flex items-center gap-2 ${isStressed ? 'text-[#B91C1C] font-semibold' : ''}`}>
          <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] inline-block" aria-hidden="true" />
          <span>Stress → Type {stressArrow}</span>
        </div>
        <div className={`flex items-center gap-2 ${isIntegrated ? 'text-[#047857] font-semibold' : ''}`}>
          <span className="w-2.5 h-2.5 rounded-full bg-[#059669] inline-block" aria-hidden="true" />
          <span>Growth → Type {growthArrow}</span>
        </div>
      </div>
    </GrimoireCard>
  );
};
