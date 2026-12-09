import {
  ArrowVector,
  BehavioralMatrix,
  CalibrationSliders,
  ComputedEnneagram,
  EnneagramNumber,
  ExternalTrigger,
  InstinctCode,
  InstinctDetail,
  SpeechCadence,
  TypeMatch,
} from '../types/npc';

interface TypeDefinition {
  type: EnneagramNumber;
  title: string;
  center: 'Gut' | 'Heart' | 'Head';
  horneyan: 'Compliant' | 'Assertive' | 'Withdrawn';
  harmonic: 'Competency' | 'Positive-Outlook' | 'Reactive';
  /** Ideal coordinates on the 0-100 sliders */
  coords: {
    center: number;
    conflict: number;
    regulation: number;
    fear: number;
  };
  coreFear: string;
  coreDesire: string;
  stressTarget: EnneagramNumber;
  growthTarget: EnneagramNumber;
  stressManifestation: string;
  growthManifestation: string;
  speechCadence: SpeechCadence;
  baselineTemplate: string;
  defensiveTemplate: string;
  breakingTemplate: string;
  growthTemplate: string;
}

export const ENNEAGRAM_DEFINITIONS: Record<EnneagramNumber, TypeDefinition> = {
  1: {
    type: 1,
    title: 'The Reformer',
    center: 'Gut',
    horneyan: 'Compliant',
    harmonic: 'Competency',
    coords: { center: 0, conflict: 0, regulation: 0, fear: 5 },
    coreFear: 'Being corrupt, defective, hypocritical, or morally compromised.',
    coreDesire: 'To have integrity, maintain order, and justify their standards.',
    stressTarget: 4,
    growthTarget: 7,
    stressManifestation: 'Slips into Type 4 moody self-pity, feeling unappreciated, morally isolated, and bitter.',
    growthManifestation: 'Expands into Type 7 joyful adaptability, letting go of rigid perfectionism for curiosity.',
    speechCadence: {
      sentenceLength: 'Measured, precise, and grammatically complete.',
      verbBias: 'Modal verbs of obligation ("should", "ought", "proper", "must").',
      subtextHabit: 'Suppresses anger behind clipped politeness and moralizing corrections.',
      verbalTell: 'Tight pauses before correcting a minor factual or procedural error.',
      linguisticRule: 'Measured, corrective, moralizing, precise vocabulary; uses "should", "ought", and "proper".',
    },
    baselineTemplate: 'Pursues objectives through strict procedure, clear rules, and restrained self-discipline.',
    defensiveTemplate: 'Becomes pedantic and rigid; cites regulations or moral precedent to deflect personal vulnerability.',
    breakingTemplate: 'Disintegrates toward Type 4: turns bitingly resentful, brooding over betrayal, and self-righteous.',
    growthTemplate: 'Integrates toward Type 7: softens standards with dry humor, shares credit, and improvises solutions.',
  },
  2: {
    type: 2,
    title: 'The Helper',
    center: 'Heart',
    horneyan: 'Compliant',
    harmonic: 'Positive-Outlook',
    coords: { center: 50, conflict: 0, regulation: 50, fear: 25 },
    coreFear: 'Being unwanted, unloved, or unneeded by those they value.',
    coreDesire: 'To feel indispensable, warmly connected, and unconditionally appreciated.',
    stressTarget: 8,
    growthTarget: 4,
    stressManifestation: 'Erupts into Type 8 blunt coercion, demanding payback for unacknowledged sacrifices.',
    growthManifestation: 'Grounds into Type 4 honest self-awareness, naming their own needs without guilt.',
    speechCadence: {
      sentenceLength: 'Warm, relational clauses with attentive follow-up questions.',
      verbBias: 'Solicitous offers ("let me", "for you") paired with subtle ledger-keeping.',
      subtextHabit: 'Deflects own needs while tracking favors owed and emotional leverage.',
      verbalTell: 'Over-personalizes transactions and recalls past sacrifices as unspoken debt.',
      linguisticRule: 'Relational, warm-but-leveraged; deflects own needs and tracks favors owed.',
    },
    baselineTemplate: 'Builds alliances by anticipating unspoken needs and positioning themselves as essential.',
    defensiveTemplate: 'Flatters or guilt-trips subtly, reminding others of past favors while masking rising hurt.',
    breakingTemplate: 'Disintegrates toward Type 8: drops warmth entirely, issuing ultimatums and claiming owed loyalty.',
    growthTemplate: 'Integrates toward Type 4: speaks plainly about personal boundaries and offers help without strings.',
  },
  3: {
    type: 3,
    title: 'The Achiever',
    center: 'Heart',
    horneyan: 'Assertive',
    harmonic: 'Competency',
    coords: { center: 50, conflict: 50, regulation: 0, fear: 35 },
    coreFear: 'Being worthless, exposed as a fraud, or utterly unremarkable.',
    coreDesire: 'To appear successful, competent, and admired within their hierarchy.',
    stressTarget: 9,
    growthTarget: 6,
    stressManifestation: 'Numbs out into Type 9 disengaged apathy, stalling on decisions and hiding behind routine.',
    growthManifestation: 'Stabilizes into Type 6 loyal teamwork, valuing shared truth over curated image.',
    speechCadence: {
      sentenceLength: 'Crisp, status- and outcome-oriented clauses with zero wasted syllables.',
      verbBias: 'Action and leverage verbs ("secure", "deliver", "close", "handle").',
      subtextHabit: 'Pivots immediately away from vulnerability to protect competence and image.',
      verbalTell: 'Reframes mistakes as strategic pivots and watches the listener’s reaction for status cues.',
      linguisticRule: 'Crisp, status- and outcome-oriented; pivots away from vulnerability, image-conscious.',
    },
    baselineTemplate: 'Projects unflappable poise and reframes every obstacle as an efficiency problem.',
    defensiveTemplate: 'Spins setbacks into calculated strategy, exaggerates leverage, and avoids unscripted questions.',
    breakingTemplate: 'Disintegrates toward Type 9: goes eerily flat, disassociates, and lets crises stall out.',
    growthTemplate: 'Integrates toward Type 6: drops the polished facade, admits risk honestly, and protects allies.',
  },
  4: {
    type: 4,
    title: 'The Individualist',
    center: 'Heart',
    horneyan: 'Withdrawn',
    harmonic: 'Reactive',
    coords: { center: 50, conflict: 100, regulation: 100, fear: 20 },
    coreFear: 'Having no authentic identity, personal significance, or being fundamentally flawed.',
    coreDesire: 'To be truly understood in their uniqueness and preserve emotional depth.',
    stressTarget: 2,
    growthTarget: 1,
    stressManifestation: 'Clings in Type 2 anxious over-involvement, seeking desperate validation from unstable allies.',
    growthManifestation: 'Anchors into Type 1 principled action, channeling feeling into disciplined craft.',
    speechCadence: {
      sentenceLength: 'Expressive, uneven cadence alternating abrupt fragments with textured imagery.',
      verbBias: 'Comparative and interior verbs ("lack", "hollow", "ache", "miss").',
      subtextHabit: 'Highlights what is missing or misunderstood to test emotional depth.',
      verbalTell: 'Shifts into barbed irony or comparative melancholy when feeling flattened.',
      linguisticRule: 'Expressive, comparative; highlights what is missing or misunderstood, emotionally textured.',
    },
    baselineTemplate: 'Keeps deliberate distance while curating meaning, beauty, and emotional honesty.',
    defensiveTemplate: 'Withdraws into brooding irony, highlights how others fail to grasp the true stakes.',
    breakingTemplate: 'Disintegrates toward Type 2: abandons aloofness for frantic, possessive pleas or manipulation.',
    growthTemplate: 'Integrates toward Type 1: translates raw intuition into steady, impartial execution.',
  },
  5: {
    type: 5,
    title: 'The Investigator',
    center: 'Head',
    horneyan: 'Withdrawn',
    harmonic: 'Competency',
    coords: { center: 100, conflict: 100, regulation: 0, fear: 95 },
    coreFear: 'Being overwhelmed, depleted, helpless, or incompetent in an invasive world.',
    coreDesire: 'To achieve mastery, self-sufficiency, and clear predictive understanding.',
    stressTarget: 7,
    growthTarget: 8,
    stressManifestation: 'Scatters into Type 7 hyperactive speculation, chasing frantic contingency plans without grounding.',
    growthManifestation: 'Steps into Type 8 decisive presence, acting boldly on accumulated insight.',
    speechCadence: {
      sentenceLength: 'Economical, pared-down sentences stripped of emotional filler.',
      verbBias: 'Detached analytical verbs ("observe", "isolate", "deduce", "withhold").',
      subtextHabit: 'Hoards critical information and avoids emotional overcommitment.',
      verbalTell: 'Answers personal pressure with clinical framing and deliberate silence.',
      linguisticRule: 'Economical, detached, analytical; hoards information and avoids emotional overcommitment.',
    },
    baselineTemplate: 'Minimizes personal needs, observes from the periphery, and hoards actionable intelligence.',
    defensiveTemplate: 'Retreats behind technical jargon, walls off access, and discounts emotional urgency.',
    breakingTemplate: 'Disintegrates toward Type 7: spirals into scattered, manic theories and impulsive escapes.',
    growthTemplate: 'Integrates toward Type 8: steps forward unhesitatingly, commands the room, and backs allies.',
  },
  6: {
    type: 6,
    title: 'The Loyalist',
    center: 'Head',
    horneyan: 'Compliant',
    harmonic: 'Reactive',
    coords: { center: 100, conflict: 0, regulation: 100, fear: 85 },
    coreFear: 'Being without support, betrayed, or blindsided by an unseen threat.',
    coreDesire: 'To secure reliable alliances, clear contingency plans, and bedrock trust.',
    stressTarget: 3,
    growthTarget: 9,
    stressManifestation: 'Compensates in Type 3 hyper-vigilant performance, hiding panic behind brittle bravado.',
    growthManifestation: 'Relaxes into Type 9 grounded calm, trusting their own instincts without constant testing.',
    speechCadence: {
      sentenceLength: 'Vigilant, conditional clauses ("what if", "unless", "assuming").',
      verbBias: 'Threat-scanning and loyalty-testing verbs ("verify", "prove", "betray", "trap").',
      subtextHabit: 'Scans for hidden motives and stress-tests alliances before committing.',
      verbalTell: 'Counters statements with pointed conditional questions and worst-case checks.',
      linguisticRule: 'Vigilant, conditional ("what if," "unless"); tests loyalty and scans for hidden motives.',
    },
    baselineTemplate: 'Maps every risk vector, honors sworn obligations, and keeps quiet redundancies ready.',
    defensiveTemplate: 'Grows suspicious and contrarian; probes for hidden traps and hedges every commitment.',
    breakingTemplate: 'Disintegrates toward Type 3: puts on a brittle, ruthless efficiency mask to outrun panic.',
    growthTemplate: 'Integrates toward Type 9: breathes steadily, trusts proven allies, and mediates tension.',
  },
  7: {
    type: 7,
    title: 'The Enthusiast',
    center: 'Head',
    horneyan: 'Assertive',
    harmonic: 'Positive-Outlook',
    coords: { center: 100, conflict: 50, regulation: 50, fear: 65 },
    coreFear: 'Being trapped in pain, deprivation, boredom, or inescapable limitation.',
    coreDesire: 'To remain free, stimulated, and equipped with boundless options.',
    stressTarget: 1,
    growthTarget: 5,
    stressManifestation: 'Snaps into Type 1 rigid, irritable fault-finding when options are foreclosed.',
    growthManifestation: 'Deepens into Type 5 focused stillness, sitting with complexity instead of fleeing.',
    speechCadence: {
      sentenceLength: 'Fast-paced, tangential leaps linking multiple possibilities mid-breath.',
      verbBias: 'Option-multiplying verbs ("pivot", "reframe", "suppose", "slip").',
      subtextHabit: 'Reframes negatives into silver linings and resists being pinned to one grim commitment.',
      verbalTell: 'Darts sideways into a brighter tangent the moment consequences close in.',
      linguisticRule: 'Fast-paced, tangential; reframes negatives into options and resists being pinned down.',
    },
    baselineTemplate: 'Keeps multiple escape hatches open, charms rivals, and spots unconventional angles.',
    defensiveTemplate: 'Rationalizes danger away, talks faster, and offers flashy distractions to dodge accountability.',
    breakingTemplate: 'Disintegrates toward Type 1: turns surprisingly harsh, dogmatic, and punitive over ruined plans.',
    growthTemplate: 'Integrates toward Type 5: slows down, listens deeply, and commits fully to one difficult path.',
  },
  8: {
    type: 8,
    title: 'The Challenger',
    center: 'Gut',
    horneyan: 'Assertive',
    harmonic: 'Reactive',
    coords: { center: 0, conflict: 50, regulation: 100, fear: 50 },
    coreFear: 'Being controlled, humiliated, betrayed, or rendered weak by others.',
    coreDesire: 'To command their own fate, protect their inner circle, and test strength.',
    stressTarget: 5,
    growthTarget: 2,
    stressManifestation: 'Withdraws into Type 5 cold isolation, hoarding leverage and refusing all counsel.',
    growthManifestation: 'Opens into Type 2 protective generosity, using strength to nurture rather than dominate.',
    speechCadence: {
      sentenceLength: 'Direct, blunt, unadorned declarations and short commands.',
      verbBias: 'Imperative and territorial verbs ("step", "take", "drop", "prove").',
      subtextHabit: 'Presses straight against the listener’s resolve; respects strength and despises evasion.',
      verbalTell: 'Drops vocal volume or cuts off hedging speech with a flat ultimatum.',
      linguisticRule: 'Direct, imperative, territorial, blunt; respects strength and despises evasion.',
    },
    baselineTemplate: 'Takes direct command of the space, negotiates from overt leverage, and respects spine.',
    defensiveTemplate: 'Escalates confrontation deliberately; turns territorial and refuses small concessions.',
    breakingTemplate: 'Disintegrates toward Type 5: goes ice-cold, shuts out lieutenants, and plans scorched-earth retaliation.',
    growthTemplate: 'Integrates toward Type 2: lowers armor, extends genuine mercy, and shields the vulnerable.',
  },
  9: {
    type: 9,
    title: 'The Peacemaker',
    center: 'Gut',
    horneyan: 'Withdrawn',
    harmonic: 'Positive-Outlook',
    coords: { center: 0, conflict: 100, regulation: 50, fear: 55 },
    coreFear: 'Loss, fragmentation, irreconcilable conflict, or being forced into chaos.',
    coreDesire: 'To maintain inner steadiness, harmony, and undisturbed continuity.',
    stressTarget: 6,
    growthTarget: 3,
    stressManifestation: 'Fragments into Type 6 anxious catastrophizing, paralyzed by worst-case scenarios.',
    growthManifestation: 'Rises into Type 3 purposeful agency, claiming their own voice and taking decisive action.',
    speechCadence: {
      sentenceLength: 'Accommodating, diffuse clauses padded with softening qualifiers.',
      verbBias: 'Deflecting and consensus verbs ("perhaps", "suppose", "wait", "settle").',
      subtextHabit: 'Avoids direct confrontation via passive deflection until pushed past breaking point.',
      verbalTell: 'Agrees softly on the surface while subtly stalling any irreversible commitment.',
      linguisticRule: 'Accommodating, diffuse; avoids direct confrontation and uses passive deflection until pushed past breaking point.',
    },
    baselineTemplate: 'Absorbs friction in the room, mediates competing factions, and preserves routine.',
    defensiveTemplate: 'Becomes passively immovable; agrees vaguely while stalling execution indefinitely.',
    breakingTemplate: 'Disintegrates toward Type 6: spirals into sudden panic, suspicion, and frantic second-guessing.',
    growthTemplate: 'Integrates toward Type 3: steps into clear leadership, states wants directly, and drives closure.',
  },
};

