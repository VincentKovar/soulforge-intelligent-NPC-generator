import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NPC_PRESETS, NpcPreset } from './data/presets';
import {
  buildDeterministicMatrix,
  computeEnneagramProfile,
  getCenterAccentTheme,
} from './engine/enneagram';
import {
  BehavioralMatrix,
  CalibrationSliders,
  CharacterSeed,
  DialogueTurn,
  ExportFormat,
  ExternalTrigger,
  GeneratedBark,
  NpcProfile,
  WorkflowStage,
} from './types/npc';
import { SeedIdentityModule } from './components/SeedIdentityModule';
import { CalibrationModule } from './components/CalibrationModule';
import { StressMatrixModule } from './components/StressMatrixModule';
import { DialogueSandboxModule } from './components/DialogueSandboxModule';
import { ExportDrawerModal } from './components/ExportDrawerModal';

const STORAGE_KEY = 'soulforge_active_npc_v1';

const DEFAULT_PRESET = NPC_PRESETS[0];

interface StoredWorkspace {
  seed: CharacterSeed;
  calibration: CalibrationSliders;
  stressLevel: number;
  externalTrigger: ExternalTrigger;
  isHighTrustScene: boolean;
  activeStateLabel?: string;
  aiMatrixOverride: BehavioralMatrix | null;
  dialogueHistory: DialogueTurn[];
  barks: GeneratedBark[];
  activePresetId: string | null;
  playerAction: string;
}

function loadInitialState(): StoredWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredWorkspace;
      if (parsed && parsed.seed && parsed.calibration) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid stored payload
  }

  return {
    seed: DEFAULT_PRESET.seed,
    calibration: DEFAULT_PRESET.calibration,
    stressLevel: DEFAULT_PRESET.stressLevel,
    externalTrigger: DEFAULT_PRESET.externalTrigger,
    isHighTrustScene: false,
    activeStateLabel: undefined,
    aiMatrixOverride: null,
    dialogueHistory: [],
    barks: [],
    activePresetId: DEFAULT_PRESET.id,
    playerAction: DEFAULT_PRESET.sampleAction,
  };
}

