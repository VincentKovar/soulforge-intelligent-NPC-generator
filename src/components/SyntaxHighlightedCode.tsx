import React from 'react';
import { ExportFormat } from '../types/npc';

interface SyntaxHighlightedCodeProps {
  code: string;
  format: ExportFormat;
}

function tokenizeJsonLine(line: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /("(?:\\.|[^"\\])*")\s*:|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|([{}[\],:])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }

    if (match[1]) {
      parts.push(
        <span key={keyIdx++} className="text-[#92400E] font-medium">
          {match[1]}
        </span>
      );
      parts.push(
        <span key={keyIdx++} className="text-[#7A6F5D]">
          :
        </span>
      );
    } else if (match[2]) {
      parts.push(
        <span key={keyIdx++} className="text-[#047857]">
          {match[2]}
        </span>
      );
    } else if (match[3]) {
      parts.push(
        <span key={keyIdx++} className="text-[#1D4ED8] font-medium">
          {match[3]}
        </span>
      );
    } else if (match[4]) {
      parts.push(
        <span key={keyIdx++} className="text-[#1D4ED8]">
          {match[4]}
        </span>
      );
    } else if (match[5]) {
      parts.push(
        <span key={keyIdx++} className="text-[#7A6F5D]">
          {match[5]}
        </span>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

function tokenizeInkLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('//')) {
    return <span className="text-[#6E6250] italic">{line}</span>;
  }
  if (trimmed.startsWith('===')) {
    return <span className="text-[#92400E] font-semibold">{line}</span>;
  }
  if (trimmed.startsWith('VAR ')) {
    const rest = line.replace(/^(\s*VAR\s+)([a-zA-Z0-9_]+)(\s*=\s*)(.*)$/, (_, v, name, eq, val) => {
      return `${v}\u0000${name}\u0000${eq}\u0000${val}`;
    });
    const segs = rest.split('\u0000');
    if (segs.length === 4) {
      return (
        <>
          <span className="text-[#7E22CE] font-medium">{segs[0]}</span>
          <span className="text-[#1D4ED8]">{segs[1]}</span>
          <span className="text-[#7A6F5D]">{segs[2]}</span>
          <span className="text-[#047857]">{segs[3]}</span>
        </>
      );
    }
  }
  if (trimmed.startsWith('+ [')) {
    const idx = line.indexOf('->');
    if (idx !== -1) {
      return (
        <>
          <span className="text-[#92400E] font-medium">{line.slice(0, idx)}</span>
          <span className="text-[#7E22CE] font-medium">{line.slice(idx)}</span>
        </>
      );
    }
    return <span className="text-[#92400E] font-medium">{line}</span>;
  }
  if (trimmed.startsWith('~') || trimmed.startsWith('->')) {
    return <span className="text-[#7E22CE] font-medium">{line}</span>;
  }

  // Highlight quoted strings inside dialogue lines
  const segments = line.split(/("(?:\\.|[^"\\])*")/g);
  return segments.map((seg, i) =>
    seg.startsWith('"') && seg.endsWith('"') ? (
      <span key={i} className="text-[#047857]">
        {seg}
      </span>
    ) : (
      <span key={i} className="text-[#1E1B18]">
        {seg}
      </span>
    )
  );
}

function tokenizeYarnLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('//')) {
    return <span className="text-[#6E6250] italic">{line}</span>;
  }
  if (trimmed.startsWith('title:') || trimmed.startsWith('tags:') || trimmed === '---' || trimmed === '===') {
    return <span className="text-[#92400E] font-semibold">{line}</span>;
  }
  if (trimmed.startsWith('<<')) {
    const parts = line.split(/(\$[a-zA-Z0-9_]+)/g);
    return parts.map((p, i) =>
      p.startsWith('$') ? (
        <span key={i} className="text-[#1D4ED8] font-medium">
          {p}
        </span>
      ) : (
        <span key={i} className="text-[#7E22CE] font-medium">
          {p}
        </span>
      )
    );
  }
  if (trimmed.startsWith('->')) {
    return <span className="text-[#047857] font-medium">{line}</span>;
  }
  const colonIdx = line.indexOf(':');
  if (colonIdx > 0 && colonIdx < 40) {
    return (
      <>
        <span className="text-[#8A681B] font-semibold">{line.slice(0, colonIdx + 1)}</span>
        <span className="text-[#1E1B18]">{line.slice(colonIdx + 1)}</span>
      </>
    );
  }
  return <span className="text-[#1E1B18]">{line}</span>;
}

function tokenizePromptOrMarkdownLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) {
    return <span className="text-[#92400E] font-semibold">{line}</span>;
  }
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return <span className="text-[#1D4ED8] font-semibold">{line}</span>;
  }
  if (trimmed.startsWith('>')) {
    return <span className="text-[#5C5346] italic">{line}</span>;
  }
  if (trimmed.startsWith('|')) {
    return <span className="text-[#3D352B]">{line}</span>;
  }
  if (trimmed.startsWith('- ')) {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((p, i) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return (
          <span key={i} className="text-[#8A681B] font-semibold">
            {p}
          </span>
        );
      }
      if (p.startsWith('`') && p.endsWith('`')) {
        return (
          <span key={i} className="text-[#1D4ED8]">
            {p}
          </span>
        );
      }
      return (
        <span key={i} className="text-[#1E1B18]">
          {p}
        </span>
      );
    });
  }
  return <span className="text-[#1E1B18]">{line}</span>;
}

export const SyntaxHighlightedCode: React.FC<SyntaxHighlightedCodeProps> = ({ code, format }) => {
  const lines = code.split('\n');

  return (
    <div className="font-mono text-xs leading-relaxed select-text text-[#1E1B18]">
      {lines.map((line, index) => {
        let rendered: React.ReactNode;
        if (format === 'json') {
          rendered = tokenizeJsonLine(line);
        } else if (format === 'ink') {
          rendered = tokenizeInkLine(line);
        } else if (format === 'yarn') {
          rendered = tokenizeYarnLine(line);
        } else {
          rendered = tokenizePromptOrMarkdownLine(line);
        }

        return (
          <div key={index} className="flex gap-4 px-4 py-0.5 hover:bg-[#EFE8D5]/60">
            <span
              className="w-8 shrink-0 text-right text-[#9C8E76] select-none tabular-nums"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="whitespace-pre-wrap break-words flex-1 min-w-0">
              {line.length > 0 ? rendered : ' '}
            </span>
          </div>
        );
      })}
    </div>
  );
};
