import React, { useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRun?: () => void;
  label: string;
  minHeight?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  onRun,
  label,
  minHeight = '280px',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lines = value.split('\n');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && onRun) {
      e.preventDefault();
      onRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  return (
    <div
      className="screen-3d-dark flex w-full overflow-hidden rounded-2xl transition-colors focus-within:ring-2 focus-within:ring-[#0B6E4F]/70"
      style={{ minHeight }}
    >
      <div
        aria-hidden="true"
        className="select-none border-r border-[#1C2F27] bg-[#0A1310] px-3 py-3.5 text-right font-mono text-xs leading-6 text-[#6B867A] tabular-nums"
      >
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        className="code-editor w-full flex-1 resize-none bg-transparent px-4 py-3.5 font-mono text-[13.5px] leading-6 text-[#ECF4F0] placeholder:text-[#6B867A] focus:outline-none"
        style={{ minHeight }}
      />
    </div>
  );
};
