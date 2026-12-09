import React from 'react';
import { CalibrationSliders, ComputedEnneagram, EnneagramNumber, InstinctCode } from '../types/npc';
import { EnneagramDiagram } from './EnneagramDiagram';
import {
  ENNEAGRAM_DEFINITIONS,
  getCenterAccentTheme,
  getCenterInkTheme,
  getSlidersForType,
} from '../engine/enneagram';
import { GrimoireCard } from './GrimoireCard';

interface CalibrationModuleProps {
  calibration: CalibrationSliders;
  enneagram: ComputedEnneagram;
  npcName: string;
  npcRole: string;
  stressLevel: number;
  isHighTrustScene?: boolean;
  onChangeCalibration: (updated: CalibrationSliders) => void;
  onNextStage: () => void;
}

interface SliderSpec {
  key: keyof CalibrationSliders;
  index: string;
  label: string;
  min: number;
  max: number;
  leftAnchor: string;
  midAnchor: string;
  rightAnchor: string;
  unitSuffix?: string;
}

const SLIDER_SPECS: SliderSpec[] = [
  {
    key: 'centerAxis',
    index: '01',
    label: 'Center of Intelligence Axis',
    min: 0,
    max: 100,
    leftAnchor: 'Gut · Instinctive Action',
    midAnchor: 'Heart · Image & Connection',
    rightAnchor: 'Head · Analysis & Security',
  },
  {
    key: 'conflictStrategy',
    index: '02',
    label: 'Conflict Strategy (Horneyan Triads)',
    min: 0,
    max: 100,
    leftAnchor: 'Compliant · Duty-Bound',
    midAnchor: 'Assertive · Dominant',
    rightAnchor: 'Withdrawn · Detached',
  },
  {
    key: 'emotionalRegulation',
    index: '03',
    label: 'Emotional Regulation (Harmonic Groups)',
    min: 0,
    max: 100,
    leftAnchor: 'Competency · Repressed',
    midAnchor: 'Positive · Reframing',
    rightAnchor: 'Reactive · Intense',
  },
  {
    key: 'coreFearTrigger',
    index: '04',
    label: 'Core Fear Trigger',
    min: 0,
    max: 100,
    leftAnchor: 'Corrupt / Unworthy',
    midAnchor: 'Helpless / Controlled',
    rightAnchor: 'Isolated / Unprepared',
  },
  {
    key: 'socialOrientation',
    index: '05',
    label: 'Social Orientation (Instincts)',
    min: 0,
    max: 100,
    leftAnchor: 'Self-Preservation (sp)',
    midAnchor: 'Social / Status (so)',
    rightAnchor: 'One-to-One / Intensity (sx)',
  },
  {
    key: 'mentalHealthLevel',
    index: '06',
    label: 'Baseline Mental Health Level',
    min: 1,
    max: 9,
    leftAnchor: '1 · Healthy / Integrated',
    midAnchor: '5 · Average / Defensive',
    rightAnchor: '9 · Unhealthy / Compulsive',
    unitSuffix: '/9',
  },
];

const INSTINCT_GEM_META: Record<
  InstinctCode,
  { name: string; hex: string; facetHex: string }
> = {
  sp: { name: 'Self-Preservation', hex: '#D97706', facetHex: '#FBBF24' },
  so: { name: 'Social', hex: '#1D4ED8', facetHex: '#60A5FA' },
  sx: { name: 'One-to-One', hex: '#B91C1C', facetHex: '#F87171' },
};

