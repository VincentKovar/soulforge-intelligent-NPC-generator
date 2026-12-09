export type EnneagramNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type InstinctCode = 'sp' | 'so' | 'sx';

export type ExternalTrigger =
  | 'Betrayal'
  | 'Resource Scarcity'
  | 'Public Humiliation'
  | 'Loss of Control'
  | 'Physical Danger';

export type WorkflowStage = 'seed' | 'calibration' | 'stress' | 'sandbox';

export type ExportFormat = 'json' | 'ink' | 'yarn' | 'llm' | 'vtt';

export interface CharacterSeed {
  name: string;
  role: string;
  genre: string;
  customGenre: string;
  goal: string;
  publicMask: string;
  hiddenVulnerability: string;
}

export interface CalibrationSliders {
  /** 0 = Gut/Instinctive, 50 = Heart/Image, 100 = Head/Analysis */
  centerAxis: number;
  /** 0 = Compliant/Duty-Bound, 50 = Assertive/Dominant, 100 = Withdrawn/Detached */
  conflictStrategy: number;
  /** 0 = Competency/Repressed, 50 = Positive-Outlook/Reframing, 100 = Reactive/Intense */
  emotionalRegulation: number;
  /** 0 = Corrupt/Unworthy, 50 = Helpless/Controlled, 100 = Isolated/Unprepared */
  coreFearTrigger: number;
  /** 0 = Self-Preservation (sp), 50 = Social (so), 100 = One-to-One/Sexual (sx) */
  socialOrientation: number;
  /** 1 = Healthy/Integrated, 5 = Average/Defensive, 9 = Unhealthy/Compulsive */
  mentalHealthLevel: number;
}

export interface SpeechCadence {
  sentenceLength: string;
  verbBias: string;
  subtextHabit: string;
  verbalTell: string;
  linguisticRule: string;
}

export interface ArrowVector {
  targetType: EnneagramNumber;
  targetTitle: string;
  manifestation: string;
}

export interface TypeMatch {
  type: EnneagramNumber;
  probability: number;
  raw: number;
}

export interface InstinctDetail {
  code: InstinctCode;
  label: string;
  score: number;
}

export interface ComputedEnneagram {
  coreType: EnneagramNumber;
  typeName: string;
  wing: EnneagramNumber;
  notation: string;
  typeLabel: string;
  archetypeTitle: string;
  wingTitle: string;
  wingStrengthPercent: number;
  center: 'Gut' | 'Heart' | 'Head';
  horneyanTriad: 'Compliant' | 'Assertive' | 'Withdrawn';
  harmonicGroup: 'Competency' | 'Positive-Outlook' | 'Reactive';
  instinctStack: string;
  dominantInstinct: InstinctCode;
  dominantInstinctDetail: InstinctDetail;
  blindspotInstinct: InstinctDetail;
  secondaryInstinct: InstinctCode;
  healthLevel: number;
  healthBand: 'Healthy / Integrated' | 'Average / Defensive' | 'Unhealthy / Compulsive';
  coreFear: string;
  coreDesire: string;
  speechCadence: SpeechCadence;
  stressArrow: ArrowVector;
  growthArrow: ArrowVector;
  topMatches: TypeMatch[];
  typeScores: Record<EnneagramNumber, number>;
}

export interface BehavioralMatrix {
  baseline: string;
  defensiveEscalation: string;
  breakingPoint: string;
  growthState: string;
  isAiRefined: boolean;
}

export interface DialogueTurn {
  id: string;
  timestamp: string;
  playerAction: string;
  stressLevel: number;
  externalTrigger: ExternalTrigger;
  isHighTrust: boolean;
  internalSubtext: string;
  bodyLanguage: string;
  spokenLine: string;
  appliedPhase: string;
  syntaxNotes: string;
  arrowShiftDirection?: 'none' | 'stress' | 'growth';
  activeBehavioralType?: number;
  shiftSummary?: string;
}

export interface GeneratedBark {
  category: string;
  line: string;
  deliveryNote: string;
}

export interface NpcProfile {
  id: string;
  seed: CharacterSeed;
  calibration: CalibrationSliders;
  stressLevel: number;
  externalTrigger: ExternalTrigger;
  isHighTrustScene: boolean;
  activeStateLabel?: string;
  enneagram: ComputedEnneagram;
  behavioralMatrix: BehavioralMatrix;
  dialogueHistory: DialogueTurn[];
  barks: GeneratedBark[];
}
