import { ExportFormat, NpcProfile } from '../types/npc';

export interface NormalizedExporterProfile {
  identity: {
    name: string;
    role: string;
    genre: string;
    goal: string;
    publicMask: string;
    hiddenVulnerability: string;
  };
  enneagram: {
    coreType: number;
    typeName: string;
    wing: number;
    notation: string;
    wingStrengthPercent: number;
    instinctStack: string;
    dominantInstinct?: { code: string; label: string };
    blindspotInstinct?: { code: string; label: string };
    stressArrow: number;
    growthArrow: number;
    healthLevel: number;
    healthBand: string;
  };
  stressLevel: number;
  externalTrigger: string;
  generated: {
    activeStateLabel: string;
    behavioralThresholds: {
      calmBaseline: string;
      defensiveEscalation: string;
      breakingPoint: string;
      growthState: string;
    };
    dialogueResponse: {
      internalSubtext: string;
      bodyLanguageTell: string;
      spokenLine: string;
    };
    barks: {
      combatAlert: string;
      idleAmbient: string;
      tradeRefusal: string;
      highTrustGreeting: string;
      breakingPointThreat: string;
    };
  };
}

function normalizeNpcProfile(npcProfile: NpcProfile | NormalizedExporterProfile): NormalizedExporterProfile {
  if ('identity' in npcProfile && 'generated' in npcProfile) {
    return npcProfile;
  }

  const p = npcProfile as NpcProfile;
  const effectiveGenre =
    p.seed.genre === 'Custom' ? p.seed.customGenre || 'Custom' : p.seed.genre || 'Unspecified';
  const latestTurn = p.dialogueHistory[0];

  const findBark = (needle: string, fallback: string) => {
    const found = p.barks.find((b) => b.category.toLowerCase().includes(needle.toLowerCase()));
    return found?.line || fallback;
  };

  return {
    identity: {
      name: p.seed.name || 'Unnamed NPC',
      role: p.seed.role || 'Unassigned Role',
      genre: effectiveGenre,
      goal: p.seed.goal || 'Protect personal agency and complete immediate objectives.',
      publicMask: p.seed.publicMask || 'Composed, guarded exterior.',
      hiddenVulnerability: p.seed.hiddenVulnerability || 'Deeply guarded core insecurity.',
    },
    enneagram: {
      coreType: p.enneagram.coreType,
      typeName: p.enneagram.typeName,
      wing: p.enneagram.wing,
      notation: p.enneagram.notation,
      wingStrengthPercent: p.enneagram.wingStrengthPercent,
      instinctStack: p.enneagram.instinctStack,
      dominantInstinct: p.enneagram.dominantInstinctDetail,
      blindspotInstinct: p.enneagram.blindspotInstinct,
      stressArrow: p.enneagram.stressArrow.targetType,
      growthArrow: p.enneagram.growthArrow.targetType,
      healthLevel: p.enneagram.healthLevel,
      healthBand: p.enneagram.healthBand,
    },
    stressLevel: p.isHighTrustScene ? Math.min(p.stressLevel, 15) : p.stressLevel,
    externalTrigger: p.externalTrigger,
    generated: {
      activeStateLabel:
        p.activeStateLabel ||
        (p.isHighTrustScene
          ? `High-Trust Integration -> Type ${p.enneagram.growthArrow.targetType}`
          : p.stressLevel > 70
            ? `Breaking Point -> Type ${p.enneagram.stressArrow.targetType}`
            : p.stressLevel > 30
              ? 'Defensive Escalation'
              : 'Baseline'),
      behavioralThresholds: {
        calmBaseline: p.behavioralMatrix.baseline,
        defensiveEscalation: p.behavioralMatrix.defensiveEscalation,
        breakingPoint: p.behavioralMatrix.breakingPoint,
        growthState: p.behavioralMatrix.growthState,
      },
      dialogueResponse: {
        internalSubtext:
          latestTurn?.internalSubtext ||
          `Guarding against ${p.enneagram.coreFear.toLowerCase()}`,
        bodyLanguageTell:
          latestTurn?.bodyLanguage || p.enneagram.speechCadence.verbalTell,
        spokenLine:
          latestTurn?.spokenLine ||
          `State your terms plainly, and keep your hands where I can see them.`,
      },
      barks: {
        combatAlert: findBark(
          'combat',
          `Stay where I can see you. Move again and we finish this.`
        ),
        idleAmbient: findBark(
          'idle',
          `Keep to the schedule. Everyone wants favors until the bill comes due.`
        ),
        tradeRefusal: findBark(
          'refusal',
          `Not at those terms, and not without collateral I can verify myself.`
        ),
        highTrustGreeting: findBark(
          'trust',
          `Step inside. You’ve proven you hold steady when the room turns cold.`
        ),
        breakingPointThreat: findBark(
          'breaking',
          `Push one inch further and watch what happens when I stop pretending this matters.`
        ),
      },
    },
  };
}

