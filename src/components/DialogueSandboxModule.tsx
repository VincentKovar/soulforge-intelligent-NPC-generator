import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  Maximize2,
  MessageSquare,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { QUICK_PLAYER_ACTIONS } from '../data/presets';
import {
  calculateEnneagramProfile,
  ENNEAGRAM_DEFINITIONS,
  getCenterAccentTheme,
  getCenterInkTheme,
} from '../engine/enneagram';
import { generateNpcBehaviorAndDialogue } from '../services/npcGenerator';
import {
  BehavioralMatrix,
  DialogueTurn,
  EnneagramNumber,
  ExportFormat,
  GeneratedBark,
  NpcProfile,
} from '../types/npc';
import { downloadNpcExport, EXPORT_FORMATS } from '../utils/npcExporters';
import { GrimoireCard } from './GrimoireCard';
import { SyntaxHighlightedCode } from './SyntaxHighlightedCode';

interface DialogueSandboxModuleProps {
  profile: NpcProfile;
  playerAction: string;
  onChangePlayerAction: (val: string) => void;
  onChangeStressLevel: (level: number) => void;
  onToggleHighTrust: (highTrust: boolean) => void;
  onApplyBehaviorAndDialogue: (payload: {
    activeStateLabel: string;
    turn: DialogueTurn;
    matrix: BehavioralMatrix;
    barks: GeneratedBark[];
  }) => void;
  onSetBarks: (barks: GeneratedBark[]) => void;
  onOpenExportDrawer: (format?: ExportFormat) => void;
  exportSectionRef?: React.RefObject<HTMLDivElement | null>;
}

const EXPORT_TAB_KEYS: ExportFormat[] = ['json', 'ink', 'yarn', 'llm', 'vtt'];

