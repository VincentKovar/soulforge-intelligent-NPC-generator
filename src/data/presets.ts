import { CalibrationSliders, CharacterSeed, ExternalTrigger } from '../types/npc';

export interface NpcPreset {
  id: string;
  label: string;
  seed: CharacterSeed;
  calibration: CalibrationSliders;
  stressLevel: number;
  externalTrigger: ExternalTrigger;
  sampleAction: string;
}

export const GENRE_OPTIONS = [
  'Grimdark Fantasy',
  'Noir Sci-Fi',
  'Cozy Mystery',
  'Cyberpunk',
  'Historical Farce',
  'Cosmic Horror',
  'Custom',
] as const;

export const EXTERNAL_TRIGGERS: ExternalTrigger[] = [
  'Betrayal',
  'Resource Scarcity',
  'Public Humiliation',
  'Loss of Control',
  'Physical Danger',
];

export const NPC_PRESETS: NpcPreset[] = [
  {
    id: 'captain-vane',
    label: 'Captain Vane — Harbor Master',
    seed: {
      name: 'Captain Vane',
      role: 'Disgraced Harbor Master',
      genre: 'Grimdark Fantasy',
      customGenre: '',
      goal: 'Keep the flooded quarantine docks running long enough to smuggle his crew clear of the Inquisition’s blockade.',
      publicMask: 'Gruff, incorruptible dockside bureaucrat who quotes maritime law word for word.',
      hiddenVulnerability: 'Lost his previous vessel to a mutiny he failed to foresee; terrified of being blindsided again.',
    },
    calibration: {
      centerAxis: 92,
      conflictStrategy: 10,
      emotionalRegulation: 88,
      coreFearTrigger: 86,
      socialOrientation: 14,
      mentalHealthLevel: 6,
    },
    stressLevel: 48,
    externalTrigger: 'Betrayal',
    sampleAction: 'I draw my pistol and slide the forged manifest across the desk.',
  },
  {
    id: 'sera-lin',
    label: 'Sera Lin — Memory Broker',
    seed: {
      name: 'Sera Lin',
      role: 'Corporate Memory Broker',
      genre: 'Cyberpunk',
      customGenre: '',
      goal: 'Close a syndicate buyout of her neural vault before her own wiped childhood memories leak onto the black net.',
      publicMask: 'Razor-sharp, impeccably tailored fixer who never raises her voice or misses a decimal.',
      hiddenVulnerability: 'Without her curated prestige and implant status, she fears she is utterly hollow and replaceable.',
    },
    calibration: {
      centerAxis: 52,
      conflictStrategy: 54,
      emotionalRegulation: 14,
      coreFearTrigger: 28,
      socialOrientation: 48,
      mentalHealthLevel: 4,
    },
    stressLevel: 32,
    externalTrigger: 'Public Humiliation',
    sampleAction: 'I set a cracked data shard on the glass table—the unedited backup of your own 2079 audit.',
  },
  {
    id: 'father-barnaby',
    label: 'Father Barnaby — Antiquarian',
    seed: {
      name: 'Father Barnaby',
      role: 'Village Antiquarian',
      genre: 'Cozy Mystery',
      customGenre: '',
      goal: 'Protect the parish archive’s quiet equilibrium and shield his late sister’s letters from the visiting magistrate.',
      publicMask: 'Mild-mannered tea-pouring scholar who diffuses parish quarrels with gentle anecdotes.',
      hiddenVulnerability: 'Spent thirty years avoiding confrontation so completely that he let a local cover-up fester untouched.',
    },
    calibration: {
      centerAxis: 12,
      conflictStrategy: 90,
      emotionalRegulation: 52,
      coreFearTrigger: 54,
      socialOrientation: 35,
      mentalHealthLevel: 3,
    },
    stressLevel: 22,
    externalTrigger: 'Loss of Control',
    sampleAction: 'I offer to cover the parish restoration debt without asking what is locked in the vestry cellar.',
  },
];

export const QUICK_PLAYER_ACTIONS = [
  'I draw my pistol and slide the forged manifest across the desk.',
  'I offer to cover their debt without asking why.',
  'I expose their secret ledger in front of the whole room.',
  'I ask quietly what they are really afraid of losing tonight.',
];