const WING_TITLES: Record<string, string> = {
  '1w9': 'The Idealist',
  '1w2': 'The Advocate',
  '2w1': 'The Servant',
  '2w3': 'The Host',
  '3w2': 'The Charmer',
  '3w4': 'The Professional',
  '4w3': 'The Aristocrat',
  '4w5': 'The Bohemian',
  '5w4': 'The Iconoclast',
  '5w6': 'The Problem Solver',
  '6w5': 'The Defender',
  '6w7': 'The Buddy',
  '7w6': 'The Entertainer',
  '7w8': 'The Realist',
  '8w7': 'The Maverick',
  '8w9': 'The Bear',
  '9w8': 'The Referee',
  '9w1': 'The Dreamer',
};

const TRIGGER_MODIFIERS: Record<ExternalTrigger, string> = {
  Betrayal: 'Triggered by suspected disloyalty or broken oaths',
  'Resource Scarcity': 'Triggered by dwindling supplies, funds, or leverage',
  'Public Humiliation': 'Triggered by loss of face or status in front of witnesses',
  'Loss of Control': 'Triggered by unpredictable variables overriding their plan',
  'Physical Danger': 'Triggered by immediate lethal threat or cornered survival stakes',
};

export interface ScoringSliderInput {
  center?: number;
  stance?: number;
  harmonic?: number;
  fear?: number;
  instinct?: number;
  health?: number;
}

