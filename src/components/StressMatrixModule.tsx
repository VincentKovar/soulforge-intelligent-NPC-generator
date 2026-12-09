import React, { useState } from 'react';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { EXTERNAL_TRIGGERS } from '../data/presets';
import { getCenterAccentTheme, getCenterInkTheme } from '../engine/enneagram';
import { BehavioralMatrix, ExternalTrigger, NpcProfile } from '../types/npc';
import { GrimoireCard } from './GrimoireCard';

interface StressMatrixModuleProps {
  profile: NpcProfile;
  onChangeStressLevel: (level: number) => void;
  onChangeTrigger: (trigger: ExternalTrigger) => void;
  onToggleHighTrust: (highTrust: boolean) => void;
  onUpdateMatrix: (matrix: BehavioralMatrix) => void;
  onNextStage: () => void;
}

export const StressMatrixModule: React.FC<StressMatrixModuleProps> = ({
  profile,
  onChangeStressLevel,
  onChangeTrigger,
  onToggleHighTrust,
  onUpdateMatrix,
  onNextStage,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { stressLevel, externalTrigger, isHighTrustScene, enneagram, behavioralMatrix } = profile;
  const inkTheme = getCenterInkTheme(enneagram.coreType);
  const accentTheme = getCenterAccentTheme(enneagram.coreType);

  const activeTier: 'growth' | 'baseline' | 'defensive' | 'breaking' = isHighTrustScene
    ? 'growth'
    : stressLevel <= 30
      ? 'baseline'
      : stressLevel <= 70
        ? 'defensive'
        : 'breaking';

  const stressBandLabel =
    stressLevel <= 30
      ? 'Calm / Baseline'
      : stressLevel <= 70
        ? 'Pressured / Defensive'
        : 'Breaking Point / Disintegration';

  const handleTailorWithAi = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/npc/behavioral-matrix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npcProfile: profile,
          enneagramTelemetry: {
            notation: profile.enneagram.notation,
            typeName: profile.enneagram.typeName,
            instinctStack: profile.enneagram.instinctStack,
            stressArrow: profile.enneagram.stressArrow.targetType,
            growthArrow: profile.enneagram.growthArrow.targetType,
            healthLevel: profile.enneagram.healthLevel,
            healthBand: profile.enneagram.healthBand,
            wingStrengthPercent: profile.enneagram.wingStrengthPercent,
          },
          externalTrigger,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to tailor behavioral matrix.');
      }
      onUpdateMatrix({
        baseline: data.baseline,
        defensiveEscalation: data.defensiveEscalation,
        breakingPoint: data.breakingPoint,
        growthState: data.growthState,
        isAiRefined: true,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach Gemini API.');
    } finally {
      setIsGenerating(false);
    }
  };

  const stateCards = [
    {
      id: 'baseline' as const,
      range: '0–30% Stress',
      title: 'Baseline Behavior',
      vectorLabel: `Core Type ${enneagram.coreType} (${enneagram.notation})`,
      body: behavioralMatrix.baseline,
      accentHex: inkTheme.primaryHex,
      activeTint: '#FFF9EC',
    },
    {
      id: 'defensive' as const,
      range: '31–70% Stress',
      title: 'Defensive Escalation',
      vectorLabel: `${enneagram.wingTitle} Coping · Trigger: ${externalTrigger}`,
      body: behavioralMatrix.defensiveEscalation,
      accentHex: '#B45309',
      activeTint: '#FEF7E6',
    },
    {
      id: 'breaking' as const,
      range: '71–100% Stress',
      title: 'Breaking Point / Disintegration',
      vectorLabel: `Stress Arrow → Type ${enneagram.stressArrow.targetType} (${enneagram.stressArrow.targetTitle})`,
      body: behavioralMatrix.breakingPoint,
      accentHex: '#B91C1C',
      activeTint: '#FDF2F2',
    },
    {
      id: 'growth' as const,
      range: 'Player Loyalty Earned',
      title: 'Growth / High-Trust State',
      vectorLabel: `Growth Arrow → Type ${enneagram.growthArrow.targetType} (${enneagram.growthArrow.targetTitle})`,
      body: behavioralMatrix.growthState,
      accentHex: '#047857',
      activeTint: '#EFFAF5',
    },
  ];

  return (
    <section aria-labelledby="stress-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DFD3B8]">
        <div>
          <p className="text-xs font-mono text-[#8A681B] tracking-wide">03. Behavioral Stress-Testing</p>
          <h2
            id="stress-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] tracking-tight"
          >
            Dynamic State &amp; Arrow Simulation
          </h2>
          <p className="mt-1.5 text-sm text-[#5C5346] max-w-2xl">
            Push the NPC across stress thresholds and external triggers to inspect how their public mask fractures along Enneagram disintegration and integration arrows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleTailorWithAi}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1E1B18] bg-[#FFFDF9] hover:bg-[#FAF4E4] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B8891E]" aria-hidden="true" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-[#B8891E]" aria-hidden="true" />
            )}
            <span>{isGenerating ? 'Synthesizing Matrix…' : 'Tailor Matrix to Character'}</span>
          </button>

          <button
            type="button"
            onClick={onNextStage}
            className="px-4 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Test Dialogue &amp; Barks →
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-xl bg-[#FDF2F2] border border-[#DC2626]/40 text-sm text-[#991B1B]"
        >
          <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Interactive Controls Bar */}
      <GrimoireCard className="p-6" ornaments={false} watermark accentTheme={accentTheme}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="stress-slider" className="text-sm font-semibold text-[#1E1B18]">
                Scene Stress Level
              </label>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#8A681B]">
                {stressLevel}% · {stressBandLabel}
              </span>
            </div>

            <input
              id="stress-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={stressLevel}
              onChange={(e) => {
                if (isHighTrustScene) onToggleHighTrust(false);
                onChangeStressLevel(Number(e.target.value));
              }}
              style={{ '--slider-pct': `${stressLevel}%` } as React.CSSProperties}
              className="soulforge-slider w-full"
            />

            <div className="grid grid-cols-3 text-[11px] text-[#5C5346]">
              <span className="text-left">0% · Calm</span>
              <span className="text-center">50% · Pressured</span>
              <span className="text-right">100% · Breaking Point</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <span className="block text-sm font-semibold text-[#1E1B18]">External Trigger</span>
            <div className="flex flex-wrap gap-1.5">
              {EXTERNAL_TRIGGERS.map((trigger) => {
                const selected = externalTrigger === trigger;
                return (
                  <button
                    key={trigger}
                    type="button"
                    onClick={() => onChangeTrigger(trigger)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#1E1B18] text-[#FFFDF9] border-[#D4AF37]'
                        : 'bg-[#FAF6EC] text-[#5C5346] border-[#DFD3B8] hover:border-[#C59B27] hover:text-[#1E1B18]'
                    }`}
                  >
                    {trigger}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col justify-between space-y-2">
            <span className="text-sm font-semibold text-[#1E1B18]">Loyalty Override</span>
            <button
              type="button"
              aria-pressed={isHighTrustScene}
              onClick={() => onToggleHighTrust(!isHighTrustScene)}
              className={`w-full px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                isHighTrustScene
                  ? 'bg-[#059669] text-[#FFFDF9] border-[#047857]'
                  : 'bg-[#FAF6EC] text-[#5C5346] border-[#DFD3B8] hover:border-[#059669]/60 hover:text-[#1E1B18]'
              }`}
            >
              {isHighTrustScene ? 'High-Trust Active' : 'Simulate High-Trust'}
            </button>
            <span className="text-[11px] text-[#7A6F5D]">
              {behavioralMatrix.isAiRefined ? 'AI-tailored to character' : 'Algorithmic baseline'}
            </span>
          </div>
        </div>
      </GrimoireCard>

      {/* 4 Behavioral State Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stateCards.map((card) => {
          const isActive = activeTier === card.id;
          const cardContent = (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span
                  className="px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-semibold"
                  style={{
                    backgroundColor: isActive ? accentTheme.badgeBg : '#FAF6EC',
                    color: isActive ? accentTheme.badgeText : '#5C5346',
                    borderColor: isActive ? accentTheme.badgeBorder : '#DFD3B8',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                  }}
                >
                  {card.range}
                </span>
                {isActive && (
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border"
                    style={{
                      backgroundColor: '#FFFDF9',
                      color: card.accentHex,
                      borderColor: card.accentHex,
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                    }}
                  >
                    ✦ Active State
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-display text-xl font-semibold text-[#1E1B18]">{card.title}</h3>
                <p className="mt-1 text-xs font-mono font-medium" style={{ color: card.accentHex }}>
                  {card.vectorLabel}
                </p>
              </div>

              {isGenerating ? (
                <div className="pt-2 space-y-2 animate-pulse" aria-hidden="true">
                  <div className="h-3.5 bg-[#E8DEC8] rounded w-full" />
                  <div className="h-3.5 bg-[#E8DEC8] rounded w-5/6" />
                  <div className="h-3.5 bg-[#E8DEC8] rounded w-2/3" />
                </div>
              ) : (
                <p className="pt-1 text-sm text-[#1E1B18] leading-relaxed">{card.body}</p>
              )}
            </div>
          );

          if (isActive) {
            return (
              <GrimoireCard
                key={card.id}
                foilFrame
                watermark
                accentTheme={accentTheme}
                className="p-6 h-full"
              >
                {cardContent}
              </GrimoireCard>
            );
          }

          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-xl border border-[#DFD3B8] bg-[#FFFDF9]/85 pl-6 pr-5 py-6 shadow-[0_6px_18px_-4px_rgba(30,27,24,0.06)] transition-all duration-150"
            >
              <div
                className="absolute inset-y-0 left-0 w-[4px]"
                style={{ backgroundColor: card.accentHex, opacity: 0.65 }}
                aria-hidden="true"
              />
              {cardContent}
            </div>
          );
        })}
      </div>
    </section>
  );
};