const CenterCrestSigil: React.FC<{
  center: 'Gut' | 'Heart' | 'Head';
  primaryHex: string;
  secondaryHex: string;
}> = ({ center, primaryHex, secondaryHex }) => {
  return (
    <svg viewBox="0 0 88 100" className="w-20 h-24 shrink-0 select-none" aria-hidden="true">
      {/* Romanesque / Art Deco Arched Portrait Crest Frame */}
      <path
        d="M6 94 L6 42 A38 38 0 0 1 82 42 L82 94 Z"
        fill="#FAF4E4"
        stroke="#C59B27"
        strokeWidth="2"
      />
      <path
        d="M11 89 L11 43 A33 33 0 0 1 77 43 L77 89 Z"
        fill="none"
        stroke="#E4D4AE"
        strokeWidth="1"
      />
      {/* Top Keystone Star */}
      <polygon points="44,8 47,14 44,20 41,14" fill="#C59B27" />

      {center === 'Gut' && (
        <g>
          {/* Flaming Compass Blade */}
          <circle cx="44" cy="54" r="20" fill="none" stroke={secondaryHex} strokeWidth="1.25" strokeDasharray="3 2" />
          <polygon points="44,26 51,54 44,80 37,54" fill={primaryHex} fillOpacity="0.9" stroke="#C59B27" strokeWidth="1" />
          <polygon points="24,54 44,48 64,54 44,60" fill={secondaryHex} fillOpacity="0.85" />
          <circle cx="44" cy="54" r="4.5" fill="#FFFDF9" stroke="#C59B27" strokeWidth="1.5" />
        </g>
      )}

      {center === 'Heart' && (
        <g>
          {/* Sovereign Chalice & Faceted Rose */}
          <circle cx="44" cy="54" r="20" fill="none" stroke={secondaryHex} strokeWidth="1.25" strokeDasharray="3 2" />
          <polygon points="44,30 60,48 44,76 28,48" fill={primaryHex} fillOpacity="0.88" stroke="#C59B27" strokeWidth="1.25" />
          <polygon points="44,37 53,48 44,66 35,48" fill={secondaryHex} fillOpacity="0.7" />
          <circle cx="44" cy="48" r="4" fill="#FFFDF9" stroke="#C59B27" strokeWidth="1.25" />
        </g>
      )}

      {center === 'Head' && (
        <g>
          {/* Astral Astrolabe & Vigilant Eye */}
          <circle cx="44" cy="54" r="21" fill="none" stroke={primaryHex} strokeWidth="1.5" />
          <circle cx="44" cy="54" r="14" fill="none" stroke={secondaryHex} strokeWidth="1.25" strokeDasharray="2 2" />
          <path d="M22 54 Q44 36 66 54 Q44 72 22 54 Z" fill={primaryHex} fillOpacity="0.88" stroke="#C59B27" strokeWidth="1.2" />
          <circle cx="44" cy="54" r="6" fill="#FFFDF9" stroke={secondaryHex} strokeWidth="1.75" />
          <circle cx="44" cy="54" r="2.5" fill={primaryHex} />
        </g>
      )}
    </svg>
  );
};

const InlaidGemBadge: React.FC<{
  code: InstinctCode;
  rank: 'Primary' | 'Secondary';
  badgeBg?: string;
  badgeBorder?: string;
  badgeText?: string;
}> = ({ code, rank, badgeBg = '#FAF5E7', badgeBorder = '#D4AF37', badgeText = '#1E1B18' }) => {
  const gem = INSTINCT_GEM_META[code];
  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
      style={{
        backgroundColor: badgeBg,
        borderColor: badgeBorder,
        boxShadow:
          'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 0 0 1px rgba(212, 175, 55, 0.35)',
      }}
    >
      <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" aria-hidden="true">
        {/* Gold Bezel */}
        <polygon points="10,1 18,6 18,14 10,19 2,14 2,6" fill="#D4AF37" />
        {/* Faceted Jewel */}
        <polygon points="10,3 16,7 16,13 10,17 4,13 4,7" fill={gem.hex} />
        <polygon points="10,3 14,7 10,11 6,7" fill={gem.facetHex} fillOpacity="0.65" />
      </svg>
      <span className="font-mono text-xs font-bold" style={{ color: badgeText }}>
        {code}
      </span>
      <span className="text-[11px] text-[#5C5346]">
        {gem.name} ({rank})
      </span>
    </div>
  );
};