export interface CalculatedEnneagramResult {
  coreType: EnneagramNumber;
  typeName: string;
  wing: EnneagramNumber;
  notation: string;
  wingStrengthPercent: number;
  instinctStack: string;
  dominantInstinct: InstinctDetail;
  secondaryInstinct: InstinctDetail;
  blindspotInstinct: InstinctDetail;
  stressArrow: EnneagramNumber;
  growthArrow: EnneagramNumber;
  healthLevel: number;
  healthBand: 'Healthy / Integrated' | 'Average / Defensive' | 'Unhealthy / Compulsive';
  topMatches: TypeMatch[];
  typeScores: Record<EnneagramNumber, number>;
}

interface EnneagramMatrixEntry {
  name: string;
  center: number;
  stance: number;
  harmonic: number;
  fear: number;
  stress: EnneagramNumber;
  growth: EnneagramNumber;
  wings: [EnneagramNumber, EnneagramNumber];
}

const ENNEAGRAM_MATRIX: Record<EnneagramNumber, EnneagramMatrixEntry> = {
  1: { name: 'The Reformer',      center: 0,   stance: 0,   harmonic: 0,   fear: 0,   stress: 4, growth: 7, wings: [9, 2] },
  2: { name: 'The Helper',        center: 50,  stance: 0,   harmonic: 50,  fear: 20,  stress: 8, growth: 4, wings: [1, 3] },
  3: { name: 'The Achiever',      center: 50,  stance: 50,  harmonic: 0,   fear: 25,  stress: 9, growth: 6, wings: [2, 4] },
  4: { name: 'The Individualist', center: 50,  stance: 100, harmonic: 100, fear: 15,  stress: 2, growth: 1, wings: [3, 5] },
  5: { name: 'The Investigator',  center: 100, stance: 100, harmonic: 0,   fear: 95,  stress: 7, growth: 8, wings: [4, 6] },
  6: { name: 'The Loyalist',      center: 100, stance: 0,   harmonic: 100, fear: 100, stress: 3, growth: 9, wings: [5, 7] },
  7: { name: 'The Enthusiast',    center: 100, stance: 50,  harmonic: 50,  fear: 75,  stress: 1, growth: 5, wings: [6, 8] },
  8: { name: 'The Challenger',    center: 0,   stance: 50,  harmonic: 100, fear: 50,  stress: 5, growth: 2, wings: [7, 9] },
  9: { name: 'The Peacemaker',    center: 0,   stance: 100, harmonic: 50,  fear: 60,  stress: 6, growth: 3, wings: [8, 1] },
};