const STAGES: { id: WorkflowStage; label: string }[] = [
  { id: 'seed', label: '01. Seed Identity' },
  { id: 'calibration', label: '02. Calibration' },
  { id: 'stress', label: '03. Stress Matrix' },
  { id: 'sandbox', label: '04. Sandbox & Export' },
];

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [activeStage, setActiveStage] = useState<WorkflowStage>('seed');
  const [viewMode, setViewMode] = useState<'stepped' | 'workbench'>('stepped');

  const [seed, setSeed] = useState<CharacterSeed>(initial.seed);
  const [calibration, setCalibration] = useState<CalibrationSliders>(initial.calibration);
  const [stressLevel, setStressLevel] = useState<number>(initial.stressLevel);
  const [externalTrigger, setExternalTrigger] = useState<ExternalTrigger>(initial.externalTrigger);
  const [isHighTrustScene, setIsHighTrustScene] = useState<boolean>(initial.isHighTrustScene);
  const [activeStateLabel, setActiveStateLabel] = useState<string | undefined>(
    initial.activeStateLabel
  );
  const [aiMatrixOverride, setAiMatrixOverride] = useState<BehavioralMatrix | null>(
    initial.aiMatrixOverride
  );
  const [dialogueHistory, setDialogueHistory] = useState<DialogueTurn[]>(initial.dialogueHistory);
  const [barks, setBarks] = useState<GeneratedBark[]>(initial.barks);
  const [activePresetId, setActivePresetId] = useState<string | null>(initial.activePresetId);
  const [playerAction, setPlayerAction] = useState<string>(initial.playerAction);
  const [isExportDrawerOpen, setIsExportDrawerOpen] = useState(false);
  const [drawerInitialFormat, setDrawerInitialFormat] = useState<ExportFormat>('json');

  const exportRef = useRef<HTMLDivElement | null>(null);

  const enneagram = useMemo(() => computeEnneagramProfile(calibration), [calibration]);

  const deterministicMatrix = useMemo(
    () => buildDeterministicMatrix(enneagram, calibration.mentalHealthLevel, externalTrigger),
    [enneagram, calibration.mentalHealthLevel, externalTrigger]
  );

  const behavioralMatrix = aiMatrixOverride ?? deterministicMatrix;

  const npcProfile: NpcProfile = useMemo(
    () => ({
      id: activePresetId ?? 'custom-npc',
      seed,
      calibration,
      stressLevel,
      externalTrigger,
      isHighTrustScene,
      activeStateLabel,
      enneagram,
      behavioralMatrix,
      dialogueHistory,
      barks,
    }),
    [
      activePresetId,
      seed,
      calibration,
      stressLevel,
      externalTrigger,
      isHighTrustScene,
      activeStateLabel,
      enneagram,
      behavioralMatrix,
      dialogueHistory,
      barks,
    ]
  );

  useEffect(() => {
    try {
      const payload: StoredWorkspace = {
        seed,
        calibration,
        stressLevel,
        externalTrigger,
        isHighTrustScene,
        activeStateLabel,
        aiMatrixOverride,
        dialogueHistory,
        barks,
        activePresetId,
        playerAction,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    seed,
    calibration,
    stressLevel,
    externalTrigger,
    isHighTrustScene,
    activeStateLabel,
    aiMatrixOverride,
    dialogueHistory,
    barks,
    activePresetId,
    playerAction,
  ]);

  const handleSeedChange = (updated: CharacterSeed) => {
    setSeed(updated);
    setActivePresetId(null);
    setAiMatrixOverride(null);
    setActiveStateLabel(undefined);
  };

  const handleCalibrationChange = (updated: CalibrationSliders) => {
    setCalibration(updated);
    setActivePresetId(null);
    setAiMatrixOverride(null);
    setActiveStateLabel(undefined);
  };

  const handleTriggerChange = (trigger: ExternalTrigger) => {
    setExternalTrigger(trigger);
    setAiMatrixOverride(null);
    setActiveStateLabel(undefined);
  };

  const handleLoadPreset = (preset: NpcPreset) => {
    setSeed(preset.seed);
    setCalibration(preset.calibration);
    setStressLevel(preset.stressLevel);
    setExternalTrigger(preset.externalTrigger);
    setIsHighTrustScene(false);
    setActiveStateLabel(undefined);
    setAiMatrixOverride(null);
    setDialogueHistory([]);
    setBarks([]);
    setActivePresetId(preset.id);
    setPlayerAction(preset.sampleAction);
  };

  const handleResetBlank = () => {
    setSeed({
      name: '',
      role: '',
      genre: 'Grimdark Fantasy',
      customGenre: '',
      goal: '',
      publicMask: '',
      hiddenVulnerability: '',
    });
    setCalibration({
      centerAxis: 50,
      conflictStrategy: 50,
      emotionalRegulation: 50,
      coreFearTrigger: 50,
      socialOrientation: 50,
      mentalHealthLevel: 5,
    });
    setStressLevel(25);
    setExternalTrigger('Loss of Control');
    setIsHighTrustScene(false);
    setActiveStateLabel(undefined);
    setAiMatrixOverride(null);
    setDialogueHistory([]);
    setBarks([]);
    setActivePresetId(null);
    setPlayerAction('');
  };

  const handleApplyBehaviorAndDialogue = (payload: {
    activeStateLabel: string;
    turn: DialogueTurn;
    matrix: BehavioralMatrix;
    barks: GeneratedBark[];
  }) => {
    setActiveStateLabel(payload.activeStateLabel);
    setAiMatrixOverride(payload.matrix);
    setBarks(payload.barks);
    setDialogueHistory((prev) => [payload.turn, ...prev]);
  };

  const handleOpenExportDrawer = (fmt?: ExportFormat) => {
    if (fmt) {
      setDrawerInitialFormat(fmt);
    }
    setIsExportDrawerOpen(true);
  };

  const effectiveGenre = seed.genre === 'Custom' ? seed.customGenre || 'Custom' : seed.genre;
  const accentTheme = getCenterAccentTheme(enneagram.coreType);

  return (
    <div
      className="min-h-screen flex flex-col bg-transparent text-[#1E1B18]"
      style={
        {
          '--slider-accent': accentTheme.sliderAccent,
          '--slider-thumb-gradient': accentTheme.sliderThumbGradient,
          '--slider-glow': accentTheme.sliderGlow,
        } as React.CSSProperties
      }
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-[#D4AF37] bg-[#FFFDF9]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveStage('seed');
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0"
          >
            SoulForge
          </a>

          {/* Zone 2: 4 Concise Single-Line Stage Nav Links */}
          <nav aria-label="Workflow Stages" className="hidden md:flex items-center gap-6">
            {STAGES.map((stage) => {
              const active = viewMode === 'stepped' && activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    setViewMode('stepped');
                    setActiveStage(stage.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                    active
                      ? 'text-[#1E1B18] font-semibold border-[#B8891E]'
                      : 'text-[#5C5346] border-transparent hover:text-[#1E1B18]'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleOpenExportDrawer()}
              className="px-4 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)' }}
            >
              Export Profile
            </button>
          </div>
        </div>
        <div
          className="h-[2px] w-full"
          style={{ background: accentTheme.borderGradient }}
          aria-hidden="true"
        />
      </header>

      {/* Workspace Telemetry & Mode Toolbar (below header, clean unboxed metadata) */}
      <div className="border-b border-[#DFD3B8] bg-[#F3ECDA]/75">
        <div className="max-w-[1360px] mx-auto px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Clean Unboxed Metadata Strip */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5C5346]">
            <span className="font-semibold text-[#1E1B18]">
              {seed.name || 'Unnamed NPC'}
            </span>
            {seed.role && (
              <>
                <span aria-hidden="true">·</span>
                <span>{seed.role}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{effectiveGenre}</span>
            <span aria-hidden="true">·</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full border font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: accentTheme.badgeBg,
                color: accentTheme.badgeText,
                borderColor: accentTheme.badgeBorder,
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
              }}
            >
              Type {enneagram.notation} ({enneagram.wingTitle})
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#1E1B18]">{enneagram.instinctStack}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#5C5346]">
              {isHighTrustScene ? 'High-Trust' : `${stressLevel}% Stress`}
            </span>
          </div>

          {/* Mobile Stage Selector + View Layout Toggle */}
          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="inline-flex items-center p-1 bg-[#FFFDF9] border border-[#D4AF37] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('stepped')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'stepped'
                    ? 'bg-[#1E1B18] text-[#FFFDF9]'
                    : 'text-[#5C5346] hover:text-[#1E1B18]'
                }`}
              >
                4-Stage Stepper
              </button>
              <button
                type="button"
                onClick={() => setViewMode('workbench')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'workbench'
                    ? 'bg-[#1E1B18] text-[#FFFDF9]'
                    : 'text-[#5C5346] hover:text-[#1E1B18]'
                }`}
              >
                Full Workbench
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Stage Stepper */}
        {viewMode === 'stepped' && (
          <div className="md:hidden px-6 pb-3 flex items-center gap-2 overflow-x-auto">
            {STAGES.map((stage) => {
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1E1B18] text-[#FFFDF9] border border-[#D4AF37]'
                      : 'bg-[#FFFDF9] text-[#5C5346] border border-[#DFD3B8]'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content Stage */}
      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-10 space-y-16">
        {(viewMode === 'workbench' || activeStage === 'seed') && (
          <SeedIdentityModule
            seed={seed}
            coreType={enneagram.coreType}
            activePresetId={activePresetId}
            onChangeSeed={handleSeedChange}
            onLoadPreset={handleLoadPreset}
            onResetBlank={handleResetBlank}
            onNextStage={() => {
              setActiveStage('calibration');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {(viewMode === 'workbench' || activeStage === 'calibration') && (
          <CalibrationModule
            npcName={seed.name}
            npcRole={seed.role}
            calibration={calibration}
            enneagram={enneagram}
            stressLevel={stressLevel}
            isHighTrustScene={isHighTrustScene}
            onChangeCalibration={handleCalibrationChange}
            onNextStage={() => {
              setActiveStage('stress');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {(viewMode === 'workbench' || activeStage === 'stress') && (
          <StressMatrixModule
            profile={npcProfile}
            onChangeStressLevel={setStressLevel}
            onChangeTrigger={handleTriggerChange}
            onToggleHighTrust={setIsHighTrustScene}
            onUpdateMatrix={(m) => setAiMatrixOverride(m)}
            onNextStage={() => {
              setActiveStage('sandbox');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {(viewMode === 'workbench' || activeStage === 'sandbox') && (
          <DialogueSandboxModule
            profile={npcProfile}
            playerAction={playerAction}
            onChangePlayerAction={setPlayerAction}
            onChangeStressLevel={setStressLevel}
            onToggleHighTrust={setIsHighTrustScene}
            onApplyBehaviorAndDialogue={handleApplyBehaviorAndDialogue}
            onSetBarks={setBarks}
            onOpenExportDrawer={handleOpenExportDrawer}
            exportSectionRef={exportRef}
          />
        )}
      </main>

      <ExportDrawerModal
        isOpen={isExportDrawerOpen}
        onClose={() => setIsExportDrawerOpen(false)}
        profile={npcProfile}
        initialFormat={drawerInitialFormat}
      />

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DFD3B8] py-6 px-6 text-xs text-[#5C5346]">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SoulForge · Enneagram Behavioral NPC Engine</span>
          <span>Local workbench state auto-saved · Export JSON, Ink, Yarn, LLM Prompt, or Foundry VTT anytime</span>
        </div>
      </footer>
    </div>
  );
}
