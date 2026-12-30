import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown, ArrowUpRight, Plus, Zap } from 'lucide-react';
import { DESIGNER_INFO } from '../data/portfolioData';
import { sounds } from '../utils/audio';
import { TechStackSection } from './TechStackSection';

interface HeroSectionProps {
  onScrollToSection: (sectionId: string) => void;
  onOpenResume: () => void;
  isLightMode?: boolean;
}

const ROTATING_WORDS = [
  'ambitious',
  'futuristic',
  'functional',
  'visionary',
  'growing',
  'creative',
  'technical',
  'agile'
];

const HERO_EMOJIS = ['✌️', '🚀', '🦾', '👁️', '👨‍💻', '🧌'];

type AudienceId =
  | 'everyone'
  | 'recruiters'
  | 'founders'
  | 'design-directors'
  | 'product-managers'
  | 'engineers';

interface AudienceTab {
  id: AudienceId;
  label: string;
}

const AUDIENCE_TABS: AudienceTab[] = [
  { id: 'everyone', label: 'Everyone' },
  { id: 'recruiters', label: 'Recruiters' },
  { id: 'founders', label: 'Founders' },
  { id: 'design-directors', label: 'Design Directors' },
  { id: 'product-managers', label: 'Product Managers' },
  { id: 'engineers', label: 'Engineers' }
];

const AUDIENCE_DESCRIPTIONS: Record<AudienceId, React.ReactNode> = {
  everyone:
    "I help startups build products from the ground up and large enterprises rethink complex platforms and workflows. My background in sociology and business shapes how I understand people and approach problems beyond the interface. I bring this perspective to product design and front-end development with a high level of craft and care.",
  recruiters:
    "I bring 15+ years of experience designing and scaling digital products across early-stage startups and enterprise organizations. I’m comfortable navigating ambiguity, taking ownership, and adapting to what a team needs. I enjoy owning the entire design process end-to-end and working closely with a team to turn early ideas into shipped solutions.",
  founders:
    "I consider myself a design generalist who thrives on translating ambitious goals and early ideas into products that deliver meaningful value. From building a design system to owning design solutions end-to-end, I bring a broad skill set and a builder’s mindset to help take your vision to the next level. I’ve helped scale multiple startups with 1 exit (StackSocial).",
  'design-directors':
    "I believe great design is as much about the decisions behind the experience as the details on the screen. I care deeply about craft, but look beyond interfaces to understand the bigger picture. I enjoy connecting user insights, thoughtful interactions, and scalable design systems to create products that feel cohesive, intentional, and built to last.",
  'product-managers':
    "Give me a messy problem, a room full of competing ideas, and a good team to work with and I’ll get us headed in the right direction towards a solution. I ask the right questions, challenge assumptions, and help turn ambiguity into a clear direction that balances user needs with business goals.",
  engineers:
    "Whether we start a project from a prompt or within Figma, I love seeing ideas come to life. I believe the best solutions come from designing and building collaboratively, not treating design and development as separate stages. I'm comfortable working with code (directly in IDEs or in the command line) and pushing changes to the front-end."
};