function affinity(val: number, target: number, sigma: number = 32): number {
  const diff = val - target;
  return Math.exp(-(diff * diff) / (2 * sigma * sigma));
}

export function calculateEnneagramProfile(sliders: ScoringSliderInput): CalculatedEnneagramResult {
  const {
    center = 50,
    stance = 50,
    harmonic = 50,
    fear = 50,
    instinct = 50,
    health = 5,
  } = sliders;

  const rawScores: Record<number, number> = {};
  let totalScore = 0;

  for (let t = 1; t <= 9; t++) {
    const type = t as EnneagramNumber;
    const profile = ENNEAGRAM_MATRIX[type];

    const centerScore = affinity(center, profile.center, 30) * 0.30;
    const stanceScore = affinity(stance, profile.stance, 30) * 0.30;
    const harmonicScore = affinity(harmonic, profile.harmonic, 30) * 0.25;
    const fearScore = affinity(fear, profile.fear, 35) * 0.15;

    const combined = centerScore + stanceScore + harmonicScore + fearScore;
    rawScores[type] = combined;
    totalScore += combined;
  }

  const rankedTypes: TypeMatch[] = Object.entries(rawScores)
    .map(([type, score]) => ({
      type: Number(type) as EnneagramNumber,
      probability: totalScore > 0 ? Math.round((score / totalScore) * 100) : 11,
      raw: score,
    }))
    .sort((a, b) => b.raw - a.raw);

  const typeScores = {} as Record<EnneagramNumber, number>;
  for (const item of rankedTypes) {
    typeScores[item.type] = item.probability;
  }

  const coreType = rankedTypes[0].type;
  const coreData = ENNEAGRAM_MATRIX[coreType];

  const [wingA, wingB] = coreData.wings;
  const dominantWing = rawScores[wingA] >= rawScores[wingB] ? wingA : wingB;
  const wingTotal = rawScores[wingA] + rawScores[wingB];
  const wingBalance = wingTotal > 0 ? Math.round((rawScores[dominantWing] / wingTotal) * 100) : 50;

  const instinctScores: InstinctDetail[] = [
    { code: 'sp' as InstinctCode, label: 'Self-Preservation', score: affinity(instinct, 0, 34) },
    { code: 'so' as InstinctCode, label: 'Social', score: affinity(instinct, 50, 30) },
    { code: 'sx' as InstinctCode, label: 'One-to-One (Sexual)', score: affinity(instinct, 100, 34) },
  ].sort((a, b) => b.score - a.score);

  const instinctStack = `${instinctScores[0].code}/${instinctScores[1].code}`;

  let healthBand: CalculatedEnneagramResult['healthBand'] = 'Average / Defensive';
  if (health <= 3) healthBand = 'Healthy / Integrated';
  else if (health >= 7) healthBand = 'Unhealthy / Compulsive';

  return {
    coreType,
    typeName: coreData.name,
    wing: dominantWing,
    notation: `${coreType}w${dominantWing}`,
    wingStrengthPercent: wingBalance,
    instinctStack,
    dominantInstinct: instinctScores[0],
    secondaryInstinct: instinctScores[1],
    blindspotInstinct: instinctScores[2],
    stressArrow: coreData.stress,
    growthArrow: coreData.growth,
    healthLevel: Math.round(health),
    healthBand,
    topMatches: rankedTypes.slice(0, 3),
    typeScores,
  };
}

