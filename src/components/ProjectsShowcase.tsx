import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Pause,
  Play,
  X,
} from 'lucide-react';
import {
  projects,
  type ProjectCategory,
  type ProjectItem,
  type ProjectMediaItem,
} from '../data/projects';
import type { Dictionary, Locale } from '../i18n/dictionaries';
import { ProjectInteractivePreview } from './ProjectInteractivePreview';
import { playSoftChime, playTactileClick } from '../utils/retroAudio';

interface ProjectsShowcaseProps {
  locale: Locale;
  copy: Dictionary['work'];
  projectMedia: Record<string, ProjectMediaItem[]>;
}

type FilterValue = 'all' | ProjectCategory;

const MediaStage: React.FC<{
  project: ProjectItem;
  locale: Locale;
  media: ProjectMediaItem[];
  copy: Dictionary['work'];
  inModal?: boolean;
}> = ({ project, locale, media, copy, inModal = false }) => {
  const hasMedia = media.length > 0;
  const [viewMode, setViewMode] = useState<'media' | 'sim'>(hasMedia ? 'media' : 'sim');
  const [mediaIdx, setMediaIdx] = useState(0);

  useEffect(() => {
    setViewMode(media.length > 0 ? 'media' : 'sim');
    setMediaIdx(0);
  }, [project.id, media.length]);

  const activeMedia = media[mediaIdx];

  return (
    <div className="space-y-2.5">
      {hasMedia && (
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden font-mono-tech text-[11px]">
            <button
              type="button"
              onClick={() => {
                playTactileClick(600);
                setViewMode('media');
              }}
              className={`px-2.5 py-1 cursor-pointer ${
                viewMode === 'media'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-page)] font-medium'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              {copy.realCaptureTab}
            </button>
            <button
              type="button"
              onClick={() => {
                playTactileClick(600);
                setViewMode('sim');
              }}
              className={`px-2.5 py-1 cursor-pointer ${
                viewMode === 'sim'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-page)] font-medium'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              {copy.interactiveTab}
            </button>
          </div>

          {viewMode === 'media' && media.length > 1 && (
            <div className="flex gap-1 font-mono-tech text-[11px]">
              {media.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    playTactileClick(580);
                    setMediaIdx(idx);
                  }}
                  className={`px-2 py-0.5 rounded border cursor-pointer ${
                    mediaIdx === idx
                      ? 'bg-[var(--accent-signal)] text-[var(--accent-signal-ink)] border-[var(--accent-signal)]'
                      : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {viewMode === 'media' && activeMedia ? (
        <div
          className={`rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[#081116] flex items-center justify-center ${
            inModal ? 'max-h-[26rem]' : 'h-[230px] sm:h-[360px] lg:h-[430px]'
          }`}
        >
          {activeMedia.type === 'video' ? (
            <video
              src={activeMedia.src}
              autoPlay
              loop
              muted
              playsInline
              controls
              className="w-full h-full object-contain"
            />
          ) : (
            <img
              src={activeMedia.src}
              alt={`${project.content[locale].title} preview`}
              loading="lazy"
              className="w-full h-full object-contain"
            />
          )}
        </div>
      ) : (
        <div className={inModal ? 'min-h-[260px]' : 'min-h-[230px] sm:min-h-[360px] lg:min-h-[430px] flex'}>
          <ProjectInteractivePreview type={project.previewType} locale={locale} />
        </div>
      )}
    </div>
  );
};

export const ProjectsShowcase: React.FC<ProjectsShowcaseProps> = ({
  locale,
  copy,
  projectMedia,
}) => {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filtered =
    filter === 'all' ? projects : projects.filter((p) => p.category === filter);

  const safeIndex = activeIndex % Math.max(1, filtered.length);
  const activeProject = filtered[safeIndex] ?? projects[0];

  const openProjectById = (projectId?: string) => {
    if (!projectId) return;
    const match = projects.find((p) => p.id === projectId);
    if (match) {
      playSoftChime();
      setFilter('all');
      const idx = projects.findIndex((p) => p.id === projectId);
      if (idx >= 0) setActiveIndex(idx);
      setSelectedProject(match);
    }
  };

  useEffect(() => {
    const win = window as unknown as { __pendingProjectId?: string };
    if (win.__pendingProjectId) {
      const pending = win.__pendingProjectId;
      delete win.__pendingProjectId;
      openProjectById(pending);
    }

    const onOpenProject = (e: Event) => {
      const custom = e as CustomEvent<{ projectId?: string }>;
      if (win.__pendingProjectId) delete win.__pendingProjectId;
      openProjectById(custom.detail?.projectId);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('portfolio:open-project', onOpenProject);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('portfolio:open-project', onOpenProject);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
      window.dispatchEvent(new CustomEvent('portfolio:modal-open'));
    } else {
      document.body.style.overflow = '';
      window.dispatchEvent(new CustomEvent('portfolio:modal-close'));
    }
    return () => {
      document.body.style.overflow = '';
      window.dispatchEvent(new CustomEvent('portfolio:modal-close'));
    };
  }, [selectedProject]);

  // Smooth optional deck rotation paused on hover, modal open, or reduced motion
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!autoPlay || isHovered || selectedProject || filtered.length <= 1 || reducedMotion) {
      return;
    }
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    }, 6800);
    return () => window.clearInterval(id);
  }, [autoPlay, isHovered, selectedProject, filtered.length]);

  const filterButtons: { id: FilterValue; label: string }[] = [
    { id: 'all', label: copy.filters.all },
    { id: 'backend', label: copy.filters.backend },
    { id: 'ai', label: copy.filters.ai },
  ];

  const stepDeck = (delta: number) => {
    playTactileClick(620);
    setActiveIndex((prev) => (prev + delta + filtered.length) % filtered.length);
  };

  // Ordered deck slots: [front, behind-1, behind-2...]
  const orderedDeck = filtered.map((_, offset) => {
    const idx = (safeIndex + offset) % filtered.length;
    return { project: filtered[idx], offset, actualIndex: idx };
  });

  const activeItem = activeProject.content[locale];

  return (
    <div>
      {/* Top Bar: Filters + Deck Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  playTactileClick(540);
                  setFilter(btn.id);
                  setActiveIndex(0);
                }}
                className={`font-mono-tech text-xs px-3.5 py-2 rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-page)] border-[var(--ink-primary)] font-medium'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-signal)]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {filtered.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepDeck(-1)}
              aria-label={copy.prevCard}
              className="tactile-btn py-2 px-3 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{copy.prevCard}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(580);
                setAutoPlay((a) => !a);
              }}
              aria-pressed={autoPlay}
              className="tactile-btn py-2 px-3 text-xs"
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoPlay ? copy.autoLabel : copy.pausedLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => stepDeck(1)}
              aria-label={copy.nextCard}
              className="tactile-btn py-2 px-3 text-xs"
            >
              <span className="hidden sm:inline">{copy.nextCard}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Card Deck Stage */}
      <div
        className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Left/Main Stacked Card Deck */}
        <div className="xl:col-span-9 relative pb-5 sm:pr-8">
          {/* Background Peeking Cards behind Main Card */}
          {orderedDeck
            .slice(1)
            .reverse()
            .map(({ project, offset, actualIndex }) => {
              const depth = orderedDeck.length - offset;
              const translateX = offset * 14;
              const translateY = offset * 10;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    playTactileClick(640);
                    setActiveIndex(actualIndex);
                  }}
                  aria-label={project.content[locale].title}
                  className="hidden sm:block absolute inset-0 rounded-[var(--radius-chassis)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-signal)] transition-transform duration-300 cursor-pointer text-left"
                  style={{
                    transform: `translate(${translateX}px, ${translateY}px)`,
                    zIndex: depth,
                    opacity: offset === 1 ? 0.85 : 0.6,
                  }}
                />
              );
            })}

          {/* Active Main Card */}
          <article
            key={activeProject.id}
            className="relative z-20 tactile-panel s9-frame p-5 sm:p-7 shadow-xl bg-[var(--bg-surface)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech">
              <span className="text-[var(--accent-signal)] font-medium">{activeItem.status}</span>
              <span className="text-[var(--ink-muted)]">{activeProject.year}</span>
            </div>

            <div className="mt-4">
              <MediaStage
                project={activeProject}
                locale={locale}
                media={projectMedia[activeProject.id] ?? []}
                copy={copy}
              />
            </div>

            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="max-w-2xl">
                <h3 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
                  {activeItem.title}
                </h3>
                <p className="text-sm font-medium text-[var(--accent-cobalt)] mt-0.5">
                  {activeItem.tagline}
                </p>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                  {activeItem.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {activeProject.publicUrl && (
                  <a
                    href={activeProject.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tactile-btn text-xs py-2.5 px-3.5 whitespace-nowrap"
                  >
                    <span>{copy.viewRepoLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playSoftChime();
                    setSelectedProject(activeProject);
                  }}
                  className="tactile-btn tactile-btn-primary text-xs py-2.5 px-4 whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{copy.openCaseStudy}</span>
                </button>
              </div>
            </div>
          </article>
        </div>

        {/* Right Side Deck Selector Rail */}
        <div className="xl:col-span-3 flex flex-col gap-3">
          {filtered.map((project, idx) => {
            const isActive = idx === safeIndex;
            const item = project.content[locale];
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  playTactileClick(620);
                  setActiveIndex(idx);
                }}
                aria-pressed={isActive}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-signal)] text-[var(--accent-signal-ink)] border-[var(--accent-signal)] shadow-md xl:-translate-x-1'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-signal)]'
                }`}
              >
                <div
                  className={`font-mono-tech text-[11px] ${
                    isActive ? 'opacity-85' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {item.status}
                </div>
                <div className="mt-1 text-base font-bold leading-snug">{item.title}</div>
                <div
                  className={`mt-1 text-xs leading-snug line-clamp-2 ${
                    isActive ? 'opacity-90' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {item.tagline}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Case Study / Architecture Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              playTactileClick(420);
              setSelectedProject(null);
            }
          }}
        >
          <div
            data-lenis-prevent
            data-testid="case-study-scroll"
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-xl bg-[var(--bg-page)] text-[var(--ink-primary)] border border-[var(--border-strong)] p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <span className="font-mono-tech text-xs text-[var(--accent-signal)]">
                  {selectedProject.content[locale].status} · {selectedProject.year}
                </span>
                <h3 id="case-study-title" className="text-2xl sm:text-3xl font-bold mt-1">
                  {selectedProject.content[locale].title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
                  {selectedProject.content[locale].tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTactileClick(420);
                  setSelectedProject(null);
                }}
                className="tactile-btn py-2 px-3 text-xs shrink-0"
                aria-label={copy.closeCaseStudy}
              >
                <X className="w-4 h-4" />
                <span>{copy.closeCaseStudy}</span>
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <MediaStage
                project={selectedProject}
                locale={locale}
                media={projectMedia[selectedProject.id] ?? []}
                copy={copy}
                inModal
              />

              {selectedProject.codeSnippet && (
                <div>
                  <h4 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-2">
                    {copy.codeHeading}
                  </h4>
                  <pre className="rounded-lg bg-[#081116] text-[#e6eff2] p-4 text-xs overflow-x-auto border border-[rgba(92,225,230,0.18)] font-mono-tech leading-relaxed">
                    <code>{selectedProject.codeSnippet}</code>
                  </pre>
                </div>
              )}

              <div>
                <h4 className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {copy.challengeHeading}
                </h4>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                  {selectedProject.content[locale].challenge}
                </p>
              </div>

              <div>
                <h4 className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {copy.architectureHeading}
                </h4>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--ink-primary)]">
                  {selectedProject.content[locale].architecture}
                </p>
              </div>

              <div>
                <h4 className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {copy.highlightsHeading}
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-[var(--ink-secondary)]">
                  {selectedProject.content[locale].highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-signal)] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {copy.statusHeading}: {selectedProject.content[locale].status}
                </span>
                {selectedProject.publicUrl && (
                  <a
                    href={selectedProject.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tactile-btn tactile-btn-primary text-xs py-2 px-3.5 whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    <span>{copy.viewRepoLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsShowcase;