export const DialogueSandboxModule: React.FC<DialogueSandboxModuleProps> = ({
  profile,
  playerAction,
  onChangePlayerAction,
  onChangeStressLevel,
  onToggleHighTrust,
  onApplyBehaviorAndDialogue,
  onSetBarks,
  onOpenExportDrawer,
  exportSectionRef,
}) => {
  const [isLoadingDialogue, setIsLoadingDialogue] = useState(false);
  const [isLoadingBarks, setIsLoadingBarks] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
  const [copied, setCopied] = useState(false);

  const activeExporter = EXPORT_FORMATS[exportFormat];

  const exportPayload = useMemo(
    () => activeExporter.generate(profile),
    [activeExporter, profile]
  );

  const calculatedEnneagram = useMemo(
    () =>
      calculateEnneagramProfile({
        center: profile.calibration.centerAxis,
        stance: profile.calibration.conflictStrategy,
        harmonic: profile.calibration.emotionalRegulation,
        fear: profile.calibration.coreFearTrigger,
        instinct: profile.calibration.socialOrientation,
        health: profile.calibration.mentalHealthLevel,
      }),
    [profile.calibration]
  );

  const identityPayload = useMemo(
    () => ({
      name: profile.seed.name || 'Unnamed NPC',
      role: profile.seed.role || 'Unassigned Role',
      genre:
        profile.seed.genre === 'Custom'
          ? profile.seed.customGenre || 'Custom'
          : profile.seed.genre,
      goal: profile.seed.goal,
      publicMask: profile.seed.publicMask,
      hiddenVulnerability: profile.seed.hiddenVulnerability,
    }),
    [profile.seed]
  );

  const handleGenerateBehaviorAndDialogue = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!playerAction.trim()) return;
    setIsLoadingDialogue(true);
    setErrorMsg(null);
    try {
      const effectiveStress = profile.isHighTrustScene
        ? Math.min(profile.stressLevel, 15)
        : profile.stressLevel;

      const result = await generateNpcBehaviorAndDialogue({
        identity: identityPayload,
        enneagram: calculatedEnneagram,
        stressLevel: effectiveStress,
        externalTrigger: profile.externalTrigger,
        playerInput: playerAction.trim(),
        isHighTrust: profile.isHighTrustScene,
      });

      const mappedBarks: GeneratedBark[] = [
        {
          category: 'Combat / Alert',
          line: result.barks.combatAlert,
          deliveryNote: `Core Type ${calculatedEnneagram.coreType} threat response`,
        },
        {
          category: 'Idle / Ambient',
          line: result.barks.idleAmbient,
          deliveryNote: `Baseline ${calculatedEnneagram.instinctStack} ambient mutter`,
        },
        {
          category: 'Shop / Trade Refusal',
          line: result.barks.tradeRefusal,
          deliveryNote: `Defensive boundary under ${profile.externalTrigger}`,
        },
        {
          category: 'High-Trust Greeting',
          line: result.barks.highTrustGreeting,
          deliveryNote: `Integration → Type ${calculatedEnneagram.growthArrow}`,
        },
        {
          category: 'Breaking-Point Threat',
          line: result.barks.breakingPointThreat,
          deliveryNote: `Disintegration → Type ${calculatedEnneagram.stressArrow}`,
        },
      ];

      const mergedMatrix: BehavioralMatrix = {
        baseline: result.behavioralThresholds.calmBaseline,
        defensiveEscalation: result.behavioralThresholds.defensiveEscalation,
        breakingPoint: result.behavioralThresholds.breakingPoint,
        growthState: result.behavioralThresholds.growthState,
        isAiRefined: true,
      };

      const newTurn: DialogueTurn = {
        id: `${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        playerAction: playerAction.trim(),
        stressLevel: profile.stressLevel,
        externalTrigger: profile.externalTrigger,
        isHighTrust: profile.isHighTrustScene,
        internalSubtext: result.dialogueResponse.internalSubtext,
        bodyLanguage: result.dialogueResponse.bodyLanguageTell,
        spokenLine: result.dialogueResponse.spokenLine,
        appliedPhase: result.activeStateLabel,
        syntaxNotes: `${ENNEAGRAM_DEFINITIONS[(result.activeBehavioralType as EnneagramNumber) || calculatedEnneagram.coreType].speechCadence.linguisticRule}`,
        arrowShiftDirection: result.arrowShiftDirection ?? 'none',
        activeBehavioralType: result.activeBehavioralType ?? calculatedEnneagram.coreType,
        shiftSummary: result.activeStateLabel,
      };

      onApplyBehaviorAndDialogue({
        activeStateLabel: result.activeStateLabel,
        turn: newTurn,
        matrix: mergedMatrix,
        barks: mappedBarks,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach Gemini API.');
    } finally {
      setIsLoadingDialogue(false);
    }
  };

  const handleGenerateBarks = async () => {
    setIsLoadingBarks(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/npc/barks', {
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
          stressLevel: profile.stressLevel,
          externalTrigger: profile.externalTrigger,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate in-game barks.');
      }
      onSetBarks(Array.isArray(data.barks) ? data.barks : []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach Gemini API.');
    } finally {
      setIsLoadingBarks(false);
    }
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('Clipboard access was denied by the browser.');
    }
  };

  const handleDownloadExport = () => {
    downloadNpcExport(profile, exportFormat);
  };

  const inkTheme = getCenterInkTheme(profile.enneagram.coreType);
  const accentTheme = getCenterAccentTheme(profile.enneagram.coreType);

  return (
    <section aria-labelledby="sandbox-heading" className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DFD3B8]">
        <div>
          <p className="text-xs font-mono text-[#8A681B] tracking-wide">04. Dialogue Sandbox &amp; Export</p>
          <h2 id="sandbox-heading" className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] tracking-tight">
            Live Scene Testing &amp; Engine Export
          </h2>
          <p className="mt-1.5 text-sm text-[#5C5346] max-w-2xl">
            Synthesize behavioral thresholds, live dialogue subtext, stage tells, and 5 categorized barks calibrated to {profile.seed.name || 'this character'}, then export directly to your engine.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenExportDrawer(exportFormat)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <FileCode2 className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
          <span>Open Export Drawer</span>
        </button>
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

      {/* Player Input Console */}
      <GrimoireCard className="p-6" ornaments={false} watermark accentTheme={accentTheme}>
        <form onSubmit={handleGenerateBehaviorAndDialogue} className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="sandbox-tension" className="text-xs font-semibold text-[#1E1B18]">
                  Current Scene Tension (Linked to Stress Matrix)
                </label>
                <span className="font-mono tabular-nums text-xs text-[#8A681B] font-semibold">
                  {profile.isHighTrustScene
                    ? 'High-Trust Mode'
                    : `${profile.stressLevel}% · ${profile.externalTrigger}`}
                </span>
              </div>
              <input
                id="sandbox-tension"
                type="range"
                min={0}
                max={100}
                value={profile.stressLevel}
                onChange={(e) => {
                  if (profile.isHighTrustScene) onToggleHighTrust(false);
                  onChangeStressLevel(Number(e.target.value));
                }}
                style={{ '--slider-pct': `${profile.stressLevel}%` } as React.CSSProperties}
                className="soulforge-slider w-full"
              />
            </div>

            <button
              type="button"
              aria-pressed={profile.isHighTrustScene}
              onClick={() => onToggleHighTrust(!profile.isHighTrustScene)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                profile.isHighTrustScene
                  ? 'bg-[#059669] text-[#FFFDF9] border-[#047857]'
                  : 'bg-[#FAF6EC] text-[#5C5346] border-[#DFD3B8] hover:border-[#059669]/60 hover:text-[#1E1B18]'
              }`}
            >
              {profile.isHighTrustScene ? 'High-Trust: On' : 'High-Trust: Off'}
            </button>
          </div>

          {/* Live Behavioral Arrow & Linguistic Syntax Readout */}
          {!profile.isHighTrustScene && profile.stressLevel > 70 ? (
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#FDF2F2] border border-[#DC2626]/45 text-xs">
              <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-mono font-semibold text-[#991B1B] flex flex-wrap items-center gap-1.5">
                  <span>Stress Arrow Shift Active ({profile.stressLevel}% &gt; 70%)</span>
                  <span aria-hidden="true">·</span>
                  <span>Type {profile.enneagram.coreType}</span>
                  <ArrowRight className="w-3 h-3 inline" aria-hidden="true" />
                  <span>
                    Disintegration Type {profile.enneagram.stressArrow.targetType} ({profile.enneagram.stressArrow.targetTitle})
                  </span>
                </div>
                <p className="text-[#7F1D1D] leading-relaxed">
                  Syntax &amp; mechanics shift to Type {profile.enneagram.stressArrow.targetType}:{' '}
                  {ENNEAGRAM_DEFINITIONS[profile.enneagram.stressArrow.targetType].speechCadence.linguisticRule}
                </p>
              </div>
            </div>
          ) : profile.isHighTrustScene || profile.stressLevel < 25 ? (
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#EFFAF5] border border-[#059669]/45 text-xs">
              <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-mono font-semibold text-[#065F46] flex flex-wrap items-center gap-1.5">
                  <span>
                    Growth Arrow Shift Active ({profile.isHighTrustScene ? 'High-Trust' : `${profile.stressLevel}% < 25%`})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Type {profile.enneagram.coreType}</span>
                  <ArrowRight className="w-3 h-3 inline" aria-hidden="true" />
                  <span>
                    Integration Type {profile.enneagram.growthArrow.targetType} ({profile.enneagram.growthArrow.targetTitle})
                  </span>
                </div>
                <p className="text-[#064E3B] leading-relaxed">
                  Syntax &amp; mechanics integrate toward Type {profile.enneagram.growthArrow.targetType}:{' '}
                  {ENNEAGRAM_DEFINITIONS[profile.enneagram.growthArrow.targetType].speechCadence.linguisticRule}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#FAF6EC] border border-[#E2D4B5] text-xs text-[#5C5346]">
              <span>
                <span className="font-mono font-semibold mr-1.5" style={{ color: inkTheme.primaryHex }}>
                  Active Syntax (Type {profile.enneagram.coreType}):
                </span>
                {profile.enneagram.speechCadence.linguisticRule}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="player-action-input" className="block text-xs font-semibold text-[#1E1B18] mb-2">
              Player Action / Dialogue Input
            </label>
            <textarea
              id="player-action-input"
              rows={3}
              value={playerAction}
              onChange={(e) => onChangePlayerAction(e.target.value)}
              placeholder='e.g., "I draw my pistol and slide the forged manifest across the desk."'
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#D8CBB0] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B8891E] transition-colors resize-none leading-relaxed"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_PLAYER_ACTIONS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onChangePlayerAction(sample)}
                  className="text-left text-[11px] px-2.5 py-1 rounded bg-[#FAF6EC] border border-[#DFD3B8] text-[#5C5346] hover:text-[#1E1B18] hover:border-[#C59B27] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isLoadingDialogue || !playerAction.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isLoadingDialogue ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" aria-hidden="true" />
              ) : (
                <MessageSquare className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              )}
              <span>
                {isLoadingDialogue
                  ? 'Synthesizing Behavioral Profile & Dialogue…'
                  : 'Generate Behavioral Profile & Dialogue'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleGenerateBarks}
              disabled={isLoadingBarks || isLoadingDialogue}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#1E1B18] bg-[#FAF6EC] hover:bg-[#F3ECDA] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isLoadingBarks ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#8A681B]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#8A681B]" aria-hidden="true" />
              )}
              <span>{isLoadingBarks ? 'Writing Barks…' : 'Refresh Barks Only (5)'}</span>
            </button>
          </div>
        </form>
      </GrimoireCard>

      {/* Simulated Behavioral & Dialogue Readouts */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-[#1E1B18]">
            Simulated Dialogue &amp; Psychological Readout ({profile.dialogueHistory.length})
          </h3>
          {profile.activeStateLabel && (
            <span
              className="px-3 py-1 rounded-full border text-xs font-mono font-semibold"
              style={{
                backgroundColor: accentTheme.badgeBg,
                color: accentTheme.badgeText,
                borderColor: accentTheme.badgeBorder,
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 0 0 1px rgba(212, 175, 55, 0.3)',
              }}
            >
              {profile.activeStateLabel}
            </span>
          )}
        </div>

        {profile.dialogueHistory.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#DFD3B8] rounded-xl p-6 text-sm text-[#5C5346]">
            Click <strong className="text-[#1E1B18]">“Generate Behavioral Profile &amp; Dialogue”</strong> above to synthesize the character’s active psychological state, italicized amethyst internal subtext, sepia stage-direction tell, serif spoken line, behavioral thresholds, and 5 categorized barks.
          </div>
        ) : (
          <div className="space-y-5">
            {profile.dialogueHistory.map((turn) => (
              <GrimoireCard
                key={turn.id}
                foilFrame={turn.id === profile.dialogueHistory[0].id}
                watermark={turn.id === profile.dialogueHistory[0].id}
                accentTheme={accentTheme}
                className="p-6 space-y-4"
                ornaments={turn.id === profile.dialogueHistory[0].id}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DEC8] text-xs font-mono text-[#5C5346]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        turn.arrowShiftDirection === 'stress'
                          ? 'text-[#B91C1C] font-semibold'
                          : turn.arrowShiftDirection === 'growth'
                            ? 'text-[#047857] font-semibold'
                            : 'text-[#8A681B] font-semibold'
                      }
                    >
                      {turn.appliedPhase}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {turn.isHighTrust ? 'High-Trust' : `${turn.stressLevel}% Stress`} · {turn.externalTrigger}
                    </span>
                  </div>
                  <span className="tabular-nums text-[#7A6F5D]">{turn.timestamp}</span>
                </div>

                <p className="text-xs text-[#5C5346]">
                  <span className="font-mono font-semibold text-[#1E1B18] mr-2">Player:</span>
                  “{turn.playerAction}”
                </p>

                {/* 1. internalSubtext in an italicized amethyst callout box */}
                <div className="rounded-lg bg-[#F9F3FE] border border-[#7E22CE]/35 px-4 py-3.5 space-y-1">
                  <span className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#7E22CE] not-italic">
                    Internal Subtext
                  </span>
                  <p className="text-sm text-[#581C87] italic leading-relaxed">
                    {turn.internalSubtext}
                  </p>
                </div>

                {/* 2. bodyLanguageTell in a sepia stage-direction pill */}
                <div>
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3ECDA] border border-[#D8CBB0] text-xs font-medium text-[#5C5346]">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#8A681B] font-semibold shrink-0">
                      Stage Direction
                    </span>
                    <span aria-hidden="true" className="text-[#C59B27]">·</span>
                    <span>{turn.bodyLanguage}</span>
                  </span>
                </div>

                {/* 3. spokenLine in a bold serif speech card with 4px left-hand vertical foil accent bar */}
                <div
                  className="relative overflow-hidden rounded-xl bg-[#FAF6EC] border border-[#E2D4B5] pl-6 pr-5 py-4"
                  style={{
                    boxShadow: '0 6px 20px -4px rgba(30, 27, 24, 0.08)',
                  }}
                >
                  <div
                    className="absolute inset-y-0 left-0 w-[4px]"
                    style={{ background: accentTheme.borderGradient }}
                    aria-hidden="true"
                  />
                  <span
                    className="block text-[11px] font-mono font-semibold uppercase tracking-wider mb-1.5"
                    style={{ color: accentTheme.badgeText }}
                  >
                    {profile.seed.name || 'NPC'} — Spoken Line
                  </span>
                  <blockquote className="font-display text-lg sm:text-xl font-bold text-[#1E1B18] leading-snug">
                    “{turn.spokenLine}”
                  </blockquote>
                </div>

                <p className="pt-2 border-t border-[#E8DEC8] text-xs text-[#5C5346]">
                  <span className="font-mono font-semibold text-[#1E1B18]">Active Linguistic Rule:</span>{' '}
                  {turn.syntaxNotes}
                </p>
              </GrimoireCard>
            ))}
          </div>
        )}
      </div>

      {/* 5 Categorized Barks Below */}
      <GrimoireCard className="p-6 space-y-5" watermark accentTheme={accentTheme}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8DEC8]">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1E1B18]">
              Categorized In-Game Barks (5)
            </h3>
            <p className="text-xs text-[#5C5346] mt-0.5">
              Situational barks calibrated to {profile.enneagram.typeLabel} ({profile.enneagram.instinctStack}) and synced into exports
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateBarks}
            disabled={isLoadingBarks || isLoadingDialogue}
            className="px-3 py-1.5 text-xs font-semibold text-[#8A681B] hover:text-[#1E1B18] bg-[#FAF6EC] hover:bg-[#F3ECDA] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isLoadingBarks ? 'Generating…' : profile.barks.length > 0 ? 'Regenerate Barks' : 'Generate Barks'}
          </button>
        </div>

        {isLoadingDialogue || isLoadingBarks ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 rounded-lg bg-[#FAF6EC] border border-[#E8DEC8] space-y-2">
                <div className="h-3 w-28 bg-[#E8DEC8] rounded" />
                <div className="h-4 w-full bg-[#EFE8D5] rounded" />
                <div className="h-3 w-2/3 bg-[#EFE8D5] rounded" />
              </div>
            ))}
          </div>
        ) : profile.barks.length === 0 ? (
          <div className="py-4 text-sm text-[#5C5346] space-y-1.5">
            <p className="font-medium text-[#1E1B18]">No barks generated yet.</p>
            <p className="text-xs text-[#7A6F5D]">
              Click “Generate Behavioral Profile &amp; Dialogue” above to populate all 5 categorized barks (Combat / Alert, Idle / Ambient, Shop / Trade Refusal, High-Trust Greeting, and Breaking-Point Threat).
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.barks.map((bark, idx) => (
              <div
                key={`${bark.category}-${idx}`}
                className="relative overflow-hidden pl-5 pr-4 py-4 rounded-xl bg-[#FAF6EC] border border-[#E2D4B5] space-y-2.5 flex flex-col justify-between"
                style={{
                  boxShadow: '0 6px 18px -4px rgba(30, 27, 24, 0.07)',
                }}
              >
                <div
                  className="absolute inset-y-0 left-0 w-[4px]"
                  style={{ background: accentTheme.borderGradient }}
                  aria-hidden="true"
                />
                <div className="space-y-2">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-semibold"
                    style={{
                      backgroundColor: accentTheme.badgeBg,
                      color: accentTheme.badgeText,
                      borderColor: accentTheme.badgeBorder,
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {bark.category}
                  </span>
                  <p className="text-sm font-medium text-[#1E1B18] leading-relaxed">
                    “{bark.line}”
                  </p>
                </div>
                <p className="text-[11px] text-[#5C5346] pt-2 border-t border-[#E8DEC8]">
                  {bark.deliveryNote}
                </p>
              </div>
            ))}
          </div>
        )}
      </GrimoireCard>

      {/* Multi-System Exporter Preview */}
      <GrimoireCard className="p-6 space-y-5" ornaments={false} watermark accentTheme={accentTheme}>
        <div
          ref={exportSectionRef}
          id="exporter"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E8DEC8]"
        >
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
              Multi-System Engine Exporter
            </h3>
            <p className="text-xs text-[#5C5346] mt-1">
              {activeExporter.targets} · Live-synced with{' '}
              <code className="font-mono text-[#8A681B] font-medium">npcProfile</code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {EXPORT_TAB_KEYS.map((key) => {
                const fmt = EXPORT_FORMATS[key];
                const isActive = exportFormat === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setExportFormat(key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#FFFDF9] text-[#1E1B18] border-[#D4AF37] font-semibold shadow-[0_2px_8px_rgba(180,83,9,0.12)]'
                        : 'bg-[#EFE8D5]/70 text-[#5C5346] border-[#DFD3B8] hover:text-[#1E1B18] hover:border-[#C59B27]'
                    }`}
                  >
                    <span>{fmt.shortLabel}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] leading-none ${
                        isActive ? 'bg-[#B45309] text-[#FFFDF9]' : 'bg-[#E6DCC6] text-[#5C5346]'
                      }`}
                    >
                      .{fmt.extension}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCopyExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1E1B18] bg-[#FAF6EC] hover:bg-[#F3ECDA] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#8A681B]" aria-hidden="true" />
                  <span>Copy to Clipboard</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Download File (.{activeExporter.extension})</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenExportDrawer(exportFormat)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5C5346] hover:text-[#1E1B18] bg-[#FFFDF9] border border-[#DFD3B8] hover:border-[#C59B27] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Expand Drawer</span>
            </button>
          </div>
        </div>

        <div className="w-full max-h-[420px] overflow-auto py-3 rounded-lg bg-[#F5EFE0] text-[#1E1B18] font-mono border border-[#E8DEC8]">
          <SyntaxHighlightedCode code={exportPayload} format={exportFormat} />
        </div>
      </GrimoireCard>
    </section>
  );
};
