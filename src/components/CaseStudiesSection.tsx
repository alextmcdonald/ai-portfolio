import React from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { CASE_STUDIES } from '../data/portfolioData';
import { CaseStudy } from '../types';
import { sounds } from '../utils/audio';

interface CaseStudiesSectionProps {
  onSelectCaseStudy: (caseStudy: CaseStudy) => void;
  unlockedStudyIds?: string[];
}

export const CaseStudiesSection: React.FC<CaseStudiesSectionProps> = ({
  onSelectCaseStudy,
  unlockedStudyIds = []
}) => {
  return (
    <div className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 sm:pb-28">
      {/* Section Header */}
      <div className="mb-12 sm:mb-16">
        <h2 className="text-2xl sm:text-4xl font-normal tracking-[-0.03em] text-[#111111]">
          Selected work
        </h2>
      </div>

      {/* Editorial Case Studies List */}
      <div className="space-y-16 sm:space-y-24">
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
              className={`group ${study.isNDA ? 'cursor-default' : 'cursor-pointer'}`}
            >
              {/* Clean Media Container (Zero overlay text, zero gradient scrim) */}
              <div className="relative rounded-3xl overflow-hidden bg-stone-50 aspect-[16/9] sm:aspect-[21/10]">
                {study.videoUrl ? (
                  <video
                    src={study.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                      study.isNDA ? '' : 'group-hover:scale-[1.018]'
                    }`}
                  />
                ) : (
                  <img
                    src={study.heroImage}
                    alt={study.title}
                    decoding="sync"
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                      study.isNDA ? '' : 'group-hover:scale-[1.018]'
                    }`}
                  />
                )}
              </div>

              {/* Clean Below-Media Editorial Details */}
              <div className="mt-5 sm:mt-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#111111] inline-flex items-center gap-2.5">
                    <span>{study.title.split('—')[0].trim()}</span>
                    {(study.isNDA || isPasswordLocked) && (
                      <Lock
                        className="w-4 h-4 sm:w-5 sm:h-5 text-stone-400 shrink-0"
                        aria-label={study.isNDA ? 'Under NDA' : 'Password protected'}
                      />
                    )}
                  </h3>

                  <p className="text-base sm:text-lg text-stone-600 font-normal leading-relaxed">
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
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 text-stone-400 text-sm font-medium cursor-default"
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
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/15 bg-white text-[#111111] group-hover:border-black/35 hover:border-black/35 text-sm font-medium transition-all duration-200 cursor-pointer"
                    >
                      <span>{isPasswordLocked ? 'Unlock case study' : 'View case study'}</span>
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
      </div>
    </div>
  );
};