export function computeEnneagramProfile(sliders: CalibrationSliders): ComputedEnneagram {
  const scored = calculateEnneagramProfile({
    center: sliders.centerAxis,
    stance: sliders.conflictStrategy,
    harmonic: sliders.emotionalRegulation,
    fear: sliders.coreFearTrigger,
    instinct: sliders.socialOrientation,
    health: sliders.mentalHealthLevel,
  });

  const def = ENNEAGRAM_DEFINITIONS[scored.coreType];
  const stressDef = ENNEAGRAM_DEFINITIONS[scored.stressArrow];
  const growthDef = ENNEAGRAM_DEFINITIONS[scored.growthArrow];

  const wingTitle = WING_TITLES[scored.notation] ?? scored.typeName;

  const stressArrow: ArrowVector = {
    targetType: scored.stressArrow,
    targetTitle: stressDef.title,
    manifestation: def.stressManifestation,
  };

  const growthArrow: ArrowVector = {
    targetType: scored.growthArrow,
    targetTitle: growthDef.title,
    manifestation: def.growthManifestation,
  };

  return {
    coreType: scored.coreType,
    typeName: scored.typeName,
    wing: scored.wing,
    notation: scored.notation,
    typeLabel: scored.notation,
    archetypeTitle: scored.typeName,
    wingTitle,
    wingStrengthPercent: scored.wingStrengthPercent,
    center: def.center,
    horneyanTriad: def.horneyan,
    harmonicGroup: def.harmonic,
    instinctStack: scored.instinctStack,
    dominantInstinct: scored.dominantInstinct.code,
    dominantInstinctDetail: scored.dominantInstinct,
    blindspotInstinct: scored.blindspotInstinct,
    secondaryInstinct: scored.secondaryInstinct.code,
    healthLevel: scored.healthLevel,
    healthBand: scored.healthBand,
    coreFear: def.coreFear,
    coreDesire: def.coreDesire,
    speechCadence: def.speechCadence,
    stressArrow,
    growthArrow,
    topMatches: scored.topMatches,
    typeScores: scored.typeScores,
  };
}