export const CalibrationModule: React.FC<CalibrationModuleProps> = ({
  calibration,
  enneagram,
  npcName,
  npcRole,
  stressLevel,
  isHighTrustScene = false,
  onChangeCalibration,
  onNextStage,
}) => {
  const handleSlider = (key: keyof CalibrationSliders, value: number) => {
    onChangeCalibration({ ...calibration, [key]: value });
  };

  const handleSelectDiagramType = (typeNum: EnneagramNumber) => {
    const snapped = getSlidersForType(typeNum);
    onChangeCalibration({ ...calibration, ...snapped });
  };

  const inkTheme = getCenterInkTheme(enneagram.coreType);
  const accentTheme = getCenterAccentTheme(enneagram.coreType);
  const topMatches = enneagram.topMatches;
  const confidenceGap =
    topMatches.length >= 2 ? topMatches[0].probability - topMatches[1].probability : 100;
  const isBorderline = confidenceGap <= 4;

  return (
    <section aria-labelledby="calibration-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DFD3B8]">
        <div>
          <p className="text-xs font-mono text-[#8A681B] tracking-wide">02. Psychological Calibration</p>
          <h2
            id="calibration-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] tracking-tight"
          >
            Behavioral Spectrum &amp; Enneagram Engine
          </h2>
          <p className="mt-1.5 text-sm text-[#5C5346] max-w-2xl">
            Calibrate behavioral tendencies rather than picking a type number directly. The grimoire engine triangulates Core Type, Wing, Instinctual Gems, and Speech Syntax in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={onNextStage}
          className="px-4 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          Stress-Test Behavior →
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: 6 Behavioral Sliders */}
        <div className="xl:col-span-6 space-y-4">
          {SLIDER_SPECS.map((spec) => {
            const val = calibration[spec.key];
            const pct = ((val - spec.min) / (spec.max - spec.min)) * 100;
            return (
              <div
                key={spec.key}
                className="bg-[#FFFDF9] border border-[#DFD3B8] rounded-xl px-5 py-4 space-y-3 shadow-[0_4px_14px_-4px_rgba(68,49,20,0.06)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor={`slider-${spec.key}`} className="text-sm font-medium text-[#1E1B18]">
                    <span className="font-mono text-xs text-[#8A681B] mr-2">{spec.index}.</span>
                    {spec.label}
                  </label>
                  <span
                    className="font-mono tabular-nums text-sm font-semibold"
                    style={{ color: accentTheme.badgeText }}
                  >
                    {val}
                    {spec.unitSuffix ?? ''}
                  </span>
                </div>

                <input
                  id={`slider-${spec.key}`}
                  type="range"
                  min={spec.min}
                  max={spec.max}
                  step={1}
                  value={val}
                  onChange={(e) => handleSlider(spec.key, Number(e.target.value))}
                  style={{ '--slider-pct': `${pct}%` } as React.CSSProperties}
                  className="soulforge-slider w-full"
                />

                <div className="grid grid-cols-3 text-[11px] text-[#5C5346] gap-2">
                  <span className="text-left">{spec.leftAnchor}</span>
                  <span className="text-center">{spec.midAnchor}</span>
                  <span className="text-right">{spec.rightAnchor}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Collectible Foil-Framed NPC Readout Card */}
        <div className="xl:col-span-6">
          <GrimoireCard
            foilFrame
            watermark
            accentTheme={accentTheme}
            className="p-7 space-y-6"
          >
            {/* Arched Portrait / Crest Frame + Identity Header */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-4 border-b border-[#E8DEC8]">
              <CenterCrestSigil
                center={enneagram.center}
                primaryHex={accentTheme.solidBorder}
                secondaryHex={inkTheme.secondaryHex}
              />

              <div className="flex-1 text-center sm:text-left space-y-2.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border"
                    style={{
                      backgroundColor: accentTheme.badgeBg,
                      color: accentTheme.badgeText,
                      borderColor: accentTheme.badgeBorder,
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 0 0 1px rgba(212, 175, 55, 0.3)',
                    }}
                  >
                    <span>Type {enneagram.notation}</span>
                  </span>
                  <span className="text-xs font-mono text-[#5C5346]">
                    {accentTheme.centerName} · {enneagram.horneyanTriad}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[#1E1B18] tracking-tight">
                  {npcName || 'Unnamed Character'}
                </h3>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#5C5346]">
                  <span>{npcRole || 'Unassigned Archetype'}</span>
                  {/* Hexagonal Health Level Stat Badge */}
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: '#FAF5E7',
                      color: '#1E1B18',
                      borderColor: '#D4AF37',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 0 0 1px rgba(212, 175, 55, 0.25)',
                    }}
                  >
                    <svg viewBox="0 0 16 16" className="w-3 h-3 shrink-0" aria-hidden="true">
                      <polygon
                        points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5"
                        fill={accentTheme.solidBorder}
                        stroke="#D4AF37"
                        strokeWidth="1.2"
                      />
                    </svg>
                    <span className="tabular-nums">
                      Health {enneagram.healthLevel}/9 · {enneagram.healthBand}
                    </span>
                  </span>
                </div>

                {/* Faceted Jewel Pills for Instinctual Stack */}
                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <InlaidGemBadge
                    code={enneagram.dominantInstinct}
                    rank="Primary"
                    badgeBg={accentTheme.badgeBg}
                    badgeBorder={accentTheme.badgeBorder}
                    badgeText={accentTheme.badgeText}
                  />
                  <InlaidGemBadge code={enneagram.secondaryInstinct} rank="Secondary" />
                  <span className="text-[11px] font-mono text-[#7A6F5D]">
                    Blindspot: {enneagram.blindspotInstinct.code}
                  </span>
                </div>
              </div>
            </div>

            {/* Decorative Foil Ribbon Banner for Type XwY — Archetype */}
            <div className="relative flex items-center justify-center py-1">
              <div
                className="w-full relative flex items-center justify-between px-5 py-2.5 border-y"
                style={{
                  background: `linear-gradient(90deg, ${accentTheme.badgeBg} 0%, #FFFDF9 50%, ${accentTheme.badgeBg} 100%)`,
                  borderColor: accentTheme.badgeBorder,
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                  clipPath:
                    'polygon(0 0, 100% 0, calc(100% - 10px) 50%, 100% 100%, 0 100%, 10px 50%)',
                }}
              >
                <span className="font-display text-base sm:text-lg font-bold text-[#1E1B18] mx-auto tracking-wide text-center">
                  Type {enneagram.notation} — {enneagram.wingTitle}
                </span>
              </div>
            </div>

          {/* Wing Balance & Clarity Readout */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5C5346] px-1">
            <span>
              Wing Balance: <strong className="text-[#1E1B18]">w{enneagram.wing}</strong> ({enneagram.wingStrengthPercent}% dominance)
            </span>
            <span>
              {isBorderline ? 'Straddles Archetype Border' : 'Clear Core Anchor'}
            </span>
          </div>

          {/* Interactive SVG Enneagram Geometry */}
          <div className="py-1">
            <EnneagramDiagram
              coreType={enneagram.coreType}
              wing={enneagram.wing}
              stressArrow={enneagram.stressArrow.targetType}
              growthArrow={enneagram.growthArrow.targetType}
              typeName={enneagram.typeName}
              instinctStack={enneagram.instinctStack}
              stressLevel={isHighTrustScene ? 10 : stressLevel}
              onSelectType={handleSelectDiagramType}
            />
          </div>

          {/* Top 3 Type Confidence Bars */}
          <div className="pt-5 border-t border-[#E8DEC8] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-xs font-mono font-semibold text-[#8A681B]">
                Top 3 Type Confidence
              </h4>
              <span className="text-[11px] font-mono text-[#5C5346]">
                {isBorderline
                  ? `Close margin (${confidenceGap} pts) — hybrid traits likely`
                  : `Lead margin +${confidenceGap} pts`}
              </span>
            </div>

            <div className="space-y-2.5">
              {topMatches.map((match, idx) => {
                const title = ENNEAGRAM_DEFINITIONS[match.type]?.title ?? `Type ${match.type}`;
                const barWidth = Math.min(100, Math.max(4, match.probability * 2.2));
                const isLeader = idx === 0;
                return (
                  <div key={match.type} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={isLeader ? 'text-[#1E1B18] font-semibold' : 'text-[#5C5346]'}>
                        <span
                          className="font-mono mr-1.5"
                          style={{ color: isLeader ? inkTheme.primaryHex : '#8A681B' }}
                        >
                          Type {match.type}
                        </span>
                        {title}
                      </span>
                      <span
                        className="font-mono tabular-nums font-semibold"
                        style={{ color: isLeader ? inkTheme.primaryHex : '#5C5346' }}
                      >
                        {match.probability}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EFE8D5] border border-[#E2D6BA] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: isLeader
                            ? inkTheme.primaryHex
                            : idx === 1
                              ? inkTheme.secondaryHex
                              : '#B9AC91',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Core Fear & Core Desire */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#E8DEC8]">
            <div>
              <h4 className="text-xs font-mono font-semibold text-[#B91C1C]">Core Fear</h4>
              <p className="mt-1 text-sm text-[#1E1B18] leading-relaxed">{enneagram.coreFear}</p>
            </div>
            <div>
              <h4 className="text-xs font-mono font-semibold text-[#047857]">Core Desire</h4>
              <p className="mt-1 text-sm text-[#1E1B18] leading-relaxed">{enneagram.coreDesire}</p>
            </div>
          </div>

          {/* Speech Cadence & Syntax Rules */}
          <div className="pt-5 border-t border-[#E8DEC8] space-y-3">
            <h4 className="text-xs font-mono font-semibold text-[#8A681B]">
              Speech Cadence &amp; Syntax Rules
            </h4>
            <p className="text-sm text-[#1E1B18] font-medium leading-relaxed">
              {enneagram.speechCadence.linguisticRule}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm pt-1">
              <div>
                <span className="block text-xs text-[#5C5346]">Sentence Length</span>
                <span className="text-[#1E1B18]">{enneagram.speechCadence.sentenceLength}</span>
              </div>
              <div>
                <span className="block text-xs text-[#5C5346]">Verb &amp; Syntax Bias</span>
                <span className="text-[#1E1B18]">{enneagram.speechCadence.verbBias}</span>
              </div>
              <div>
                <span className="block text-xs text-[#5C5346]">Subtext Habit</span>
                <span className="text-[#1E1B18]">{enneagram.speechCadence.subtextHabit}</span>
              </div>
              <div>
                <span className="block text-xs text-[#5C5346]">Verbal Tell</span>
                <span className="text-[#1E1B18]">{enneagram.speechCadence.verbalTell}</span>
              </div>
              </div>
            </div>
          </GrimoireCard>
        </div>
      </div>
    </section>
  );
};
