import React from 'react';
import { RotateCcw } from 'lucide-react';
import { GENRE_OPTIONS, NPC_PRESETS, NpcPreset } from '../data/presets';
import { getCenterAccentTheme } from '../engine/enneagram';
import { CharacterSeed, EnneagramNumber } from '../types/npc';
import { GrimoireCard } from './GrimoireCard';

interface SeedIdentityModuleProps {
  seed: CharacterSeed;
  coreType?: EnneagramNumber;
  activePresetId: string | null;
  onChangeSeed: (updated: CharacterSeed) => void;
  onLoadPreset: (preset: NpcPreset) => void;
  onResetBlank: () => void;
  onNextStage: () => void;
}

export const SeedIdentityModule: React.FC<SeedIdentityModuleProps> = ({
  seed,
  coreType = 6,
  activePresetId,
  onChangeSeed,
  onLoadPreset,
  onResetBlank,
  onNextStage,
}) => {
  const accentTheme = getCenterAccentTheme(coreType);
  const updateField = <K extends keyof CharacterSeed>(key: K, value: CharacterSeed[K]) => {
    onChangeSeed({ ...seed, [key]: value });
  };

  return (
    <section aria-labelledby="seed-heading" className="space-y-8">
      {/* Section Header + Sample Preset Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#DFD3B8]">
        <div>
          <p className="text-xs font-mono text-[#8A681B] tracking-wide">01. Seed Identity</p>
          <h2
            id="seed-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] tracking-tight"
          >
            Base Character &amp; Narrative Tension
          </h2>
          <p className="mt-1.5 text-sm text-[#5C5346] max-w-2xl">
            Establish the character’s outer social role, immediate stakes, and the fracture line between what they show the world and what they hide.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#5C5346] mr-1">Load Sample NPC:</span>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FFFDF9] border border-[#D4AF37] rounded-lg">
            {NPC_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onLoadPreset(preset)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1E1B18] text-[#FFFDF9]'
                      : 'text-[#5C5346] hover:text-[#1E1B18] hover:bg-[#F3ECDA]'
                  }`}
                >
                  {preset.seed.name}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onResetBlank}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5C5346] hover:text-[#1E1B18] bg-[#FFFDF9] border border-[#DFD3B8] hover:border-[#C59B27] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Form Surface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <GrimoireCard
          watermark
          accentTheme={accentTheme}
          ornaments={false}
          className="lg:col-span-7 p-6 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="npc-name" className="block text-xs font-semibold text-[#1E1B18] mb-2">
                Character Name
              </label>
              <input
                id="npc-name"
                type="text"
                value={seed.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Captain Vane"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#D8CBB0] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B8891E] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="npc-role" className="block text-xs font-semibold text-[#1E1B18] mb-2">
                Role / Archetype
              </label>
              <input
                id="npc-role"
                type="text"
                value={seed.role}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="e.g., Disgraced Harbor Master"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#D8CBB0] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B8891E] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="npc-genre" className="block text-xs font-semibold text-[#1E1B18] mb-2">
                Genre / World Tone
              </label>
              <select
                id="npc-genre"
                value={seed.genre}
                onChange={(e) => updateField('genre', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#D8CBB0] rounded-lg text-[#1E1B18] focus:outline-none focus:border-[#B8891E] transition-colors"
              >
                {GENRE_OPTIONS.map((g) => (
                  <option key={g} value={g} className="bg-[#FFFDF9] text-[#1E1B18]">
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {seed.genre === 'Custom' ? (
              <div>
                <label htmlFor="npc-custom-genre" className="block text-xs font-semibold text-[#1E1B18] mb-2">
                  Custom Tone Specification
                </label>
                <input
                  id="npc-custom-genre"
                  type="text"
                  value={seed.customGenre}
                  onChange={(e) => updateField('customGenre', e.target.value)}
                  placeholder="e.g., Solarpunk Court Intrigue"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#D8CBB0] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B8891E] transition-colors"
                />
              </div>
            ) : (
              <div className="flex flex-col justify-end pb-1">
                <p className="text-xs text-[#5C5346] leading-relaxed">
                  Selected tone supplies background texture while Enneagram rules govern speech syntax and subtext.
                </p>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="npc-goal" className="block text-xs font-semibold text-[#1E1B18] mb-2">
              Core Goal / Immediate Desire
            </label>
            <textarea
              id="npc-goal"
              rows={3}
              value={seed.goal}
              onChange={(e) => updateField('goal', e.target.value)}
              placeholder="What do they urgently want to secure, protect, or conceal in the current act?"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#D8CBB0] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B8891E] transition-colors resize-none leading-relaxed"
            />
          </div>
        </GrimoireCard>

        {/* Right Column: Illuminated Fault Line Foil Card */}
        <div className="lg:col-span-5 flex">
          <GrimoireCard
            foilFrame
            watermark
            accentTheme={accentTheme}
            className="flex flex-col justify-between p-7 space-y-6 w-full"
          >
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#1E1B18]">
                    Psychological Fault Line
                  </h3>
                  <span
                    className="px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: accentTheme.badgeBg,
                      color: accentTheme.badgeText,
                      borderColor: accentTheme.badgeBorder,
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    Dramatic Core
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5C5346]">
                  Conflict emerges where the NPC’s rehearsed social armor collides with what they cannot afford to expose.
                </p>
              </div>

              <div className="relative pl-3.5 border-l-[3px]" style={{ borderColor: accentTheme.solidBorder }}>
                <label htmlFor="npc-mask" className="block text-xs font-semibold text-[#8A681B] mb-2">
                  Public Mask (How they present)
                </label>
                <textarea
                  id="npc-mask"
                  rows={3}
                  value={seed.publicMask}
                  onChange={(e) => updateField('publicMask', e.target.value)}
                  placeholder="e.g., Gruff, incorruptible dockside bureaucrat who quotes maritime law."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#E2D4B5] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B8891E] transition-colors resize-none leading-relaxed"
                />
              </div>

              <div className="relative pl-3.5 border-l-[3px] border-[#DC2626]/70">
                <label htmlFor="npc-vulnerability" className="block text-xs font-semibold text-[#991B1B] mb-2">
                  Hidden Vulnerability (What they protect)
                </label>
                <textarea
                  id="npc-vulnerability"
                  rows={3}
                  value={seed.hiddenVulnerability}
                  onChange={(e) => updateField('hiddenVulnerability', e.target.value)}
                  placeholder="e.g., Lost a previous crew to mutiny; terrified of being blindsided."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EC] border border-[#E2D4B5] rounded-lg text-[#1E1B18] placeholder-[#9B8F7B] focus:outline-none focus:border-[#B91C1C]/60 transition-colors resize-none leading-relaxed"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8DEC8] flex items-center justify-between gap-4">
              <span className="text-xs text-[#5C5346]">
                Next: Tune 6 axes to illuminate archetype
              </span>
              <button
                type="button"
                onClick={onNextStage}
                className="px-4 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Calibrate Psychology →
              </button>
            </div>
          </GrimoireCard>
        </div>
      </div>
    </section>
  );
};