export function buildDeterministicMatrix(
  enneagram: ComputedEnneagram,
  mentalHealthLevel: number,
  externalTrigger: ExternalTrigger
): BehavioralMatrix {
  const def = ENNEAGRAM_DEFINITIONS[enneagram.coreType];
  const triggerNote = TRIGGER_MODIFIERS[externalTrigger];
  const healthMod =
    mentalHealthLevel >= 7
      ? 'Baseline guardrails are already frayed due to compulsive unhealthy habits.'
      : mentalHealthLevel <= 3
        ? 'Healthy self-awareness buffers initial friction before defenses lock in.'
        : 'Defenses activate reliably once personal boundaries are pressed.';

  return {
    baseline: `${def.baselineTemplate} (${enneagram.instinctStack.toUpperCase()} priority). ${healthMod}`,
    defensiveEscalation: `${def.defensiveTemplate} ${triggerNote}: leans heavily into ${enneagram.wingTitle} (${enneagram.notation}) instincts to control the exchange.`,
    breakingPoint: `${def.breakingTemplate} Under acute ${externalTrigger.toLowerCase()}, their public mask fractures completely.`,
    growthState: `${def.growthTemplate} When high trust is earned, their core fear subsides and they drop protective tells.`,
    isAiRefined: false,
  };
}

