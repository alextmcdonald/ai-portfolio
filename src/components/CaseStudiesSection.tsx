import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CASE_STUDIES } from '../data/portfolioData';
import { CaseStudy } from '../types';
import { sounds } from '../utils/audio';

interface CaseStudiesSectionProps {
  onSelectCaseStudy: (caseStudy: CaseStudy) => void;
  unlockedStudyIds?: string[];
  isLightMode?: boolean;
}

type WorkViewMode = 'list' | 'grid';

interface MagnifierThumbnailProps {
  src?: string;
  videoUrl?: string;
  alt: string;
  tags?: string[];
  isNDA?: boolean;
  isGridView: boolean;
  isLightMode: boolean;
  isPriority?: boolean;
}

const MagnifierThumbnail: React.FC<MagnifierThumbnailProps> = ({
  src,
  videoUrl,
  alt,
  tags = [],
  isNDA = false,
  isGridView,
  isLightMode,
  isPriority = false
}) => {
  const [lens, setLens] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const canMagnify = !isNDA && !videoUrl && Boolean(src);
  const lensSize = isGridView ? 124 : 152;
  const zoom = 2.1;

  const updateLens = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canMagnify || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setLens({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      width: rect.width,
      height: rect.height
    });
  };

  return (
    <div
      onPointerEnter={updateLens}
      onPointerMove={updateLens}
      onPointerLeave={() => setLens(null)}
      onPointerCancel={() => setLens(null)}
      className={`relative overflow-hidden ${
        isGridView
          ? 'rounded-2xl sm:rounded-3xl aspect-[16/10]'
          : 'rounded-3xl aspect-[16/9] sm:aspect-[21/10]'
      } ${isLightMode ? 'bg-stone-50' : 'bg-neutral-900'} ${
        canMagnify && lens ? 'cursor-none' : ''
      }`}
    >
      {videoUrl ? (
        <video
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
            isNDA ? '' : 'group-hover:scale-[1.018]'
          }`}
        />
      ) : (
        <img
          src={src}
          alt={alt}
          decoding="sync"
          fetchPriority={isPriority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover select-none transition-transform duration-700 ease-out ${
            isNDA ? '' : 'group-hover:scale-[1.018]'
          }`}
        />
      )}

      {/* Top-Left Tags Overlay */}
      {tags.length > 0 && (
        <div
          className={`pointer-events-none absolute left-[22px] top-[22px] z-10 w-1/4 min-w-[116px] flex flex-wrap items-start content-start ${
            isGridView ? 'gap-1' : 'sm:left-[26px] sm:top-[26px] gap-1 sm:gap-1.5'
          }`}
        >
          {tags.map((tag) => (
            <span
              key={tag}
              className={`inline-block rounded-full backdrop-blur-md font-mono font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-colors ${
                isGridView
                  ? 'px-2.5 py-1 text-[11px]'
                  : 'px-2.5 py-1 text-[11px] sm:px-3 sm:py-1.5 sm:text-xs'
              } ${
                isLightMode
                  ? 'bg-white/70 text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
                  : 'bg-black/55 text-white shadow-[0_2px_12px_rgba(0,0,0,0.35)]'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Optical Magnifier Loupe Cursor */}
      <AnimatePresence>
        {canMagnify && lens && (
          <motion.div
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.55 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute z-20"
            style={{
              width: `${lensSize}px`,
              height: `${lensSize}px`,
              left: `${lens.x - lensSize / 2}px`,
              top: `${lens.y - lensSize / 2}px`
            }}
          >
            {/* Circular Zoomed Lens */}
            <div
              className={`relative w-full h-full rounded-full overflow-hidden ${
                isLightMode
                  ? 'ring-2 ring-white shadow-[0_14px_34px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.16)] bg-stone-50'
                  : 'ring-2 ring-white/85 shadow-[0_14px_34px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.2)] bg-neutral-900'
              }`}
            >
              <div
                className="absolute top-0 left-0 pointer-events-none"
                style={{
                  width: `${lens.width * zoom}px`,
                  height: `${lens.height * zoom}px`,
                  transform: `translate3d(${lensSize / 2 - lens.x * zoom}px, ${lensSize / 2 - lens.y * zoom}px, 0)`
                }}
              >
                <img
                  src={src}
                  alt=""
                  decoding="sync"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                />
              </div>

              {/* Glass Specular Sheen & Subtle Focus Reticle */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/25 via-transparent to-black/10 pointer-events-none" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-3 h-px bg-white/55 shadow-[0_0_2px_rgba(0,0,0,0.45)]" />
                <div className="absolute w-px h-3 bg-white/55 shadow-[0_0_2px_rgba(0,0,0,0.45)]" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const CaseStudiesSection: React.FC<CaseStudiesSectionProps> = ({
  onSelectCaseStudy,
  unlockedStudyIds = [],
  isLightMode = true
}) => {
  const [viewMode, setViewMode] = useState<WorkViewMode>('list');
  const [isMobilePortrait, setIsMobilePortrait] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobilePortrait(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const isGridView = viewMode === 'grid' && !isMobilePortrait;

  return (
    <div className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 sm:pb-28">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-4 mb-12 sm:mb-16">
        <h2
          className={`text-2xl sm:text-4xl font-medium tracking-[-1.5px] ${
            isLightMode ? 'text-[#111111]' : 'text-white'
          }`}
        >
          Select work
        </h2>

        {/* View Mode Toggle (hidden on mobile portrait) */}
        <div
          role="group"
          aria-label="Case studies layout view"
          className="hidden sm:inline-flex items-center gap-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => {
              if (viewMode !== 'list') {
                sounds.playTap();
                setViewMode('list');
              }
            }}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
            title="List view"
            className={`p-1.5 rounded-md transition-colors duration-150 cursor-pointer bg-transparent border-0 ${
              viewMode === 'list'
                ? isLightMode
                  ? 'text-[#111111]'
                  : 'text-white'
                : isLightMode
                  ? 'text-stone-300 hover:text-stone-600'
                  : 'text-neutral-600 hover:text-neutral-300'
            }`}
          >
            <svg
              viewBox="0 0 18 18"
              fill="currentColor"
              aria-hidden="true"
              className="w-[18px] h-[18px]"
            >
              <rect x="2" y="2" width="14" height="3" rx="1" />
              <rect x="2" y="7.5" width="14" height="3" rx="1" />
              <rect x="2" y="13" width="14" height="3" rx="1" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => {
              if (viewMode !== 'grid') {
                sounds.playTap();
                setViewMode('grid');
              }
            }}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            title="Grid view"
            className={`p-1.5 rounded-md transition-colors duration-150 cursor-pointer bg-transparent border-0 ${
              viewMode === 'grid'
                ? isLightMode
                  ? 'text-[#111111]'
                  : 'text-white'
                : isLightMode
                  ? 'text-stone-300 hover:text-stone-600'
                  : 'text-neutral-600 hover:text-neutral-300'
            }`}
          >
            <svg
              viewBox="0 0 18 18"
              fill="currentColor"
              aria-hidden="true"
              className="w-[18px] h-[18px]"
            >
              <rect x="2" y="2" width="6.2" height="6.2" rx="1.4" />
              <rect x="9.8" y="2" width="6.2" height="6.2" rx="1.4" />
              <rect x="2" y="9.8" width="6.2" height="6.2" rx="1.4" />
              <rect x="9.8" y="9.8" width="6.2" height="6.2" rx="1.4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Editorial Case Studies List / 2-Column Grid */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isGridView ? 'grid' : 'list'}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={
            isGridView
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 sm:gap-x-8 gap-y-12 sm:gap-y-14'
              : 'space-y-16 sm:space-y-24'
          }
        >
          {CASE_STUDIES.map((study, index) => {
            const isPasswordLocked = Boolean(study.password && !unlockedStudyIds.includes(study.id));

            return (
              <article
                key={study.id}
                onClick={() => {
                  if (study.isNDA) return;
                  sounds.playGlassChime();
                  onSelectCaseStudy(study);
                }}
                className={`group flex flex-col ${study.isNDA ? 'cursor-default' : 'cursor-pointer'}`}
              >
                {/* Clean Media Container with Optical Magnifier Hover */}
                <MagnifierThumbnail
                  src={study.heroImage}
                  videoUrl={study.videoUrl}
                  alt={study.title}
                  tags={study.cardTags ?? study.tags}
                  isNDA={study.isNDA}
                  isGridView={isGridView}
                  isLightMode={isLightMode}
                  isPriority={index === 0}
                />

                {/* Clean Below-Media Editorial Details */}
                <div
                  className={
                    isGridView
                      ? 'mt-4 sm:mt-5 flex-1 flex flex-col justify-between gap-4'
                      : 'mt-5 sm:mt-6 flex flex-col md:flex-row md:items-center justify-between gap-5'
                  }
                >
                  <div className={isGridView ? 'space-y-1.5' : 'space-y-2 max-w-2xl'}>
                    <h3
                      className={`font-medium tracking-[-0.025em] inline-flex items-center gap-2.5 ${
                        isGridView ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                      } ${isLightMode ? 'text-[#111111]' : 'text-white'}`}
                    >
                      <span>{study.title.split('—')[0].trim()}</span>
                      {(study.isNDA || isPasswordLocked) && (
                        <Lock
                          className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                            isLightMode ? 'text-stone-400' : 'text-neutral-500'
                          }`}
                          aria-label={study.isNDA ? 'Under NDA' : 'Password protected'}
                        />
                      )}
                    </h3>

                    <p
                      className={`font-normal leading-relaxed tracking-[-0.33px] ${
                        isGridView ? 'text-sm sm:text-[15px]' : 'text-base sm:text-lg'
                      } ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}
                    >
                      {study.subtitle}
                    </p>
                  </div>

                  {/* Action Button */}
                  <div className="shrink-0">
                    {study.isNDA ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        onClick={(e) => e.stopPropagation()}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium cursor-default ${
                          isLightMode
                            ? 'border-black/10 text-stone-400'
                            : 'border-white/10 text-neutral-500'
                        }`}
                      >
                        <span>Under NDA</span>
                        <Lock className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sounds.playGlassChime();
                          onSelectCaseStudy(study);
                        }}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium transition-all duration-200 cursor-pointer ${
                          isLightMode
                            ? 'border-black/15 bg-[#FAFAF9] text-[#111111] group-hover:border-black/35 hover:border-black/35'
                            : 'border-white/15 bg-[#141414] text-white group-hover:border-white/40 hover:border-white/40'
                        }`}
                      >
                        <span>
                          {isPasswordLocked
                            ? `Unlock ${study.typeLabel ?? 'case study'}`
                            : `View ${study.typeLabel ?? 'case study'}`}
                        </span>
                        {isPasswordLocked ? (
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
