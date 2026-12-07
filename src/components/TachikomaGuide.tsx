import React, { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import type { Dictionary } from '../i18n/dictionaries';
import { playSoftChime, playTactileClick } from '../utils/retroAudio';

interface TachikomaGuideProps {
  guide: Dictionary['guide'];
}

export const TachikomaGuide: React.FC<TachikomaGuideProps> = ({ guide }) => {
  const [open, setOpen] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);

  const cycleTip = () => {
    playTactileClick(740);
    setTipIdx((i) => (i + 1) % guide.tips.length);
  };

  const jumpTo = (hash: string) => {
    playSoftChime();
    setOpen(false);
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="dialog"
          aria-label={guide.name}
          className="w-[300px] sm:w-[330px] rounded-xl bg-[var(--bg-page)] text-[var(--ink-primary)] border border-[var(--border-strong)] p-4 shadow-2xl s9-frame"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
            <div className="font-mono-tech text-xs">
              <span className="text-[var(--accent-signal)] font-semibold">{guide.name}</span>
              <span className="text-[var(--ink-muted)] ml-2">· {guide.role}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                playTactileClick(500);
                setOpen(false);
              }}
              aria-label={guide.closeLabel}
              className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)] min-h-[3.5rem]">
            {guide.tips[tipIdx]}
          </p>

          <div className="mt-3.5 grid grid-cols-3 gap-1.5 font-mono-tech text-[11px]">
            <button
              type="button"
              onClick={() => jumpTo('#story')}
              className="text-center px-2 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-signal)] cursor-pointer"
            >
              {guide.actions.story}
            </button>
            <button
              type="button"
              onClick={() => jumpTo('#work')}
              className="text-center px-2 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-signal)] cursor-pointer"
            >
              {guide.actions.work}
            </button>
            <button
              type="button"
              onClick={() => jumpTo('#contact')}
              className="text-center px-2 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-signal)] cursor-pointer"
            >
              {guide.actions.contact}
            </button>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex justify-end">
            <button
              type="button"
              onClick={cycleTip}
              className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--accent-signal)] hover:underline cursor-pointer"
            >
              <span>{guide.nextTip}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Tactile Mini-Tachikoma Toggle Button */}
      <button
        type="button"
        onClick={() => {
          playSoftChime();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label={guide.toggleLabel}
        className="group relative w-14 h-14 rounded-2xl bg-[#0f1b23] border border-[#1e5bb8] hover:border-[#3be8b0] shadow-xl flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <svg viewBox="0 0 64 64" className="w-10 h-10" aria-hidden="true">
          <path
            d="M14 44 L8 54 M50 44 L56 54 M20 48 L16 56 M44 48 L48 56"
            stroke="#9cb2be"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="30" r="16" fill="#1E5BB8" stroke="#5CE1E6" strokeWidth="1.8" />
          <circle cx="32" cy="23" r="4.2" fill="#E6EFF2" />
          <circle cx="23" cy="34" r="4.2" fill="#E6EFF2" />
          <circle cx="41" cy="34" r="4.2" fill="#E6EFF2" />
          <circle cx="32" cy="23" r="2" fill="#3BE8B0" />
          <circle cx="23" cy="34" r="2" fill="#3BE8B0" />
          <circle cx="41" cy="34" r="2" fill="#3BE8B0" />
        </svg>
        <span className="sr-only">{guide.name}</span>
      </button>
    </div>
  );
};

export default TachikomaGuide;