export function getSlidersForType(targetType: EnneagramNumber): Partial<CalibrationSliders> {
  const entry = ENNEAGRAM_MATRIX[targetType];
  return {
    centerAxis: entry.center,
    conflictStrategy: entry.stance,
    emotionalRegulation: entry.harmonic,
    coreFearTrigger: entry.fear,
  };
}

export interface CenterInkTheme {
  center: 'Gut' | 'Heart' | 'Head';
  primaryHex: string;
  secondaryHex: string;
  tintBg: string;
  label: string;
}

export function getCenterInkTheme(coreType: EnneagramNumber): CenterInkTheme {
  if (coreType === 8 || coreType === 9 || coreType === 1) {
    return {
      center: 'Gut',
      primaryHex: '#B91C1C', // Crimson / Ruby Ink
      secondaryHex: '#D97706', // Burnished Amber
      tintBg: '#FDF2F2',
      label: 'Gut Center · Instinctive Ink',
    };
  }
  if (coreType === 2 || coreType === 3 || coreType === 4) {
    return {
      center: 'Heart',
      primaryHex: '#7E22CE', // Royal Amethyst
      secondaryHex: '#BE185D', // Rose Gold
      tintBg: '#F9F3FE',
      label: 'Heart Center · Sovereign Ink',
    };
  }
  return {
    center: 'Head',
    primaryHex: '#1D4ED8', // Deep Sapphire
    secondaryHex: '#047857', // Verdigris Emerald
    tintBg: '#EFF5FD',
    label: 'Head Center · Astral Ink',
  };
}

