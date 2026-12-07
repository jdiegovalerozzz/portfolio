import React, { useState } from 'react';
import type { EngineeringPrinciple } from '../i18n/dictionaries';
import { playTactileClick } from '../utils/retroAudio';

interface PrinciplesDialProps {
  items: EngineeringPrinciple[];
}

export const PrinciplesDial: React.FC<PrinciplesDialProps> = ({ items }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = items[activeIndex] ?? items[0];

  const handleSelect = (idx: number) => {
    playTactileClick(500 + idx * 45);
    setActiveIndex(idx);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleSelect((idx + 1) % items.length);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      handleSelect((idx - 1 + items.length) % items.length);
    }
  };

  return (
    <div className="tactile-panel p-5 sm:p-8 shadow-sm">
      {/* Segmented Selector */}
      <div
        role="tablist"
        aria-label="Engineering principles"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
      >
        {items.map((item, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`principle-panel-${item.id}`}
              onClick={() => handleSelect(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`text-left p-3.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-[var(--accent-signal)] text-[var(--accent-signal-ink)] border-[var(--accent-signal)] shadow-sm'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-signal)]'
              }`}
            >
              <span className="text-xs sm:text-sm font-semibold leading-snug">{item.title}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isSelected ? 'bg-[var(--accent-signal-ink)]' : 'bg-[var(--border-strong)]'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Active Readout */}
      <div
        id={`principle-panel-${active.id}`}
        role="tabpanel"
        className="mt-6 pt-6 border-t border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-5">
          <h3 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            {active.title}
          </h3>
        </div>
        <div className="lg:col-span-7 space-y-3">
          <p className="text-lg sm:text-xl font-medium leading-snug text-[var(--ink-primary)]">
            {active.thesis}
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)] max-w-[65ch]">
            {active.practice}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrinciplesDial;