function shuffleWords(words: string[], previousLastWord?: string): string[] {
  const shuffled = [...words];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (previousLastWord && shuffled[0] === previousLastWord && shuffled.length > 1) {
    const swapIdx = Math.floor(Math.random() * (shuffled.length - 1)) + 1;
    [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }
  return shuffled;
}

interface ClampedTooltipProps {
  children: React.ReactNode;
  isLightMode: boolean;
}

const ClampedTooltip: React.FC<ClampedTooltipProps> = ({ children, isLightMode }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [leftPx, setLeftPx] = useState<number | null>(null);

  useLayoutEffect(() => {
    const updatePosition = () => {
      const wrapper = wrapperRef.current;
      const content = contentRef.current;
      const anchor = wrapper?.parentElement;
      if (!wrapper || !content || !anchor) return;

      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const pad = 12;
      const anchorRect = anchor.getBoundingClientRect();
      const tooltipWidth = content.offsetWidth;

      let desiredViewportLeft = anchorRect.left + anchorRect.width / 2 - tooltipWidth / 2;
      const maxLeft = viewportWidth - pad - tooltipWidth;
      if (desiredViewportLeft > maxLeft) desiredViewportLeft = maxLeft;
      if (desiredViewportLeft < pad) desiredViewportLeft = pad;

      setLeftPx(Math.round(desiredViewportLeft - anchorRect.left));
    };

    updatePosition();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('orientationchange', updatePosition);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && contentRef.current) {
      observer = new ResizeObserver(updatePosition);
      observer.observe(contentRef.current);
    }

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('orientationchange', updatePosition);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="absolute bottom-full mb-2.5 z-50 pointer-events-none"
      style={{
        left: leftPx !== null ? `${leftPx}px` : '50%',
        width: 'max-content',
        visibility: leftPx !== null ? 'visible' : 'hidden'
      }}
    >
      <motion.div
        ref={contentRef}
        initial={{ opacity: 0, y: 4, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 4, scale: 0.94 }}
        transition={{ duration: 0.15 }}
        style={{ transformOrigin: 'bottom center' }}
        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shadow-lg ${
          isLightMode
            ? 'bg-[#111111] text-white'
            : 'bg-neutral-800 text-white border border-white/10'
        }`}
      >
        {children}
      </motion.div>
    </div>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onScrollToSection,
  onOpenResume,
  isLightMode = true
}) => {
  const [wordsQueue, setWordsQueue] = useState<string[]>(() => [...ROTATING_WORDS]);
  const [wordIndex, setWordIndex] = useState(0);
  const [heroEmojiIndex, setHeroEmojiIndex] = useState(0);
  const [activeAudience, setActiveAudience] = useState<AudienceId>('everyone');
  const [avatarRotation, setAvatarRotation] = useState(0);
  const [activeStatusTooltip, setActiveStatusTooltip] = useState<'status' | 'location' | 'energy' | null>(null);
  const statusIconsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeStatusTooltip) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (statusIconsRef.current && !statusIconsRef.current.contains(e.target as Node)) {
        setActiveStatusTooltip(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [activeStatusTooltip]);
  const [seattleTime, setSeattleTime] = useState<string>(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(new Date());
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const updateTime = () => {
      try {
        setSeattleTime(
          new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Los_Angeles',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          }).format(new Date())
        );
      } catch {
        // fallback
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const advanceWord = useCallback(() => {
    setWordIndex((prevIndex) => {
      const nextIndex = prevIndex + 1;
      if (nextIndex < wordsQueue.length) {
        return nextIndex;
      }
      setWordsQueue((prevQueue) => {
        const lastWord = prevQueue[prevQueue.length - 1];
        return shuffleWords(ROTATING_WORDS, lastWord);
      });
      return 0;
    });
  }, [wordsQueue.length]);

  useEffect(() => {
    const timer = setInterval(advanceWord, 4800);
    return () => clearInterval(timer);
  }, [advanceWord, wordIndex]);

  const handleAvatarClick = () => {
    sounds.playAvatarClick();
    setAvatarRotation((prev) => prev + 360);
  };

  const currentWord = wordsQueue[wordIndex] || ROTATING_WORDS[0];

  return (
    <div className="w-full">
      {/* STAGE 1: Full-Viewport Minimalist White Canvas matching reference */}
      <section
        id="overview"
        className="min-h-[100svh] w-full flex flex-col justify-between items-center px-6 pt-20 pb-8"
      >
        <div className="flex-1 flex flex-col items-center justify-center w-full pb-8 sm:pb-12">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setHeroEmojiIndex((prev) => (prev + 1) % HERO_EMOJIS.length);
            }}
            aria-label="Cycle hero emoji"
            className="relative mb-2 sm:mb-2.5 cursor-pointer bg-transparent border-0 p-1 select-none flex items-center justify-center focus:outline-none"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={heroEmojiIndex}
                initial={{ opacity: 0, scale: 0.72, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.72, y: -4 }}
                transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block text-[40px] sm:text-[50px] lg:text-[60px] leading-none"
              >
                {HERO_EMOJIS[heroEmojiIndex]}
              </motion.span>
            </AnimatePresence>
          </button>

          <h1
            className={`text-center font-normal tracking-[-0.035em] leading-[1.15] text-[clamp(2.35rem,6vw,4.5rem)] text-balance select-none transition-colors ${
              isLightMode ? 'text-[#111111]' : 'text-white'
            }`}
          >
            <span className="block font-medium tracking-[-2px] sm:tracking-[-3px] lg:tracking-[-4px]">Design partner for</span>
            <span className="inline-flex items-baseline justify-center flex-wrap gap-x-1.5 sm:gap-x-2 lg:gap-x-3 mt-1">
              <motion.span
                layout
                role="button"
                tabIndex={0}
                onClick={() => {
                  sounds.playTap();
                  advanceWord();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    sounds.playTap();
                    advanceWord();
                  }
                }}
                aria-label={`Cycle keyword (current: ${currentWord})`}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className={`relative inline-block overflow-hidden rounded-xl sm:rounded-2xl px-2.5 sm:px-3.5 pt-0 pb-[0.23em] leading-[0.94] align-baseline cursor-pointer focus:outline-none ${
                  isLightMode ? 'bg-[#D2FFF9]' : 'bg-[#0E3B35]'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={currentWord}
                    layout
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative inline-block whitespace-nowrap font-serif-display italic font-normal tracking-[-0.01em] pr-[0.06em] underline decoration-[2px] sm:decoration-[3px] underline-offset-[0.12em] ${
                      isLightMode ? 'text-[#111111]' : 'text-white'
                    }`}
                  >
                    {currentWord}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
              <span className="font-medium tracking-[-2px] sm:tracking-[-3px] lg:tracking-[-4px]">teams</span>
            </span>
          </h1>
        </div>

        {/* Bottom Center "+" Affordance */}
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            onScrollToSection('intro');
          }}
          aria-label="Scroll to introduction and work"
          className={`w-11 h-11 flex items-center justify-center transition-all duration-200 hover:rotate-90 cursor-pointer bg-transparent border-0 ${
            isLightMode ? 'text-stone-400 hover:text-[#111111]' : 'text-neutral-500 hover:text-white'
          }`}
        >
          <Plus className={`w-5 h-5 stroke-[1.75] ${isLightMode ? 'text-[#79716b]' : ''}`} />
        </button>
      </section>

      {/* STAGE 2: Stripped-Down Intro, Identity, Audience Perspectives & Stack */}
      <section
        id="intro"
        className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 sm:pb-28"
      >
        {/* Minimal Identity Row */}
        <div className="flex items-center gap-4 sm:gap-5 mb-10">
          <div
            onClick={handleAvatarClick}
            className="relative cursor-pointer select-none shrink-0"
            title={DESIGNER_INFO.name}
          >
            <motion.div
              animate={{ rotate: avatarRotation }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden"
            >
              <img
                src={isLightMode ? DESIGNER_INFO.avatarLightUrl || DESIGNER_INFO.avatarUrl : DESIGNER_INFO.avatarUrl}
                alt={DESIGNER_INFO.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
              <h2 className={`text-lg sm:text-xl font-medium tracking-tight ${isLightMode ? 'text-[#111111]' : 'text-white'}`}>
                {DESIGNER_INFO.name}
              </h2>

              {/* 4 Interactive Status & Info Micro-Icons */}
              <div ref={statusIconsRef} className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                {/* 1. Availability Dot */}
                <button
                  type="button"
                  className="relative inline-flex items-center justify-center cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setActiveStatusTooltip('status');
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setActiveStatusTooltip(null);
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) setActiveStatusTooltip('status');
                  }}
                  onBlur={() => setActiveStatusTooltip((prev) => (prev === 'status' ? null : prev))}
                  onClick={() => setActiveStatusTooltip('status')}
                  aria-label="Currently: Open to new opportunities"
                >
                  <AnimatePresence>
                    {activeStatusTooltip === 'status' && (
                      <ClampedTooltip isLightMode={isLightMode}>
                        Currently: Open to new opportunities
                      </ClampedTooltip>
                    )}
                  </AnimatePresence>

                  <span className="relative w-5 h-5 rounded-full flex items-center justify-center">
                    <span
                      className={`animate-availability-ping absolute inline-flex w-3 h-3 rounded-full ${
                        isLightMode ? 'bg-emerald-500' : 'bg-emerald-400'
                      }`}
                    />
                    <span className={`relative w-2 h-2 rounded-full ${isLightMode ? 'bg-emerald-600' : 'bg-emerald-400'}`} />
                  </span>
                </button>

                {/* 2. Location Pin */}
                <button
                  type="button"
                  className="relative inline-flex items-center justify-center cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setActiveStatusTooltip('location');
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setActiveStatusTooltip(null);
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) setActiveStatusTooltip('location');
                  }}
                  onBlur={() => setActiveStatusTooltip((prev) => (prev === 'location' ? null : prev))}
                  onClick={() => setActiveStatusTooltip('location')}
                  aria-label={`Based in ${DESIGNER_INFO.location}${seattleTime ? ` – Local time: ${seattleTime}` : ''}`}
                >
                  <AnimatePresence>
                    {activeStatusTooltip === 'location' && (
                      <ClampedTooltip isLightMode={isLightMode}>
                        Based in {DESIGNER_INFO.location}{seattleTime ? ` · ${seattleTime}` : ''}
                      </ClampedTooltip>
                    )}
                  </AnimatePresence>

                  <span className="text-[13px] leading-none">
                    📍
                  </span>
                </button>

                {/* 3. Lightning Bolt */}
                <button
                  type="button"
                  className="relative inline-flex items-center justify-center cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setActiveStatusTooltip('energy');
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setActiveStatusTooltip(null);
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) setActiveStatusTooltip('energy');
                  }}
                  onBlur={() => setActiveStatusTooltip((prev) => (prev === 'energy' ? null : prev))}
                  onClick={() => setActiveStatusTooltip('energy')}
                  aria-label="Powered by cold brew coffee and curiosity"
                >
                  <AnimatePresence>
                    {activeStatusTooltip === 'energy' && (
                      <ClampedTooltip isLightMode={isLightMode}>
                        Powered by cold brew coffee and curiosity
                      </ClampedTooltip>
                    )}
                  </AnimatePresence>

                  <Zap
                    className="w-3.5 h-3.5 text-amber-400 fill-amber-400"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
            <p className={`text-sm sm:text-base font-normal tracking-[-0.33px] ${isLightMode ? 'text-[#79716b]' : 'text-neutral-400'}`}>
              {DESIGNER_INFO.title} · {DESIGNER_INFO.roleSubtext}
            </p>
          </div>
        </div>

        {/* Audience Perspective Tabs */}
        <div
          className={`flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar border-b mb-6 select-none ${
            isLightMode ? 'border-black/[0.08]' : 'border-white/[0.10]'
          }`}
        >
          {AUDIENCE_TABS.map((tab) => {
            const isSelected = activeAudience === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setActiveAudience(tab.id);
                }}
                className={`relative pb-3 text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer border-0 bg-transparent transition-colors duration-150 ${
                  isSelected
                    ? isLightMode
                      ? 'text-[#111111] font-medium'
                      : 'text-white font-medium'
                    : isLightMode
                      ? 'text-stone-400 font-normal hover:text-stone-700'
                      : 'text-neutral-500 font-normal hover:text-neutral-300'
                }`}
              >
                <span>{tab.label}</span>
                {isSelected && (
                  <motion.div
                    layoutId="heroMinimalAudienceUnderline"
                    className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${
                      isLightMode ? 'bg-[#111111]' : 'bg-white'
                    }`}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Audience Description */}
        <AnimatePresence mode="wait">
          <motion.p
            key={activeAudience}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`w-full text-lg sm:text-2xl font-normal tracking-[-0.5px] leading-[1.6] min-h-[5.5rem] ${
              isLightMode ? 'text-stone-700' : 'text-neutral-300'
            }`}
          >
            {AUDIENCE_DESCRIPTIONS[activeAudience]}
          </motion.p>
        </AnimatePresence>

        {/* Minimal Action Buttons */}
        <div className="flex flex-wrap items-center gap-3.5 mt-8 mb-12">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onScrollToSection('work');
            }}
            className={`group px-6 py-3 rounded-full text-sm font-medium transition-all active:scale-97 inline-flex items-center gap-2 cursor-pointer ${
              isLightMode
                ? 'bg-[#111111] hover:bg-black/85 text-white'
                : 'bg-white hover:bg-neutral-200 text-[#111111]'
            }`}
          >
            <span>Explore case studies</span>
            <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onOpenResume();
            }}
            className={`group px-6 py-3 rounded-full border text-sm font-medium transition-all active:scale-97 inline-flex items-center gap-2 cursor-pointer ${
              isLightMode
                ? 'bg-[#FAFAF9] border-black/15 hover:border-black/35 text-[#111111]'
                : 'bg-[#141414] border-white/15 hover:border-white/40 text-white'
            }`}
          >
            <span>View resume</span>
            <ArrowUpRight
              className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                isLightMode
                  ? 'text-stone-500 group-hover:text-[#111111]'
                  : 'text-neutral-400 group-hover:text-white'
              }`}
            />
          </button>
        </div>

        {/* Minimal Tech Stack */}
        <TechStackSection isLightMode={isLightMode} />
      </section>
    </div>
  );
};