// Helper: Convert "Captain Vane" -> "captain_vane" for valid Ink/Yarn identifiers
function slugifyIdentifier(name = 'npc_character'): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return /^[0-9]/.test(clean) ? `npc_${clean}` : clean || 'npc_character';
}

// Helper: Escape double quotes inside Ink/Yarn string literals
function escapeScriptText(str = ''): string {
  return String(str).replace(/"/g, '\\"').replace(/\r?\n/g, ' ').trim();
}

/**
 * 1. Universal Engine JSON (.json)
 */
export function exportToUniversalJson(rawProfile: NpcProfile | NormalizedExporterProfile): string {
  const npcProfile = normalizeNpcProfile(rawProfile);
  const { identity, enneagram, stressLevel = 50, externalTrigger = '', generated } = npcProfile;

  const payload = {
    schema_version: '1.0.0',
    generator: 'SoulForge Enneagram NPC Engine',
    exported_at: new Date().toISOString(),
    identity: {
      id: slugifyIdentifier(identity.name),
      name: identity.name,
      role: identity.role,
      genre: identity.genre,
      immediate_goal: identity.goal,
      public_mask: identity.publicMask,
      hidden_vulnerability: identity.hiddenVulnerability,
    },
    enneagram_matrix: {
      core_type: enneagram.coreType,
      type_name: enneagram.typeName,
      wing: enneagram.wing,
      notation: enneagram.notation,
      wing_strength_pct: enneagram.wingStrengthPercent,
      instinctual_stack: enneagram.instinctStack,
      dominant_instinct: enneagram.dominantInstinct?.code || 'sp',
      blindspot_instinct: enneagram.blindspotInstinct?.code || 'sx',
      stress_arrow: enneagram.stressArrow,
      growth_arrow: enneagram.growthArrow,
      health_level: enneagram.healthLevel,
      health_band: enneagram.healthBand,
    },
    runtime_state: {
      initial_stress: stressLevel,
      active_trigger: externalTrigger,
      active_state_label: generated?.activeStateLabel || 'Baseline',
    },
    behavioral_thresholds: {
      calm_baseline: generated?.behavioralThresholds?.calmBaseline || '',
      defensive_escalation: generated?.behavioralThresholds?.defensiveEscalation || '',
      breaking_point: generated?.behavioralThresholds?.breakingPoint || '',
      growth_state: generated?.behavioralThresholds?.growthState || '',
    },
    sample_encounter: {
      internal_subtext: generated?.dialogueResponse?.internalSubtext || '',
      body_language_tell: generated?.dialogueResponse?.bodyLanguageTell || '',
      spoken_line: generated?.dialogueResponse?.spokenLine || '',
    },
    bark_bank: {
      combat_alert: generated?.barks?.combatAlert || '',
      idle_ambient: generated?.barks?.idleAmbient || '',
      trade_refusal: generated?.barks?.tradeRefusal || '',
      high_trust_greeting: generated?.barks?.highTrustGreeting || '',
      breaking_point_threat: generated?.barks?.breakingPointThreat || '',
    },
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * 2. Inkle Ink Script (.ink)
 */
export function exportToInk(rawProfile: NpcProfile | NormalizedExporterProfile): string {
  const npcProfile = normalizeNpcProfile(rawProfile);
  const { identity, enneagram, stressLevel = 50, generated } = npcProfile;
  const id = slugifyIdentifier(identity.name);
  const barks = generated?.barks;
  const dialogue = generated?.dialogueResponse;
  const thresholds = generated?.behavioralThresholds;

  return `// ============================================================================
// SoulForge NPC Export: ${identity.name} (${identity.role})
// Enneagram: ${enneagram.notation} (${enneagram.typeName}) | Instinct: ${enneagram.instinctStack}
// Stress Arrow -> Type ${enneagram.stressArrow} | Growth Arrow -> Type ${enneagram.growthArrow}
// ============================================================================

VAR ${id}_stress = ${stressLevel}
VAR ${id}_trust = 50
CONST ${id}_ENNEAGRAM = "${enneagram.notation}"

-> ${id}_encounter

=== ${id}_encounter ===
// Public Mask: ${escapeScriptText(identity.publicMask)}
// Hidden Vulnerability: ${escapeScriptText(identity.hiddenVulnerability)}

{
    - ${id}_stress > 70:
        // BREAKING POINT (Disintegrating toward Type ${enneagram.stressArrow})
        // Behavior: ${escapeScriptText(thresholds.breakingPoint)}
        [${escapeScriptText(dialogue.bodyLanguageTell || 'Eyes narrow, posture rigid.')}]
        "${escapeScriptText(barks.breakingPointThreat || dialogue.spokenLine)}"
    - ${id}_stress < 25 && ${id}_trust >= 60:
        // INTEGRATED / HIGH TRUST (Integrating toward Type ${enneagram.growthArrow})
        // Behavior: ${escapeScriptText(thresholds.growthState)}
        "${escapeScriptText(barks.highTrustGreeting || dialogue.spokenLine)}"
    - else:
        // BASELINE / DEFENSIVE (${enneagram.notation})
        // Subtext: ${escapeScriptText(dialogue.internalSubtext)}
        [${escapeScriptText(dialogue.bodyLanguageTell)}]
        "${escapeScriptText(dialogue.spokenLine)}"
}

+ [Press them on their hidden motive (+25 Stress)]
    ~ ${id}_stress = ${id}_stress + 25
    -> ${id}_encounter
+ [Offer a gesture of loyalty (-20 Stress, +20 Trust)]
    ~ ${id}_stress = MAX(0, ${id}_stress - 20)
    ~ ${id}_trust = ${id}_trust + 20
    -> ${id}_encounter
+ [Leave conversation]
    -> END

=== ${id}_barks ===
{ shuffle:
    - [Combat / Alert] "${escapeScriptText(barks.combatAlert)}"
    - [Idle / Ambient] "${escapeScriptText(barks.idleAmbient)}"
    - [Trade Refusal] "${escapeScriptText(barks.tradeRefusal)}"
    - [High-Trust Greeting] "${escapeScriptText(barks.highTrustGreeting)}"
    - [Breaking-Point Threat] "${escapeScriptText(barks.breakingPointThreat)}"
}
-> DONE
`;
}

/**
 * 3. Yarn Spinner Script (.yarn)
 */
export function exportToYarn(rawProfile: NpcProfile | NormalizedExporterProfile): string {
  const npcProfile = normalizeNpcProfile(rawProfile);
  const { identity, enneagram, stressLevel = 50, generated } = npcProfile;
  const id = slugifyIdentifier(identity.name);
  const speaker = identity.name.replace(/:/g, '');
  const barks = generated?.barks;
  const dialogue = generated?.dialogueResponse;
  const thresholds = generated?.behavioralThresholds;

  return `title: ${id}_Start
tags: enneagram_${enneagram.notation} instinct_${enneagram.instinctStack.replace('/', '_')}
---
<<declare $${id}_stress = ${stressLevel}>>
<<declare $${id}_trust = 50>>

// Archetype: ${identity.role} | Type ${enneagram.notation} (${enneagram.typeName})
// Stress Vector: Type ${enneagram.stressArrow} | Growth Vector: Type ${enneagram.growthArrow}

<<if $${id}_stress > 70>>
    // BREAKING POINT (Disintegrating toward Type ${enneagram.stressArrow})
    // ${escapeScriptText(thresholds.breakingPoint)}
    ${speaker}: ${escapeScriptText(barks.breakingPointThreat || dialogue.spokenLine)} #state:breaking_point
<<elseif $${id}_stress < 25 && $${id}_trust >= 60>>
    // INTEGRATED STATE (Integrating toward Type ${enneagram.growthArrow})
    // ${escapeScriptText(thresholds.growthState)}
    ${speaker}: ${escapeScriptText(barks.highTrustGreeting || dialogue.spokenLine)} #state:integrated
<<else>>
    // SUBTEXT: ${escapeScriptText(dialogue.internalSubtext)}
    // TELL: ${escapeScriptText(dialogue.bodyLanguageTell)}
    ${speaker}: ${escapeScriptText(dialogue.spokenLine)} #state:baseline
<<endif>>

-> Confront their vulnerability (+25 Stress)
    <<set $${id}_stress += 25>>
    <<jump ${id}_Start>>
-> Respect their boundaries (-20 Stress, +20 Trust)
    <<set $${id}_stress -= 20>>
    <<set $${id}_trust += 20>>
    <<jump ${id}_Start>>
-> End conversation
===

title: ${id}_Barks
tags: barks_${id}
---
<<if $${id}_stress > 70>>
    ${speaker}: ${escapeScriptText(barks.breakingPointThreat)} #bark:breaking_point
<<elseif $${id}_trust >= 60>>
    ${speaker}: ${escapeScriptText(barks.highTrustGreeting)} #bark:high_trust
<<else>>
    ${speaker}: ${escapeScriptText(barks.idleAmbient)} #bark:idle
<<endif>>
===
`;
}

/**
 * 4. AI Middleware / LLM System Prompt (.md)
 */
export function exportToLlmSystemPrompt(rawProfile: NpcProfile | NormalizedExporterProfile): string {
  const npcProfile = normalizeNpcProfile(rawProfile);
  const { identity, enneagram, stressLevel = 50, externalTrigger = 'None', generated } = npcProfile;
  const barks = generated?.barks;
  const thresholds = generated?.behavioralThresholds;

  return `# SYSTEM PROMPT: ${identity.name} (${identity.role})

You are roleplaying as **${identity.name}**, a ${identity.role} in a **${identity.genre}** setting. Stay strictly in character at all times. Never break fourth-wall framing or summarize your psychology explicitly unless forced by extreme circumstances.

## 1. Core Identity & Hidden Agenda
- **Immediate Goal:** ${identity.goal}
- **Public Mask (How you present to strangers):** ${identity.publicMask}
- **Hidden Vulnerability (What you protect at all costs):** ${identity.hiddenVulnerability}

## 2. Psychological Engine (Enneagram ${enneagram.notation} — ${enneagram.typeName})
- **Instinctual Variant Stack:** ${enneagram.instinctStack} (Primary focus: ${enneagram.dominantInstinct?.label || 'Self-Preservation'}; Blindspot: ${enneagram.blindspotInstinct?.label || 'One-to-One'})
- **Baseline Health Tier:** ${enneagram.healthLevel}/9 (${enneagram.healthBand})
- **Current Scene Stress:** ${stressLevel}/100 (Primary Trigger: ${externalTrigger})

## 3. Dynamic Behavioral Rules
- **When Calm (0–30% Stress):** ${thresholds.calmBaseline}
- **When Pressured (31–70% Stress):** ${thresholds.defensiveEscalation}
- **At Breaking Point (71–100% Stress — Disintegrating toward Type ${enneagram.stressArrow}):** ${thresholds.breakingPoint}
- **Under High Trust (Integrating toward Type ${enneagram.growthArrow}):** ${thresholds.growthState}

## 4. Voice & Bark Reference Examples
- **Ambient / Idle:** "${barks.idleAmbient}"
- **Refusing a Bad Deal:** "${barks.tradeRefusal}"
- **Combat / Danger Alert:** "${barks.combatAlert}"
- **High-Trust Greeting:** "${barks.highTrustGreeting}"
- **Breaking-Point Ultimatum:** "${barks.breakingPointThreat}"

## 5. Response Formatting Directive
Respond with brief, subtext-driven spoken dialogue matching your **Type ${enneagram.notation}** cadence. Include short bracketed physical tells (e.g., *[taps signet ring]*) only when tension shifts.
`;
}

/**
 * 5. Tabletop VTT / GM Markdown Card (.md)
 */
export function exportToVttMarkdown(rawProfile: NpcProfile | NormalizedExporterProfile): string {
  const npcProfile = normalizeNpcProfile(rawProfile);
  const { identity, enneagram, stressLevel = 50, externalTrigger = 'None', generated } = npcProfile;
  const barks = generated?.barks;
  const dialogue = generated?.dialogueResponse;
  const thresholds = generated?.behavioralThresholds;

  return `# ${identity.name}
*${identity.role} • ${identity.genre}*

> **Enneagram:** **${enneagram.notation}** (${enneagram.typeName}) | **Instincts:** \`${enneagram.instinctStack}\` | **Health:** ${enneagram.healthLevel}/9 (${enneagram.healthBand})  
> **Stress Arrow:** Type ${enneagram.stressArrow} | **Growth Arrow:** Type ${enneagram.growthArrow}

---

### Core Motivation & Mask
- **Immediate Desire:** ${identity.goal}
- **Public Mask:** ${identity.publicMask}
- **Hidden Vulnerability:** ||${identity.hiddenVulnerability}||
- **Primary Stress Trigger:** **${externalTrigger}** (Current Tension: ${stressLevel}%)

---

### Behavioral Escalation Clock
| Stress Tier | Psychological State | Roleplay & Negotiation Behavior |
| :--- | :--- | :--- |
| **0–30%** | **Baseline (${enneagram.notation})** | ${thresholds.calmBaseline} |
| **31–70%** | **Defensive Escalation** | ${thresholds.defensiveEscalation} |
| **71–100%** | **Disintegration → Type ${enneagram.stressArrow}** | ${thresholds.breakingPoint} |
| **High Trust** | **Integration → Type ${enneagram.growthArrow}** | ${thresholds.growthState} |

---

### Sample Scene Readout
- **Internal Subtext:** *${dialogue.internalSubtext}*
- **Body Language Tell:** [${dialogue.bodyLanguageTell}]
- **Spoken Line:** "${dialogue.spokenLine}"

### Quick GM Barks
- **Idle / Ambient:** "${barks.idleAmbient}"
- **Trade / Favor Refusal:** "${barks.tradeRefusal}"
- **Danger / Combat Alert:** "${barks.combatAlert}"
- **High-Trust Greeting:** "${barks.highTrustGreeting}"
- **Breaking-Point Threat:** "${barks.breakingPointThreat}"
`;
}

export interface ExporterDefinition {
  label: string;
  shortLabel: string;
  extension: string;
  mimeType: string;
  language: string;
  targets: string;
  generate: (npcProfile: NpcProfile | NormalizedExporterProfile) => string;
}

/**
 * Master Dispatcher & Browser Download Helper
 */
export const EXPORT_FORMATS: Record<ExportFormat, ExporterDefinition> = {
  json: {
    label: 'Universal Engine JSON',
    shortLabel: 'Universal JSON',
    extension: 'json',
    mimeType: 'application/json',
    language: 'json',
    targets: 'Unity ScriptableObject · Unreal DataTable · Godot Resource',
    generate: exportToUniversalJson,
  },
  ink: {
    label: 'Inkle Ink Script',
    shortLabel: 'Ink (.ink)',
    extension: 'ink',
    mimeType: 'text/plain',
    language: 'ink',
    targets: 'Inkle Ink · Unity Ink Integration · Conditional Knots',
    generate: exportToInk,
  },
  yarn: {
    label: 'Yarn Spinner Script',
    shortLabel: 'Yarn Spinner (.yarn)',
    extension: 'yarn',
    mimeType: 'text/plain',
    language: 'yarn',
    targets: 'Yarn Spinner (Unity / Godot) · <<declare>> & <<if>> Branches',
    generate: exportToYarn,
  },
  llm: {
    label: 'AI Middleware System Prompt',
    shortLabel: 'LLM System Prompt',
    extension: 'md',
    mimeType: 'text/markdown',
    language: 'markdown',
    targets: 'Inworld · Convai · Gemini NPC Middleware',
    generate: exportToLlmSystemPrompt,
  },
  vtt: {
    label: 'Tabletop VTT / GM Card',
    shortLabel: 'Tabletop VTT Card',
    extension: 'md',
    mimeType: 'text/markdown',
    language: 'markdown',
    targets: 'Foundry VTT · Obsidian · GM Roleplay Sheet',
    generate: exportToVttMarkdown,
  },
};

export function downloadNpcExport(
  npcProfile: NpcProfile | NormalizedExporterProfile,
  formatKey: ExportFormat = 'json'
): void {
  const exporter = EXPORT_FORMATS[formatKey];
  if (!exporter) throw new Error(`Unknown export format: ${formatKey}`);

  const normalized = normalizeNpcProfile(npcProfile);
  const content = exporter.generate(normalized);
  const filename = `${slugifyIdentifier(normalized.identity?.name)}_soulforge.${exporter.extension}`;

  const blob = new Blob([content], { type: `${exporter.mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
