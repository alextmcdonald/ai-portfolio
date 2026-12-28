import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Music,
  BookOpen
} from 'lucide-react';
import { DESIGNER_INFO, RECOMMENDATIONS, STATUS_CARD_MEDIA } from '../data/portfolioData';
import { sounds } from '../utils/audio';
import appleChillImg from '../assets/images/applechill.jpg';

const LATEST_STRAVA_ACTIVITY = {
  title: 'Zwift - The Hogsback',
  type: 'Virtual Ride',
  date: 'Today',
  location: 'Zwift',
  distance: '9.62 mi',
  time: '36:25',
  elevGain: '1,007 ft',
  imageUrl: '/assets/images/strava_map.png?v=3',
  activityUrl: 'https://www.strava.com/athletes/127252273',
};

interface PersonalPhoto {
  id: string;
  url: string;
  width?: string;
  description: string;
}

const PERSONAL_PHOTOS: PersonalPhoto[] = [
  { id: 'img-7012', url: '/assets/images/about/IMG_7012.jpeg', width: '185px', description: 'Seattle Half Marathon finish line' },
  { id: 'img-8568', url: '/assets/images/about/IMG_8568.jpeg', width: '218px', description: 'Pike Place Market, Seattle' },
  { id: 'img-4126', url: '/assets/images/about/IMG_4126.JPG', width: '385px', description: 'Pacific Science Center & Seattle Center' },
  { id: 'dsc00309', url: '/assets/images/about/DSC00309-1.jpg', width: '200px', description: 'Sunny afternoon stroll' },
  { id: 'img-6915', url: '/assets/images/about/IMG_6915.JPG', width: '290px', description: 'Seattle Marathon 13.1 expo' },
  { id: 'rnd-4', url: '/assets/images/about/RND-4.jpg', width: '410px', description: 'Dinner & design team discussions' },
  { id: 'img-3292', url: '/assets/images/about/IMG_3292.jpeg', width: '218px', description: 'Mailbox Peak summit hike' },
  { id: 'about-3594', url: '/assets/images/about/3594173892521836429.jpg', width: '385px', description: 'Bandon Dunes, Oregon' },
  { id: 'img-7074', url: '/assets/images/about/IMG_7074.jpeg', width: '185px', description: 'Issaquah Reindeer Festival' },
  { id: 'img-9850', url: '/assets/images/about/IMG_9850.JPG', width: '320px', description: 'Morning 5K community parkrun' },
  { id: 'img-5111', url: '/assets/images/about/IMG_5111.jpeg', width: '205px', description: 'Los Angeles Marathon start line' }
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

interface ResumeSectionProps {
  onOpenResumeModal: () => void;
  onPhotoModalChange?: (isOpen: boolean) => void;
  isLightMode?: boolean;
}

export const ResumeSection: React.FC<ResumeSectionProps> = ({
  onOpenResumeModal,
  onPhotoModalChange,
  isLightMode = true
}) => {
  const [hoveredPhotoTooltip, setHoveredPhotoTooltip] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  const [shuffledPhotos] = useState<PersonalPhoto[]>(() => shuffleArray(PERSONAL_PHOTOS));
  const trackPhotos = useMemo(() => [...shuffledPhotos, ...shuffledPhotos], [shuffledPhotos]);

  useEffect(() => {
    onPhotoModalChange?.(false);
  }, [onPhotoModalChange]);

  useEffect(() => {
    PERSONAL_PHOTOS.forEach((photo) => {
      const img = new Image();
      img.src = photo.url;
    });
  }, []);

  const [recIndex, setRecIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isPaused) return;
    autoPlayTimerRef.current = setInterval(() => {
      setRecIndex((prev) => (prev + 1) % RECOMMENDATIONS.length);
    }, 6500);
    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isPaused]);

  const handleNextRec = () => {
    sounds.playTap();
    setRecIndex((prev) => (prev + 1) % RECOMMENDATIONS.length);
  };

  const handlePrevRec = () => {
    sounds.playTap();
    setRecIndex((prev) => (prev - 1 + RECOMMENDATIONS.length) % RECOMMENDATIONS.length);
  };

  return (
    <div className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 sm:pb-28">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-4 mb-10 sm:mb-12">
        <h2
          className={`text-2xl sm:text-4xl font-medium tracking-[-1.5px] ${
            isLightMode ? 'text-[#111111]' : 'text-white'
          }`}
        >
          About me
        </h2>

        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            onOpenResumeModal();
          }}
          className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-all active:scale-97 inline-flex items-center gap-2 cursor-pointer ${
            isLightMode
              ? 'border-black/15 hover:border-black/35 bg-[#FAFAF9] text-[#111111]'
              : 'border-white/15 hover:border-white/40 bg-[#141414] text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>View resume</span>
        </button>
      </div>

      {/* Editorial Narrative */}
      <div
        className={`w-full space-y-5 mb-12 sm:mb-16 text-base sm:text-[19px] leading-[1.7] tracking-[-0.33px] font-normal ${
          isLightMode ? 'text-stone-700' : 'text-neutral-300'
        }`}
      >
        <p>
          Throughout my career, I&apos;ve worked with some incredible people on amazing teams across startups and enterprise companies. My focus has been on marketplace consumer apps and complex B2B software, where I thrive on solving complex design challenges, implementing scalable design systems, and enhancing products with superior visual + UX design that balances business goals with user needs.
        </p>

        <p>
          I&apos;m a firm believer that well-designed digital products can not only level up the overall experience of users but also help address real-world issues and make a tangible positive impact in people’s lives. My approach is driven by a passion for simplifying complexity, exploring new possibilities, and turning ambitious ideas into meaningful experiences for all users.
        </p>

        <p>
          I&apos;m a Seattle native currently residing in Renton. Away from the screen, you&apos;ll likely find me outdoors exploring the PNW, playing tennis or golf, cycling, running, or spending time with the people who matter most: family.
        </p>
      </div>

      {/* Open Hairline Stats Strip (Zero Card Boxes) */}
      <div
        className={`grid grid-cols-2 lg:grid-cols-4 border-y mb-14 sm:mb-16 ${
          isLightMode ? 'border-black/[0.08]' : 'border-white/[0.10]'
        }`}
      >
        {DESIGNER_INFO.stats.map((stat, idx) => (
          <div
            key={idx}
            className={`py-6 sm:py-7 ${
              idx % 2 === 1
                ? `pl-5 sm:pl-6 lg:pl-7 border-l ${isLightMode ? 'border-black/[0.08]' : 'border-white/[0.10]'}`
                : 'pr-4 sm:pr-6'
            } ${
              idx >= 2
                ? `border-t lg:border-t-0 ${isLightMode ? 'border-black/[0.08]' : 'border-white/[0.10]'} lg:border-l lg:pl-7`
                : ''
            } ${idx === 1 ? 'lg:pr-6' : ''}`}
          >
            <div
              className={`text-3xl sm:text-4xl font-normal tracking-tight font-mono tabular-nums ${
                isLightMode ? 'text-[#111111]' : 'text-white'
              }`}
            >
              {stat.value}
            </div>
            <div
              className={`text-sm font-medium mt-1.5 ${
                isLightMode ? 'text-stone-600' : 'text-neutral-400'
              }`}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Infinite Photo Ribbon */}
      <div
        className="mb-14 sm:mb-20 overflow-hidden -mx-5 sm:-mx-8 relative select-none"
        onMouseLeave={() => setHoveredPhotoTooltip(null)}
      >
        <style>{`
          @keyframes infiniteScrollLeft {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
        `}</style>
        <div
          className="flex items-center w-max py-2"
          style={{
            animation: 'infiniteScrollLeft 150s linear infinite',
            willChange: 'transform'
          }}
        >
          {[0, 1].map((cloneIdx) => (
            <div
              key={cloneIdx}
              aria-hidden={cloneIdx === 1}
              className="flex shrink-0 items-center gap-4 sm:gap-6 pr-4 sm:pr-6"
            >
              {trackPhotos.map((photo, idx) => (
                <div
                  key={`track${cloneIdx}-${photo.id}-${idx}`}
                  onMouseEnter={(e) =>
                    setHoveredPhotoTooltip({ text: photo.description, x: e.clientX, y: e.clientY })
                  }
                  onMouseMove={(e) =>
                    setHoveredPhotoTooltip({ text: photo.description, x: e.clientX, y: e.clientY })
                  }
                  onMouseLeave={() => setHoveredPhotoTooltip(null)}
                  className={`shrink-0 relative rounded-2xl overflow-hidden ${
                    isLightMode ? 'bg-stone-100' : 'bg-neutral-900'
                  }`}
                  style={{
                    width: photo.width || (idx % 2 === 0 ? '240px' : '205px'),
                    height: '275px'
                  }}
                >
                  <img
                    src={photo.url}
                    alt={photo.description}
                    className="w-full h-full object-cover select-none pointer-events-none"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Edge Blurred Gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-20 backdrop-blur-[6px] [mask-image:linear-gradient(to_right,black_15%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,black_15%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-12 sm:w-20 bg-gradient-to-r ${
            isLightMode ? 'from-white via-white/55 to-transparent' : 'from-[#0A0A0A] via-[#0A0A0A]/55 to-transparent'
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20 backdrop-blur-[6px] [mask-image:linear-gradient(to_left,black_15%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_left,black_15%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-12 sm:w-20 bg-gradient-to-l ${
            isLightMode ? 'from-white via-white/55 to-transparent' : 'from-[#0A0A0A] via-[#0A0A0A]/55 to-transparent'
          }`}
        />
      </div>

      {/* Floating Photo Caption Tooltip */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {hoveredPhotoTooltip && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.12 }}
                className={`fixed pointer-events-none z-[9999] px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shadow-lg ${
                  isLightMode
                    ? 'bg-[#111111] text-white'
                    : 'bg-neutral-800 text-white border border-white/10'
                }`}
                style={{
                  left:
                    typeof window !== 'undefined' && hoveredPhotoTooltip.x + 220 > window.innerWidth
                      ? Math.max(12, hoveredPhotoTooltip.x - 16)
                      : hoveredPhotoTooltip.x + 16,
                  top:
                    typeof window !== 'undefined'
                      ? Math.min(Math.max(12, hoveredPhotoTooltip.y - 14), window.innerHeight - 44)
                      : hoveredPhotoTooltip.y - 14,
                  transform:
                    typeof window !== 'undefined' && hoveredPhotoTooltip.x + 220 > window.innerWidth
                      ? 'translateX(-100%)'
                      : 'none'
                }}
              >
                {hoveredPhotoTooltip.text}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Recommendations + Life Updates Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Recommendations (Left, col-span-7) */}
        <div
          className="lg:col-span-7"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div>
            <div
              className={`flex items-center justify-between gap-4 pb-5 mb-6 border-b ${
                isLightMode ? 'border-black/[0.08]' : 'border-white/[0.10]'
              }`}
            >
              <h3
                className={`text-lg font-medium tracking-tight ${
                  isLightMode ? 'text-[#111111]' : 'text-white'
                }`}
              >
                Recommendations
              </h3>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevRec}
                  aria-label="Previous recommendation"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isLightMode
                      ? 'border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111] bg-[#FAFAF9]'
                      : 'border-white/15 hover:border-white/40 text-neutral-300 hover:text-white bg-[#141414]'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleNextRec}
                  aria-label="Next recommendation"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isLightMode
                      ? 'border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111] bg-[#FAFAF9]'
                      : 'border-white/15 hover:border-white/40 text-neutral-300 hover:text-white bg-[#141414]'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start">
              {RECOMMENDATIONS.map((rec, idx) => {
                const isActive = idx === recIndex;
                return (
                  <div
                    key={rec.id}
                    aria-hidden={!isActive}
                    className={`col-start-1 row-start-1 space-y-5 transition-all duration-300 ease-out ${
                      isActive
                        ? 'opacity-100 translate-y-0 pointer-events-auto z-10'
                        : 'opacity-0 translate-y-2 pointer-events-none z-0'
                    }`}
                  >
                    <p
                      className={`text-base sm:text-[17px] leading-[1.7] tracking-[-0.33px] font-normal ${
                        isLightMode ? 'text-stone-700' : 'text-neutral-300'
                      }`}
                    >
                      &ldquo;{rec.quote}&rdquo;
                      {rec.readMoreUrl && (
                        <a
                          href={rec.readMoreUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 ml-2 underline underline-offset-4 transition-colors ${
                            isLightMode
                              ? 'text-[#111111] hover:text-stone-600'
                              : 'text-white hover:text-neutral-300'
                          }`}
                        >
                          <span>Read more</span>
                          <ExternalLink className="w-3.5 h-3.5 inline-block shrink-0" />
                        </a>
                      )}
                    </p>

                    <div className="pt-2 flex items-center gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0 border ${
                          isLightMode
                            ? 'bg-stone-100 border-black/[0.08]'
                            : 'bg-neutral-800 border-white/15'
                        }`}
                      >
                        {rec.avatarUrl ? (
                          <img
                            src={rec.avatarUrl}
                            alt={`${rec.name} headshot`}
                            className="w-full h-full object-cover select-none"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <span
                            className={`font-semibold text-xs ${
                              isLightMode ? 'text-stone-700' : 'text-neutral-200'
                            }`}
                          >
                            {rec.avatarInitials}
                          </span>
                        )}
                      </div>

                      <div>
                        <div
                          className={`text-sm font-medium ${
                            isLightMode ? 'text-[#111111]' : 'text-white'
                          }`}
                        >
                          {rec.name}
                        </div>
                        <div
                          className={`text-xs sm:text-sm ${
                            isLightMode ? 'text-stone-500' : 'text-neutral-400'
                          }`}
                        >
                          {rec.role}
                          {rec.company && ` · ${rec.company}`}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Life Updates / Activity List (Right, col-span-5) */}
        <div
          className={`lg:col-span-5 flex flex-col divide-y ${
            isLightMode ? 'divide-black/[0.08]' : 'divide-white/[0.10]'
          }`}
        >
          {/* 1. Strava Activity */}
          <a
            href={LATEST_STRAVA_ACTIVITY.activityUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => sounds.playTap()}
            className="flex items-center justify-between gap-4 pb-6 group no-underline text-inherit"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 fill-[#FC4C02] shrink-0" viewBox="0 0 24 24">
                  <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7.925 15.626h4.171" />
                </svg>
                <span className="text-xs font-mono text-[#FC4C02] font-medium">
                  Recent activity
                </span>
              </div>

              <h4
                className={`h-5 text-base font-medium tracking-tight ${
                  isLightMode ? 'text-[#111111]' : 'text-white'
                }`}
              >
                {LATEST_STRAVA_ACTIVITY.title}
              </h4>

              <div className="flex items-center gap-5 text-xs">
                <div>
                  <span className={`block text-[11px] ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}>
                    Distance
                  </span>
                  <span className={`font-mono tabular-nums ${isLightMode ? 'text-stone-700' : 'text-neutral-300'}`}>
                    {LATEST_STRAVA_ACTIVITY.distance}
                  </span>
                </div>
                <div>
                  <span className={`block text-[11px] ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}>
                    Time
                  </span>
                  <span className={`font-mono tabular-nums ${isLightMode ? 'text-stone-700' : 'text-neutral-300'}`}>
                    {LATEST_STRAVA_ACTIVITY.time}
                  </span>
                </div>
                <div>
                  <span className={`block text-[11px] ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}>
                    Elev Gain
                  </span>
                  <span className={`font-mono tabular-nums ${isLightMode ? 'text-stone-700' : 'text-neutral-300'}`}>
                    {LATEST_STRAVA_ACTIVITY.elevGain}
                  </span>
                </div>
              </div>
            </div>

            <div className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 ${isLightMode ? 'bg-stone-50' : 'bg-neutral-900'}`}>
              <img
                src={LATEST_STRAVA_ACTIVITY.imageUrl}
                alt={LATEST_STRAVA_ACTIVITY.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </a>

          {/* 2. Listening */}
          <a
            href="https://music.apple.com/us/station/apple-music-chill/ra.1740614260"
            target="_blank"
            rel="noreferrer"
            onClick={() => sounds.playTap()}
            className="flex items-center justify-between gap-4 py-6 group no-underline text-inherit"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="h-5 flex items-center gap-2">
                <Music className={`w-3.5 h-3.5 shrink-0 ${isLightMode ? 'text-emerald-600' : 'text-emerald-400'}`} />
                <span className={`text-xs font-mono font-medium ${isLightMode ? 'text-emerald-600' : 'text-emerald-400'}`}>
                  Current listening
                </span>
              </div>
              <h4
                className={`text-base font-medium tracking-tight ${
                  isLightMode ? 'text-[#111111]' : 'text-white'
                }`}
              >
                Apple Music Chill
              </h4>
              <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>Radio Station</p>
            </div>

            <div className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 ${isLightMode ? 'bg-stone-50' : 'bg-neutral-900'}`}>
              <img
                src={appleChillImg || STATUS_CARD_MEDIA.albumCover}
                alt="Apple Music Chill"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </a>

          {/* 3. Reading */}
          <a
            href="https://www.goodreads.com/en/book/show/13436116-lean-ux"
            target="_blank"
            rel="noreferrer"
            onClick={() => sounds.playTap()}
            className="flex items-center justify-between gap-4 pt-6 group no-underline text-inherit"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="h-5 flex items-center gap-2">
                <BookOpen className={`w-3.5 h-3.5 shrink-0 ${isLightMode ? 'text-indigo-600' : 'text-indigo-400'}`} />
                <span className={`text-xs font-mono font-medium ${isLightMode ? 'text-indigo-600' : 'text-indigo-400'}`}>
                  Current reading
                </span>
              </div>
              <h4
                className={`text-base font-medium tracking-tight ${
                  isLightMode ? 'text-[#111111]' : 'text-white'
                }`}
              >
                Lean UX
              </h4>
              <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>Jeff Gothelf &amp; Josh Seiden</p>
            </div>

            <div className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 ${isLightMode ? 'bg-stone-50' : 'bg-neutral-900'}`}>
              <img
                src={STATUS_CARD_MEDIA.bookCover}
                alt="Lean UX Book Cover"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};
