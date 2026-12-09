import { CalculatedEnneagramResult } from '../engine/enneagram';
import { EnneagramNumber, ExternalTrigger } from '../types/npc';

export interface BehaviorAndDialogueIdentity {
  name: string;
  role: string;
  genre: string;
  goal: string;
  publicMask: string;
  hiddenVulnerability: string;
}

export interface GenerateBehaviorAndDialogueParams {
  identity: BehaviorAndDialogueIdentity;
  enneagram: CalculatedEnneagramResult;
  stressLevel?: number;
  externalTrigger?: ExternalTrigger | string;
  playerInput?: string;
  isHighTrust?: boolean;
}

export interface GenerateBehaviorAndDialogueResult {
  activeStateLabel: string;
  dialogueResponse: {
    internalSubtext: string;
    bodyLanguageTell: string;
    spokenLine: string;
  };
  behavioralThresholds: {
    calmBaseline: string;
    defensiveEscalation: string;
    breakingPoint: string;
    growthState: string;
  };
  barks: {
    combatAlert: string;
    idleAmbient: string;
    tradeRefusal: string;
    highTrustGreeting: string;
    breakingPointThreat: string;
  };
  arrowShiftDirection?: 'none' | 'stress' | 'growth';
  activeBehavioralType?: EnneagramNumber;
}

export async function generateNpcBehaviorAndDialogue({
  identity,
  enneagram,
  stressLevel = 50,
  externalTrigger = 'Loss of Control',
  playerInput = "I step closer and ask what they're hiding.",
  isHighTrust = false,
}: GenerateBehaviorAndDialogueParams): Promise<GenerateBehaviorAndDialogueResult> {
  const response = await fetch('/api/npc/generate-behavior-and-dialogue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identity,
      enneagram,
      stressLevel,
      externalTrigger,
      playerInput,
      isHighTrust,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to generate behavioral profile and dialogue.');
  }

  return data as GenerateBehaviorAndDialogueResult;
}