export interface CenterAccentTheme {
  centerName: string;
  borderGradient: string;
  solidBorder: string;
  cardShadow: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  sliderAccent: string;
  sliderThumbGradient: string;
  sliderGlow: string;
}

export function getCenterAccentTheme(coreType: EnneagramNumber | number): CenterAccentTheme {
  // Gut Center (8, 9, 1) -> Solar Topaz & Terracotta
  if ([8, 9, 1].includes(coreType)) {
    return {
      centerName: 'Instinct / Gut Triad',
      borderGradient: 'linear-gradient(135deg, #E07A5F 0%, #F2CC8F 50%, #D4A373 100%)',
      solidBorder: '#E07A5F',
      cardShadow:
        '0 12px 30px -6px rgba(224, 122, 95, 0.22), 0 4px 10px -2px rgba(30, 27, 24, 0.06)',
      badgeBg: '#FDF2EE',
      badgeText: '#B84A2E',
      badgeBorder: '#E07A5F',
      sliderAccent: '#D96B4F',
      sliderThumbGradient: 'linear-gradient(135deg, #F2CC8F 0%, #E07A5F 100%)',
      sliderGlow: 'rgba(224, 122, 95, 0.45)',
    };
  }

  // Heart Center (2, 3, 4) -> Orchid Quartz & Rose Foil
  if ([2, 3, 4].includes(coreType)) {
    return {
      centerName: 'Image / Heart Triad',
      borderGradient: 'linear-gradient(135deg, #B565A7 0%, #E5989B 50%, #F4A261 100%)',
      solidBorder: '#B565A7',
      cardShadow:
        '0 12px 30px -6px rgba(181, 101, 167, 0.22), 0 4px 10px -2px rgba(30, 27, 24, 0.06)',
      badgeBg: '#FAF0F8',
      badgeText: '#8A3B7D',
      badgeBorder: '#B565A7',
      sliderAccent: '#A8559A',
      sliderThumbGradient: 'linear-gradient(135deg, #F4A261 0%, #B565A7 100%)',
      sliderGlow: 'rgba(181, 101, 167, 0.45)',
    };
  }

  // Head Center (5, 6, 7) -> Celestial Teal & Cobalt Foil
  return {
    centerName: 'Thinking / Head Triad',
    borderGradient: 'linear-gradient(135deg, #2A9D8F 0%, #4EA8DE 50%, #90E0EF 100%)',
    solidBorder: '#2A9D8F',
    cardShadow:
      '0 12px 30px -6px rgba(42, 157, 143, 0.22), 0 4px 10px -2px rgba(30, 27, 24, 0.06)',
    badgeBg: '#EEF8F7',
    badgeText: '#1D6F65',
    badgeBorder: '#2A9D8F',
    sliderAccent: '#238A7E',
    sliderThumbGradient: 'linear-gradient(135deg, #90E0EF 0%, #2A9D8F 100%)',
    sliderGlow: 'rgba(42, 157, 143, 0.45)',
  };
}


