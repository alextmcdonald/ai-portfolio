/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ProfileHeader } from './components/ProfileHeader';
import { HeroSection } from './components/HeroSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactSection } from './components/ContactSection';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ResumeModal } from './components/ResumeModal';
import { ContactModal } from './components/ContactModal';
import { CaseStudy } from './types';
import { DESIGNER_INFO, CASE_STUDIES } from './data/portfolioData';
import { sounds } from './utils/audio';
import { ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
  const [unlockedStudyIds, setUnlockedStudyIds] = useState<string[]>([]);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [showBottomBlur, setShowBottomBlur] = useState(false);

  const [isLightMode, setIsLightMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('portfolio-theme') !== 'dark';
    } catch {
      return true;
    }
  });

  // Initial loading wheel state while portrait & case study thumbnails preload
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);

  useEffect(() => {
    const root = document.documentElement;
    if (isLightMode) {
      root.classList.add('light-mode');
      root.classList.remove('dark-mode');
    } else {
      root.classList.add('dark-mode');
      root.classList.remove('light-mode');
    }
    try {
      localStorage.setItem('portfolio-theme', isLightMode ? 'light' : 'dark');
    } catch {
      // ignore storage errors
    }
  }, [isLightMode]);

  useEffect(() => {
    const updateBottomBlur = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const isScrolledFromTop = scrollY > 16;
      const isBeforeBottom = scrollY + winHeight < docHeight - 36;
      setShowBottomBlur(isScrolledFromTop && isBeforeBottom);
    };

    updateBottomBlur();
    window.addEventListener('scroll', updateBottomBlur, { passive: true });
    window.addEventListener('resize', updateBottomBlur, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateBottomBlur);
      window.removeEventListener('resize', updateBottomBlur);
    };
  }, []);

  // Preload portrait and case study images on initial visit
  useEffect(() => {
    let isMounted = true;
    let finishTimer: ReturnType<typeof setTimeout> | null = null;
    let rafId: number | null = null;

    const finishLoading = () => {
      if (!isMounted) return;
      setIsInitialLoading(false);
    };

    const criticalUrls = Array.from(
      new Set(
        [
          DESIGNER_INFO.avatarLightUrl || DESIGNER_INFO.avatarUrl,
          ...CASE_STUDIES.map((study) => study.heroImage)
        ].filter((url): url is string => Boolean(url))
      )
    );

    let loadedCount = 0;
    let allAssetsReady = false;
    let currentProgress = 0;
    let targetProgress = 12;

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        const done = () => {
          const finish = () => {
            loadedCount += 1;
            if (!allAssetsReady) {
              targetProgress = Math.max(
                targetProgress,
                Math.min(92, Math.round((loadedCount / Math.max(1, criticalUrls.length)) * 92))
              );
            }
            resolve();
          };
          if (typeof img.decode === 'function') {
            img.decode().catch(() => undefined).finally(finish);
          } else {
            finish();
          }
        };
        img.onload = done;
        img.onerror = () => {
          loadedCount += 1;
          resolve();
        };
        img.src = src;
        if (img.complete) {
          done();
        }
      });

    const minDelay = new Promise<void>((resolve) => setTimeout(resolve, 380));
    const maxTimeout = new Promise<void>((resolve) => setTimeout(resolve, 4500));

    Promise.race([
      Promise.all([Promise.all(criticalUrls.map(preloadImage)), minDelay]),
      maxTimeout
    ]).then(() => {
      allAssetsReady = true;
      targetProgress = 100;
    });

    const tick = () => {
      if (!isMounted) return;
      if (currentProgress < targetProgress) {
        const step = Math.max(1, Math.ceil((targetProgress - currentProgress) * 0.2));
        currentProgress = Math.min(targetProgress, currentProgress + step);
        setLoadingProgress(currentProgress);
      }

      if (allAssetsReady && currentProgress >= 100) {
        finishTimer = setTimeout(finishLoading, 90);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      isMounted = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(DESIGNER_INFO.email);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2600);
  };

  const handleScrollToSection = (sectionId: string) => {
    if (sectionId === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      const topPos = Math.max(0, el.offsetTop - 56);
      window.scrollTo({ top: topPos, behavior: 'smooth' });
    }
  };

  const isAnyModalOpen = Boolean(
    selectedCaseStudy ||
      isResumeModalOpen ||
      isContactModalOpen ||
      isPhotoModalOpen
  );

  // Close active modal on Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        if (selectedCaseStudy) {
          sounds.playTap();
          setSelectedCaseStudy(null);
          return;
        }
        if (isResumeModalOpen) {
          sounds.playTap();
          setIsResumeModalOpen(false);
          return;
        }
        if (isContactModalOpen) {
          sounds.playTap();
          setIsContactModalOpen(false);
          return;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCaseStudy, isResumeModalOpen, isContactModalOpen]);

  const isScrollLocked = Boolean(isAnyModalOpen || isInitialLoading);

  useEffect(() => {
    if (isScrollLocked) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overscrollBehavior = 'none';
      document.documentElement.style.overscrollBehavior = 'none';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.overscrollBehavior = '';
      document.documentElement.style.overscrollBehavior = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.overscrollBehavior = '';
      document.documentElement.style.overscrollBehavior = '';
    };
  }, [isScrollLocked]);

  return (
    <div
      className={`relative min-h-screen transition-colors duration-250 ${
        isLightMode
          ? 'bg-white text-[#111111] selection:bg-[#D2FFF9] selection:text-[#111111]'
          : 'bg-[#0A0A0A] text-neutral-100 selection:bg-[#0E3B35] selection:text-white'
      }`}
    >
      {/* Initial Minimal Loading Screen */}
      <AnimatePresence>
        {isInitialLoading && (
          <motion.div
            key="initial-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            aria-busy="true"
            aria-label="Loading portfolio"
            className={`fixed inset-0 z-[100] flex items-center justify-center ${
              isLightMode ? 'bg-white' : 'bg-[#0A0A0A]'
            }`}
          >
            <div className="relative w-20 h-20 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full border-2 animate-spin ${
                  isLightMode
                    ? 'border-black/10 border-t-[#111111]'
                    : 'border-white/10 border-t-white'
                }`}
              />
              <span
                className={`font-mono text-xs tabular-nums tracking-wider ${
                  isLightMode ? 'text-stone-600' : 'text-neutral-400'
                }`}
              >
                {loadingProgress}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Minimal Top Bar */}
      <ProfileHeader
        onOpenContact={() => setIsContactModalOpen(true)}
        onOpenResume={() => setIsResumeModalOpen(true)}
        onScrollToSection={handleScrollToSection}
        onCopyEmail={handleCopyEmail}
        emailCopied={emailCopied}
        isLightMode={isLightMode}
        onToggleTheme={() => setIsLightMode((prev) => !prev)}
      />

      {/* Main Editorial Flow */}
      <main className="w-full">
        <HeroSection
          onScrollToSection={handleScrollToSection}
          onOpenResume={() => setIsResumeModalOpen(true)}
          isLightMode={isLightMode}
        />

        <section id="work" className="w-full">
          <CaseStudiesSection
            onSelectCaseStudy={(study) => setSelectedCaseStudy(study)}
            unlockedStudyIds={unlockedStudyIds}
            isLightMode={isLightMode}
          />
        </section>

        <section id="resume" className="w-full">
          <ResumeSection
            onOpenResumeModal={() => setIsResumeModalOpen(true)}
            onPhotoModalChange={setIsPhotoModalOpen}
            isLightMode={isLightMode}
          />
        </section>

        <section id="contact" className="w-full">
          <ContactSection
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
            isLightMode={isLightMode}
          />
        </section>
      </main>

      {/* Minimal Footer */}
      <footer
        className={`w-full mt-10 sm:mt-14 transition-colors duration-250 text-xs font-mono ${
          isLightMode ? 'bg-[#f5f5f5] text-stone-500' : 'bg-[#141414] text-neutral-400'
        }`}
      >
        <div className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} · Hand crafted with ❤️</span>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              handleScrollToSection('overview');
            }}
            className={`inline-flex items-center gap-1.5 transition-colors group cursor-pointer bg-transparent border-0 ${
              isLightMode
                ? 'text-stone-500 hover:text-[#111111]'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            <span>Back to top</span>
          </button>
        </div>
      </footer>

      {/* Progressive Bottom Gradient Blur (visible while scrolling) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed bottom-0 inset-x-0 z-30 h-12 sm:h-16 transition-opacity duration-300 ${
          showBottomBlur && !isAnyModalOpen && !isInitialLoading ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="absolute inset-0 backdrop-blur-md [mask-image:linear-gradient(to_top,black_15%,rgba(0,0,0,0.45)_55%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_top,black_15%,rgba(0,0,0,0.45)_55%,transparent_100%)]" />
        <div
          className={`absolute inset-0 bg-gradient-to-t transition-colors duration-200 ${
            isLightMode
              ? 'from-white/65 via-white/25 to-transparent'
              : 'from-[#0A0A0A]/65 via-[#0A0A0A]/25 to-transparent'
          }`}
        />
      </div>

      {/* Case Study Modal Sheet */}
      <CaseStudyModal
        caseStudy={selectedCaseStudy}
        onClose={() => setSelectedCaseStudy(null)}
        onNavigateCaseStudy={(study) => setSelectedCaseStudy(study)}
        unlockedStudyIds={unlockedStudyIds}
        onUnlockCaseStudy={(studyId) =>
          setUnlockedStudyIds((prev) => (prev.includes(studyId) ? prev : [...prev, studyId]))
        }
        onOpenContact={() => {
          setSelectedCaseStudy(null);
          setIsContactModalOpen(true);
        }}
        isLightMode={isLightMode}
      />

      {/* Resume Modal Sheet */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        isLightMode={isLightMode}
      />

      {/* Contact Modal Sheet */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onCopyEmail={handleCopyEmail}
        emailCopied={emailCopied}
        isLightMode={isLightMode}
      />
    </div>
  );
}
