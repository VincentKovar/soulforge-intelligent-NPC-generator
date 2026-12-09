import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import { getCenterAccentTheme } from '../engine/enneagram';
import { ExportFormat, NpcProfile } from '../types/npc';
import { downloadNpcExport, EXPORT_FORMATS } from '../utils/npcExporters';
import { SyntaxHighlightedCode } from './SyntaxHighlightedCode';

interface ExportDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: NpcProfile;
  initialFormat?: ExportFormat;
}

const TAB_KEYS: ExportFormat[] = ['json', 'ink', 'yarn', 'llm', 'vtt'];

export const ExportDrawerModal: React.FC<ExportDrawerModalProps> = ({
  isOpen,
  onClose,
  profile,
  initialFormat = 'json',
}) => {
  const [activeTab, setActiveTab] = useState<ExportFormat>(initialFormat);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveTab(initialFormat);
  }, [initialFormat, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const exporter = EXPORT_FORMATS[activeTab];
  const payload = useMemo(() => exporter.generate(profile), [exporter, profile]);
  const lineCount = useMemo(() => payload.split('\n').length, [payload]);
  const accentTheme = getCenterAccentTheme(profile.enneagram.coreType);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E1B18]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl h-full bg-[#FFFDF9] flex flex-col"
        style={{ boxShadow: accentTheme.cardShadow }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="absolute inset-y-0 left-0 w-[3px] z-20"
          style={{ background: accentTheme.borderGradient }}
          aria-hidden="true"
        />
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E8DEC8] flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#8A681B]">
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Multi-System Engine Exporter</span>
              <span
                className="px-2 py-0.5 rounded-full border text-[10px] font-semibold"
                style={{
                  backgroundColor: accentTheme.badgeBg,
                  color: accentTheme.badgeText,
                  borderColor: accentTheme.badgeBorder,
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                }}
              >
                {accentTheme.centerName}
              </span>
            </div>
            <h2
              id="export-drawer-title"
              className="mt-1 font-display text-2xl font-semibold text-[#1E1B18]"
            >
              {profile.seed.name || 'Unnamed NPC'} — Export Package
            </h2>
            <p className="mt-1 text-xs text-[#5C5346]">
              Derived live from centralized <code className="font-mono text-[#8A681B] font-medium">npcProfile</code> state · Type{' '}
              {profile.enneagram.notation} ({profile.enneagram.instinctStack}) ·{' '}
              {profile.isHighTrustScene ? 'High-Trust' : `${profile.stressLevel}% Stress`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export drawer"
            className="p-2 text-[#5C5346] hover:text-[#1E1B18] bg-[#FAF6EC] hover:bg-[#F3ECDA] border border-[#DFD3B8] hover:border-[#C59B27] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 5 Illuminated Parchment Pill Tabs */}
        <div className="px-6 py-3.5 border-b border-[#E8DEC8] bg-[#F7F3E8] space-y-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Export Formats">
            {TAB_KEYS.map((key) => {
              const fmt = EXPORT_FORMATS[key];
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#FFFDF9] text-[#1E1B18] border-[#D4AF37] font-semibold shadow-[0_2px_8px_rgba(180,83,9,0.12)]'
                      : 'bg-[#EFE8D5]/70 text-[#5C5346] border-[#DFD3B8] hover:text-[#1E1B18] hover:border-[#C59B27]'
                  }`}
                >
                  <span>{fmt.shortLabel}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] leading-none ${
                      isActive
                        ? 'bg-[#B45309] text-[#FFFDF9]'
                        : 'bg-[#E6DCC6] text-[#5C5346]'
                    }`}
                  >
                    .{fmt.extension}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C5346]">
            <span>
              <span className="text-[#1E1B18] font-semibold">{exporter.label}:</span> {exporter.targets}
            </span>
            <span className="font-mono tabular-nums text-[#7A6F5D]">
              {lineCount} lines · {payload.length.toLocaleString()} chars
            </span>
          </div>
        </div>

        {/* Live Scrollable Warm-Parchment Code Block */}
        <div className="flex-1 overflow-auto bg-[#F5EFE0] text-[#1E1B18] font-mono border-y border-[#E8DEC8] py-4">
          <SyntaxHighlightedCode code={payload} format={activeTab} />
        </div>

        {/* Drawer Action Footer */}
        <div className="px-6 py-4 border-t border-[#E8DEC8] bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-[#5C5346]">
            Press <kbd className="font-mono px-1.5 py-0.5 bg-[#FAF6EC] border border-[#DFD3B8] rounded text-[#1E1B18]">Esc</kbd> to return to workbench
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1E1B18] bg-[#FAF6EC] hover:bg-[#F3ECDA] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
              onClick={() => downloadNpcExport(profile, activeTab)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#1E1B18] hover:bg-[#332D26] text-[#FFFDF9] border border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Download File (.{exporter.extension})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
