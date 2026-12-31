import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, ShieldCheck, Sparkles, SlidersHorizontal, BarChart3, Layers, ChevronLeft, ChevronRight, Lock, Eye, EyeOff, Mail, Send, ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { CASE_STUDIES } from '../data/portfolioData';
import { CaseStudy } from '../types';
import { sounds } from '../utils/audio';

interface CaseStudyModalProps {
  caseStudy: CaseStudy | null;
  onClose: () => void;
  onNavigateCaseStudy?: (caseStudy: CaseStudy) => void;
  unlockedStudyIds?: string[];
  onUnlockCaseStudy?: (studyId: string) => void;
  onOpenContact?: () => void;
  isLightMode?: boolean;
}

const CASE_STUDY_GALLERY: Record<string, {
  explorations: Array<{ title: string; caption: string; image: string }>;
  screenImages: string[];
  systemSpecImage: string;
  impactImage: string;
}> = {
  'drive-auto': {
    explorations: [
      {
        title: 'AI Media & Budget Copilot',
        caption: 'Automated VIN-to-campaign orchestration with predictive market pacing',
        image: '/assets/aistudio/driveauto-thumb_a6f619ff.jpg'
      },
      {
        title: 'Multi-Rooftop Telemetry Workspace',
        caption: 'Executive dealer group analytics unifying spend, inventory turn, and OEM compliance',
        image: '/assets/aistudio/driveauto-thumb_a6f619ff.jpg'
      }
    ],
    screenImages: [
      '/assets/aistudio/driveauto-thumb_a6f619ff.jpg',
      '/assets/aistudio/driveauto-thumb_a6f619ff.jpg',
      '/assets/aistudio/driveauto-thumb_a6f619ff.jpg'
    ],
    systemSpecImage: '/assets/aistudio/driveauto-thumb_a6f619ff.jpg',
    impactImage: '/assets/aistudio/driveauto-thumb_a6f619ff.jpg'
  },
  'aura-spatial-os': {
    explorations: [
      {
        title: 'Dynamic Gaze Occlusion',
        caption: 'Sub-pixel pupil tracking with adaptive rim specular refraction',
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: '3D Spatial Window Depth',
        caption: 'Depth buffer calculations maintaining constant 45pt angular readability',
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
      }
    ],
    screenImages: [
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
    ],
    systemSpecImage: 'https://images.unsplash.com/photo-1581291518655-9523c932edcf?auto=format&fit=crop&w=1200&q=80',
    impactImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80'
  },
  'monolith-fintech': {
    explorations: [
      {
        title: 'Realtime Orderbook Canvas',
        caption: 'Microsecond updates rendered on GPU compositor layers',
        image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Biometric Confirmation Drawer',
        caption: 'Multi-layer passkey authentication with progressive disclosure',
        image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
      }
    ],
    screenImages: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80'
    ],
    systemSpecImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    impactImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80'
  },
  'cerebra-ai-canvas': {
    explorations: [
      {
        title: 'Infinite Node Architecture',
        caption: 'Spatial node chaining with real-time prompt branching',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Streaming Latency Profiler',
        caption: 'Token rate telemetry visualizer with sub-50ms render loop',
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
      }
    ],
    screenImages: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
    ],
    systemSpecImage: 'https://images.unsplash.com/photo-1581291518655-9523c932edcf?auto=format&fit=crop&w=1200&q=80',
    impactImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80'
  },
  'pogoseat': {
    explorations: [
      {
        title: 'Real-time Stadium Vector Map',
        caption: 'SVG stadium bowl with live color-coded seat availability heatmaps',
        image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Instant Seat Viewpoint Simulator',
        caption: 'Field-of-view perspective simulator rendering real sightlines',
        image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80'
      }
    ],
    screenImages: [
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80'
    ],
    systemSpecImage: 'https://images.unsplash.com/photo-1581291518655-9523c932edcf?auto=format&fit=crop&w=1200&q=80',
    impactImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80'
  },
  'stacksocial': {
    explorations: [
      {
        title: 'Dynamic Bundle Configurator',
        caption: 'Interactive tier-based package builder with real-time value telemetry',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Digital License Fulfillment Hub',
        caption: 'Instant 1-click license provisioning with automated copy-to-clipboard activation',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
      }
    ],
    screenImages: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80'
    ],
    systemSpecImage: 'https://images.unsplash.com/photo-1581291518655-9523c932edcf?auto=format&fit=crop&w=1200&q=80',
    impactImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
  }
};

const DEFAULT_GALLERY = {
  explorations: [
    {
      title: 'Interface Exploration A',
      caption: 'Ergonomic layout and interaction hierarchy',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: 'Interface Exploration B',
      caption: 'Dynamic component state and visual feedback',
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
    }
  ],
  screenImages: [
    'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
  ],
  systemSpecImage: 'https://images.unsplash.com/photo-1581291518655-9523c932edcf?auto=format&fit=crop&w=1200&q=80',
  impactImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80'
};

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  caseStudy,
  onClose,
  onNavigateCaseStudy,
  unlockedStudyIds = [],
  onUnlockCaseStudy,
  onOpenContact,
  isLightMode = false
}) => {
  const light = isLightMode || (typeof document !== 'undefined' && document.documentElement.classList.contains('light-mode'));
  const [activeTab, setActiveTab] = useState<'overview' | 'process' | 'tokens' | 'metrics'>('overview');
  const [activeScreenIndex, setActiveScreenIndex] = useState(0);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRequestingPassword, setIsRequestingPassword] = useState(false);
  const [requestEmail, setRequestEmail] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [hoveredNavTooltip, setHoveredNavTooltip] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [showEmbedFallback, setShowEmbedFallback] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  // Reset tab, scroll position, password prompt and tooltip when active case study changes
  React.useEffect(() => {
    setPasswordInput('');
    setPasswordError('');
    setShowPassword(false);
    setIsRequestingPassword(false);
    setRequestEmail('');
    setRequestMessage('');
    setIsSubmittingRequest(false);
    setRequestSent(false);
    setRequestError(null);
    if (caseStudy) {
      setActiveTab('overview');
      setActiveScreenIndex(0);
      setHoveredNavTooltip(null);
      setIsIframeLoading(Boolean(caseStudy.figmaUrl));
      setShowEmbedFallback(false);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    } else {
      setHoveredNavTooltip(null);
      setIsIframeLoading(false);
      setShowEmbedFallback(false);
    }
  }, [caseStudy?.id]);

  // Show direct "Open in Figma" fallback if embed takes too long (e.g., older iPad WebKit)
  React.useEffect(() => {
    if (!caseStudy?.figmaUrl || !isIframeLoading) {
      setShowEmbedFallback(false);
      return;
    }
    const timer = setTimeout(() => {
      setShowEmbedFallback(true);
    }, 5500);
    return () => clearTimeout(timer);
  }, [caseStudy?.id, caseStudy?.figmaUrl, isIframeLoading]);

  // Auto-scroll the active tab into view horizontally inside tab container only
  React.useEffect(() => {
    const container = tabsContainerRef.current;
    const tabEl = document.getElementById(`cs-tab-${activeTab}`);
    if (container && tabEl) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = tabEl.getBoundingClientRect();
      const scrollOffset =
        tabRect.left - containerRect.left + container.scrollLeft - container.clientWidth / 2 + tabRect.width / 2;
      container.scrollTo({
        left: Math.max(0, scrollOffset),
        behavior: 'smooth'
      });
    }
  }, [activeTab]);

  // Handle wheel on tabs (translates vertical wheel to horizontal scroll)
  React.useEffect(() => {
    const el = tabsContainerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        if (e.deltaY !== 0) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      } else {
        const atLeft = el.scrollLeft <= 0;
        const atRight = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
        if ((e.deltaX < 0 && atLeft) || (e.deltaX > 0 && atRight)) {
          e.preventDefault();
        }
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [caseStudy]);

  // Prevent background and page scroll bleed-through while modal is open
  React.useEffect(() => {
    if (!caseStudy) return;

    // Prevent wheel events on the backdrop or scrim from scrolling the window
    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const scrollable = target.closest('[data-modal-scrollable="true"]');
      if (!scrollable) {
        // Scrolled outside the modal content (scrim, padding, modal header)
        e.preventDefault();
        return;
      }

      if (scrollable === tabsContainerRef.current) {
        return;
      }

      // If scrolled inside the modal content, prevent scroll chaining at top/bottom bounds
      const el = scrollable as HTMLElement;
      const isAtTop = el.scrollTop <= 0 && e.deltaY < 0;
      const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && e.deltaY > 0;
      if (isAtTop || isAtBottom) {
        e.preventDefault();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const scrollable = target.closest('[data-modal-scrollable="true"]');
      if (!scrollable) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [caseStudy]);

  const lastStudyRef = useRef<CaseStudy | null>(caseStudy);
  if (caseStudy) {
    lastStudyRef.current = caseStudy;
  }
  const currentStudy = caseStudy || lastStudyRef.current;

  const currentIndex = currentStudy ? CASE_STUDIES.findIndex((s) => s.id === currentStudy.id) : -1;
  const prevIndex = currentIndex !== -1 ? (currentIndex - 1 + CASE_STUDIES.length) % CASE_STUDIES.length : 0;
  const nextIndex = currentIndex !== -1 ? (currentIndex + 1) % CASE_STUDIES.length : 0;
  const prevStudy = CASE_STUDIES[prevIndex];
  const nextStudy = CASE_STUDIES[nextIndex];

  const handlePrevCaseStudy = () => {
    if (currentIndex === -1 || CASE_STUDIES.length === 0) return;
    sounds.playTap();
    const newPrevIndex = (currentIndex - 1 + CASE_STUDIES.length) % CASE_STUDIES.length;
    onNavigateCaseStudy?.(CASE_STUDIES[newPrevIndex]);
    const nextPrevIdx = (newPrevIndex - 1 + CASE_STUDIES.length) % CASE_STUDIES.length;
    setHoveredNavTooltip((prev) => prev ? { ...prev, text: CASE_STUDIES[nextPrevIdx].title } : null);
  };

  const handleNextCaseStudy = () => {
    if (currentIndex === -1 || CASE_STUDIES.length === 0) return;
    sounds.playTap();
    const newNextIndex = (currentIndex + 1) % CASE_STUDIES.length;
    onNavigateCaseStudy?.(CASE_STUDIES[newNextIndex]);
    const nextNextIdx = (newNextIndex + 1) % CASE_STUDIES.length;
    setHoveredNavTooltip((prev) => prev ? { ...prev, text: CASE_STUDIES[nextNextIdx].title } : null);
  };

  // Keyboard navigation: Esc to close, ArrowLeft / ArrowRight to navigate between case studies
  React.useEffect(() => {
    if (!caseStudy) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playTap();
        onClose();
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        handlePrevCaseStudy();
      } else if (e.key === 'ArrowRight') {
        handleNextCaseStudy();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [caseStudy, onClose, currentIndex, onNavigateCaseStudy]);

  const isLocked = Boolean(currentStudy?.password && !unlockedStudyIds.includes(currentStudy.id));

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudy?.password) return;
    if (passwordInput.trim() === currentStudy.password) {
      sounds.playGlassChime();
      setPasswordError('');
      setPasswordInput('');
      onUnlockCaseStudy?.(currentStudy.id);
    } else {
      sounds.playTap();
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const handleOpenRequestPassword = () => {
    if (!currentStudy) return;
    sounds.playTap();
    setPasswordError('');
    setRequestError(null);
    setRequestSent(false);
    setRequestEmail('');
    setRequestMessage(
      `I am requesting access to your ${currentStudy.title} case study. Could you please share the password?`
    );
    setIsRequestingPassword(true);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudy || !requestEmail.trim() || !requestMessage.trim()) return;

    sounds.playTap();
    setIsSubmittingRequest(true);
    setRequestError(null);

    try {
      const response = await fetch('https://formspree.io/f/mbgdawzg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name: `${currentStudy.title} Password Request`,
          email: requestEmail.trim(),
          message: requestMessage.trim()
        })
      });

      if (response.ok) {
        setIsSubmittingRequest(false);
        setRequestSent(true);
        sounds.playSuccess();
      } else {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Failed to send message');
      }
    } catch {
      setIsSubmittingRequest(false);
      setRequestError('Unable to send right now. Please email hi@alexmcdonald.site directly.');
    }
  };

  const gallery = (currentStudy && CASE_STUDY_GALLERY[currentStudy.id]) || DEFAULT_GALLERY;

  const scrollToSection = (sectionId: 'overview' | 'process' | 'tokens' | 'metrics') => {
    sounds.playTap();
    setActiveTab(sectionId);
    isProgrammaticScroll.current = true;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 700);

    const container = scrollContainerRef.current;
    const target = document.getElementById(`cs-section-${sectionId}`);
    if (container && target) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const targetScrollTop = targetRect.top - containerRect.top + container.scrollTop - 10;
      container.scrollTo({ top: Math.max(0, targetScrollTop), behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    if (isProgrammaticScroll.current) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    if (container.scrollHeight - container.scrollTop <= container.clientHeight + 25) {
      setActiveTab('metrics');
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const sections: Array<'overview' | 'process' | 'tokens' | 'metrics'> = [
      'overview',
      'process',
      'tokens',
      'metrics'
    ];

    for (let i = sections.length - 1; i >= 0; i--) {
      const el = document.getElementById(`cs-section-${sections[i]}`);
      if (el) {
        const elRect = el.getBoundingClientRect();
        if (elRect.top - containerRect.top <= 80) {
          setActiveTab(sections[i]);
          break;
        }
      }
    }
  };

  const navTabs = [
    { id: 'overview' as const, label: 'Executive Summary', icon: Sparkles },
    { id: 'process' as const, label: 'Design Decisions', icon: Layers },
    { id: 'tokens' as const, label: 'System Specifications', icon: SlidersHorizontal },
    { id: 'metrics' as const, label: 'Impact & Results', icon: BarChart3 }
  ];

  const currentScreenImage = gallery.screenImages[activeScreenIndex % gallery.screenImages.length];

  return typeof document !== 'undefined'
    ? createPortal(
        <AnimatePresence>
          {caseStudy && currentStudy && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-hidden overscroll-none">
              {/* Dim backdrop scrim */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  sounds.playTap();
                  onClose();
                }}
                className={`fixed inset-0 backdrop-blur-md overscroll-none touch-none ${
                  light ? 'bg-black/45' : 'bg-black/85'
                }`}
              />

              {/* Modal Window Container (Clean borderless full-screen sheet matching ResumeModal) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                className={`relative w-full h-full max-h-full case-study-modal-window rounded-[24px] sm:rounded-[32px] flex flex-col overflow-hidden z-10 my-auto transition-colors duration-200 border-0 shadow-none ${
                  light
                    ? 'bg-white text-stone-900'
                    : 'bg-stone-950 text-white'
                }`}
                style={{
                  border: 'none',
                  boxShadow: 'none',
                  touchAction: 'auto',
                }}
              >
                {/* Header matching ResumeModal */}
                <div
                  className={`flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 border-b border-0 border-b-transparent shrink-0 select-none ${
                    light ? 'bg-stone-50 text-stone-950' : 'bg-[#191715] text-white'
                  }`}
                >
                  <div>
                    <h2
                      className={`text-[24px] sm:text-[28px] font-bold tracking-tight leading-tight ${
                        light ? 'text-stone-950' : 'text-white'
                      }`}
                    >
                      {currentStudy.typeLabel
                        ? `${currentStudy.title} ${currentStudy.typeLabel.replace(/\breview\b/i, 'Review')}`
                        : currentStudy.title.endsWith('Case Study')
                          ? currentStudy.title
                          : `${currentStudy.title} Case Study`}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Open in Figma Link */}
                    {currentStudy.figmaUrl && !isLocked && (
                      <a
                        href={currentStudy.figmaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sounds.playTap()}
                        title="Open in Figma"
                        aria-label={`Open ${currentStudy.title} in Figma`}
                        className={`h-9 px-3 sm:px-3.5 rounded-full border flex items-center justify-center gap-1.5 text-xs font-medium transition-all duration-200 active:scale-95 whitespace-nowrap ${
                          light
                            ? 'bg-[#FAFAF9] border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111]'
                            : 'bg-[#141414] border-white/15 hover:border-white/40 text-neutral-300 hover:text-white'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Open in Figma</span>
                      </a>
                    )}

                    {/* Previous Case Study */}
                    <button
                      onClick={handlePrevCaseStudy}
                      onMouseEnter={(e) => {
                        if (prevStudy) {
                          setHoveredNavTooltip({ text: prevStudy.title, x: e.clientX, y: e.clientY });
                        }
                      }}
                      onMouseMove={(e) => {
                        if (prevStudy) {
                          setHoveredNavTooltip((prev) =>
                            prev ? { ...prev, x: e.clientX, y: e.clientY } : { text: prevStudy.title, x: e.clientX, y: e.clientY }
                          );
                        }
                      }}
                      onMouseLeave={() => setHoveredNavTooltip(null)}
                      aria-label={`Previous case study: ${prevStudy?.title || ''}`}
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer ${
                        light
                          ? 'bg-[#FAFAF9] border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111]'
                          : 'bg-[#141414] border-white/15 hover:border-white/40 text-neutral-300 hover:text-white'
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    {/* Next Case Study */}
                    <button
                      onClick={handleNextCaseStudy}
                      onMouseEnter={(e) => {
                        if (nextStudy) {
                          setHoveredNavTooltip({ text: nextStudy.title, x: e.clientX, y: e.clientY });
                        }
                      }}
                      onMouseMove={(e) => {
                        if (nextStudy) {
                          setHoveredNavTooltip((prev) =>
                            prev ? { ...prev, x: e.clientX, y: e.clientY } : { text: nextStudy.title, x: e.clientX, y: e.clientY }
                          );
                        }
                      }}
                      onMouseLeave={() => setHoveredNavTooltip(null)}
                      aria-label={`Next case study: ${nextStudy?.title || ''}`}
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer ${
                        light
                          ? 'bg-[#FAFAF9] border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111]'
                          : 'bg-[#141414] border-white/15 hover:border-white/40 text-neutral-300 hover:text-white'
                      }`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    {/* Close Button */}
                    <button
                      onClick={() => {
                        setHoveredNavTooltip(null);
                        sounds.playTap();
                        onClose();
                      }}
                      aria-label="Close case study"
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer ${
                        light
                          ? 'bg-[#FAFAF9] border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111]'
                          : 'bg-[#141414] border-white/15 hover:border-white/40 text-neutral-300 hover:text-white'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Body: Password Gate when locked, Figma Prototype IFRAME when figmaUrl exists, or Rich Case Study Deep-Dive */}
                {isLocked ? (
                  <div
                    className={`relative flex-1 min-h-0 w-full flex items-center justify-center p-5 sm:p-10 overflow-y-auto rounded-b-[24px] sm:rounded-b-[32px] ${
                      light ? 'bg-stone-50 text-stone-900' : 'bg-[#191715] text-white'
                    }`}
                  >
                    {/* Subtle blurred hero backdrop */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                      <img
                        src={currentStudy.heroImage}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover scale-110 blur-3xl ${
                          light ? 'opacity-20' : 'opacity-20'
                        }`}
                      />
                      <div
                        className={`absolute inset-0 ${
                          light
                            ? 'bg-gradient-to-b from-white/85 via-white/75 to-white/95'
                            : 'bg-gradient-to-b from-[#191715]/85 via-[#191715]/75 to-[#191715]/95'
                        }`}
                      />
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className={`relative z-10 w-full max-w-md rounded-3xl p-6 sm:p-8 border backdrop-blur-xl ${
                        light
                          ? 'bg-white/90 border-stone-900/10 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.12)]'
                          : 'bg-black/90 border-white/15 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)]'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {!isRequestingPassword ? (
                          <motion.div
                            key="enter-password-view"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <h3
                              className={`flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap ${
                                light ? 'text-stone-950' : 'text-white'
                              }`}
                            >
                              <Lock
                                className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 ${
                                  light ? 'text-stone-800' : 'text-white'
                                }`}
                              />
                              <span>Protected Case Study</span>
                            </h3>

                            <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-4">
                              <div>
                                <label htmlFor="case-study-password-input" className="sr-only">
                                  Case study password
                                </label>
                                <div className="relative">
                                  <input
                                    id="case-study-password-input"
                                    type={showPassword ? 'text' : 'password'}
                                    value={passwordInput}
                                    onChange={(e) => {
                                      setPasswordInput(e.target.value);
                                      if (passwordError) setPasswordError('');
                                    }}
                                    placeholder="Enter password"
                                    autoFocus
                                    autoComplete="off"
                                    className={`w-full rounded-2xl pl-4 pr-11 py-3 text-sm outline-none transition-all border ${
                                      passwordError
                                        ? light
                                          ? 'bg-rose-50/70 border-rose-400 text-stone-900 placeholder:text-stone-400 focus:ring-2 focus:ring-rose-400/25'
                                          : 'bg-rose-950/30 border-rose-500/60 text-white placeholder:text-white/40 focus:ring-2 focus:ring-rose-500/25'
                                        : light
                                          ? 'bg-stone-100/90 border-stone-200 text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20'
                                          : 'bg-stone-900/90 border-white/15 text-white placeholder:text-white/40 focus:bg-stone-900 focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/25'
                                    }`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                                      light
                                        ? 'text-stone-500 hover:text-stone-800 hover:bg-stone-200/70'
                                        : 'text-white/55 hover:text-white hover:bg-white/10'
                                    }`}
                                  >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                  </button>
                                </div>

                                {passwordError && (
                                  <p
                                    role="alert"
                                    className={`mt-2 text-xs font-medium ${
                                      light ? 'text-rose-600' : 'text-rose-400'
                                    }`}
                                  >
                                    {passwordError}
                                  </p>
                                )}
                              </div>

                              <button
                                type="submit"
                                className={`w-full inline-flex items-center justify-center px-5 py-3 rounded-full text-sm font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                                  light
                                    ? 'bg-[#111111] hover:bg-black/85 text-white'
                                    : 'bg-white hover:bg-neutral-200 text-[#111111]'
                                }`}
                              >
                                <span>Unlock</span>
                              </button>
                            </form>

                            <div className="mt-4 flex items-center gap-1.5 text-xs">
                              <span className={light ? 'text-stone-500' : 'text-white/55'}>
                                Need access?
                              </span>
                              <button
                                type="button"
                                onClick={handleOpenRequestPassword}
                                className={`font-semibold underline underline-offset-4 transition-colors cursor-pointer ${
                                  light
                                    ? 'text-stone-800 hover:text-[#0071e3]'
                                    : 'text-white/85 hover:text-white'
                                }`}
                              >
                                Request password
                              </button>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="request-password-view"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <h3
                              className={`flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap ${
                                light ? 'text-stone-950' : 'text-white'
                              }`}
                            >
                              <Mail
                                className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 ${
                                  light ? 'text-stone-800' : 'text-white'
                                }`}
                              />
                              <span>Request Password</span>
                            </h3>

                            {requestSent ? (
                              <div className="mt-5 space-y-4">
                                <div className="flex items-center gap-2.5 text-emerald-500">
                                  <CheckCircle className="w-5 h-5 shrink-0" />
                                  <p
                                    className={`text-sm font-semibold ${
                                      light ? 'text-stone-900' : 'text-white'
                                    }`}
                                  >
                                    Request sent!
                                  </p>
                                </div>
                                <p
                                  className={`text-sm leading-relaxed ${
                                    light ? 'text-stone-600' : 'text-white/75'
                                  }`}
                                >
                                  Thanks for reaching out. I&apos;ll send the password to{' '}
                                  <span className="font-medium">{requestEmail}</span> shortly.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    sounds.playTap();
                                    setIsRequestingPassword(false);
                                    setRequestSent(false);
                                  }}
                                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                                    light
                                      ? 'bg-[#111111] hover:bg-black/85 text-white'
                                      : 'bg-white hover:bg-neutral-200 text-[#111111]'
                                  }`}
                                >
                                  <ArrowLeft className="w-4 h-4" />
                                  <span>Back to password</span>
                                </button>
                              </div>
                            ) : (
                              <>
                                <form onSubmit={handleRequestSubmit} className="mt-5 space-y-3.5">
                                  <div>
                                    <label htmlFor="case-study-request-email" className="sr-only">
                                      Your email
                                    </label>
                                    <input
                                      id="case-study-request-email"
                                      type="email"
                                      required
                                      value={requestEmail}
                                      onChange={(e) => {
                                        setRequestEmail(e.target.value);
                                        if (requestError) setRequestError(null);
                                      }}
                                      placeholder="Your email"
                                      autoFocus
                                      className={`w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all border ${
                                        light
                                          ? 'bg-stone-100/90 border-stone-200 text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20'
                                          : 'bg-stone-900/90 border-white/15 text-white placeholder:text-white/40 focus:bg-stone-900 focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/25'
                                      }`}
                                    />
                                  </div>

                                  <div>
                                    <label htmlFor="case-study-request-message" className="sr-only">
                                      Message
                                    </label>
                                    <textarea
                                      id="case-study-request-message"
                                      required
                                      rows={4}
                                      value={requestMessage}
                                      onChange={(e) => {
                                        setRequestMessage(e.target.value);
                                        if (requestError) setRequestError(null);
                                      }}
                                      placeholder="Message"
                                      className={`w-full rounded-2xl px-4 py-3 text-sm leading-relaxed outline-none transition-all border resize-none ${
                                        light
                                          ? 'bg-stone-100/90 border-stone-200 text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20'
                                          : 'bg-stone-900/90 border-white/15 text-white placeholder:text-white/40 focus:bg-stone-900 focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/25'
                                      }`}
                                    />
                                  </div>

                                  {requestError && (
                                    <p
                                      role="alert"
                                      className={`text-xs font-medium ${
                                        light ? 'text-rose-600' : 'text-rose-400'
                                      }`}
                                    >
                                      {requestError}
                                    </p>
                                  )}

                                  <button
                                    type="submit"
                                    disabled={isSubmittingRequest}
                                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 ${
                                      light
                                        ? 'bg-[#111111] hover:bg-black/85 text-white'
                                        : 'bg-white hover:bg-neutral-200 text-[#111111]'
                                    }`}
                                  >
                                    {isSubmittingRequest ? (
                                      <span>Sending...</span>
                                    ) : (
                                      <>
                                        <Send className="w-4 h-4" />
                                        <span>Send Message</span>
                                      </>
                                    )}
                                  </button>
                                </form>

                                <div className="mt-4 flex items-center gap-1.5 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      sounds.playTap();
                                      setRequestError(null);
                                      setIsRequestingPassword(false);
                                    }}
                                    className={`inline-flex items-center gap-1 font-semibold underline underline-offset-4 transition-colors cursor-pointer ${
                                      light
                                        ? 'text-stone-800 hover:text-[#0071e3]'
                                        : 'text-white/85 hover:text-white'
                                    }`}
                                  >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    <span>Back to password</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </div>
                ) : currentStudy.figmaUrl ? (
                  <div
                    className={`relative flex-1 min-h-0 w-full overflow-hidden case-study-iframe-container rounded-b-[24px] sm:rounded-b-[32px] p-0 m-0 border-0 shadow-none ${
                      light ? 'bg-stone-100' : 'bg-[#191715]'
                    }`}
                  >
                    {isIframeLoading && (
                      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center pointer-events-none">
                        <Loader2
                          className={`w-7 h-7 animate-spin ${
                            light ? 'text-stone-400' : 'text-stone-500'
                          }`}
                        />
                        <span
                          className={`text-xs font-mono tracking-wider uppercase ${
                            light ? 'text-stone-500' : 'text-stone-400'
                          }`}
                        >
                          Loading {currentStudy.typeLabel ?? 'case study'}...
                        </span>
                        {showEmbedFallback && (
                          <div className="pointer-events-auto mt-2 flex flex-col items-center gap-2.5">
                            <p
                              className={`text-xs sm:text-sm max-w-sm ${
                                light ? 'text-stone-600' : 'text-neutral-300'
                              }`}
                            >
                              Taking a while to load? Older iPads and browsers sometimes block embedded Figma prototypes.
                            </p>
                            <a
                              href={currentStudy.figmaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => sounds.playTap()}
                              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                                light
                                  ? 'bg-[#111111] hover:bg-black/85 text-white'
                                  : 'bg-white hover:bg-neutral-200 text-[#111111]'
                              }`}
                            >
                              <span>Open directly in Figma</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    <iframe
                      key={currentStudy.id}
                      src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(currentStudy.figmaUrl)}`}
                      title={`${currentStudy.title} Prototype`}
                      allowFullScreen
                      allow="fullscreen; clipboard-read; clipboard-write"
                      onLoad={() => {
                        setIsIframeLoading(false);
                        setShowEmbedFallback(false);
                      }}
                      className={`relative z-0 w-full h-full min-h-full border-0 outline-none shadow-none rounded-b-[24px] sm:rounded-b-[32px] transition-opacity duration-300 ${
                        isIframeLoading ? 'opacity-0' : 'opacity-100'
                      }`}
                      style={{
                        border: 'none',
                        outline: 'none',
                        boxShadow: 'none',
                      }}
                    />
                  </div>
                ) : (
            <>
              {/* Sticky Modal Navigation Tabs */}
              <div
                ref={tabsContainerRef}
                data-modal-scrollable="true"
                className={`sticky top-0 z-20 px-5 sm:px-8 pt-0 pb-0 flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar shrink-0 min-h-[40px] sm:min-h-[44px] h-[42px] sm:h-[46px] select-none transition-colors duration-200 border-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden touch-pan-x [overscroll-behavior-x:none] ${
                  light ? 'bg-white' : 'bg-white/[0.03]'
                }`}
              >
                {navTabs.map((tab) => {
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`cs-tab-${tab.id}`}
                      onClick={() => scrollToSection(tab.id)}
                      className={`relative h-full flex items-center py-1.5 px-1 text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap cursor-pointer shrink-0 border-0 bg-transparent ${
                        isSelected
                          ? light
                            ? 'text-stone-900 font-semibold'
                            : 'text-white font-semibold'
                          : light
                            ? 'text-stone-500 font-normal hover:text-stone-800'
                            : 'text-white/60 font-normal hover:text-white/90'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {isSelected && (
                        <motion.div
                          layoutId="caseStudyActiveTabUnderline"
                          className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                            light
                              ? 'bg-stone-900 shadow-[0_0_8px_rgba(0,0,0,0.25)]'
                              : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]'
                          }`}
                          style={{
                            backgroundColor: light ? '#0f172a' : '#ffffff'
                          }}
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Unified Single-Page Scrollable Content Body (With container borders, NO horizontal lines) */}
              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                data-modal-scrollable="true"
                className="flex-1 overflow-y-auto overscroll-contain case-study-scroll-container rounded-b-[24px] sm:rounded-b-[32px] px-6 sm:px-8 py-6 space-y-12 scroll-smooth"
                style={{
                  WebkitOverflowScrolling: 'touch',
                  touchAction: 'pan-y',
                  contain: 'paint',
                  isolation: 'isolate',
                }}
              >
                {/* SECTION 1: OVERVIEW & EXECUTIVE SUMMARY */}
                <section id="cs-section-overview" className="space-y-6 pt-2">
              <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${light ? 'text-sky-600' : 'text-sky-400'}`}>
                <Sparkles className="w-4 h-4" />
                <span>Executive Summary</span>
              </div>

              {/* Hero Showcase Image */}
              <div className={`relative rounded-2xl overflow-hidden aspect-video max-h-84 w-full group border ${light ? 'border-black/10' : 'border-white/15'}`}>
                {currentStudy.videoUrl ? (
                  <video
                    src={currentStudy.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                  />
                ) : (
                  <img
                    src={currentStudy.heroImage}
                    alt={currentStudy.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex items-end p-6">
                  <p className="text-sm sm:text-base font-medium text-white/95 max-w-2xl text-balance">
                    {currentStudy.subtitle}
                  </p>
                </div>
              </div>

              {/* Problem vs Solution Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`glass-thin p-5 rounded-2xl border ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.04] border-white/10'}`}>
                  <div className={`text-xs font-bold uppercase tracking-wider ${light ? 'text-rose-600' : 'text-rose-300'}`}>
                    The Challenge
                  </div>
                  <p className={`mt-2 text-sm leading-relaxed font-normal ${light ? 'text-stone-700' : 'text-white/80'}`}>
                    {currentStudy.problem}
                  </p>
                </div>

                <div className={`glass-thin p-5 rounded-2xl border ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.04] border-white/10'}`}>
                  <div className={`text-xs font-bold uppercase tracking-wider ${light ? 'text-emerald-700' : 'text-emerald-300'}`}>
                    The Architecture
                  </div>
                  <p className={`mt-2 text-sm leading-relaxed font-normal ${light ? 'text-stone-700' : 'text-white/80'}`}>
                    {currentStudy.solution}
                  </p>
                </div>
              </div>

              {/* Early UI Interface Explorations */}
              <div className="space-y-3">
                <h3 className={`text-base font-bold ${light ? 'text-stone-950' : 'text-white'}`}>
                  Interface Explorations & Ergonomic Studies
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {gallery.explorations.map((item, idx) => (
                    <div key={idx} className={`rounded-2xl overflow-hidden border group flex flex-col ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.03] border-white/10'}`}>
                      <div className={`aspect-[16/10] w-full overflow-hidden border-b ${light ? 'bg-stone-100 border-black/5' : 'bg-black/30 border-white/5'}`}>
                        <img
                          src={item.image}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div className={`text-sm font-semibold ${light ? 'text-stone-950' : 'text-white'}`}>{item.title}</div>
                        <div className={`text-xs mt-1 ${light ? 'text-stone-600' : 'text-white/60'}`}>{item.caption}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Research Insights */}
              <div className="space-y-3">
                <h3 className={`text-base font-bold ${light ? 'text-stone-950' : 'text-white'}`}>
                  Ergonomic & Usability Insights
                </h3>
                <div className="space-y-2.5">
                  {currentStudy.researchInsights.map((insight, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.04] border-white/10'}`}
                    >
                      <CheckCircle className={`w-4 h-4 shrink-0 mt-0.5 ${light ? 'text-sky-600' : 'text-sky-400'}`} />
                      <span className={`text-xs sm:text-sm leading-relaxed ${light ? 'text-stone-800' : 'text-white/85'}`}>
                        {insight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 2: PROCESS & DESIGN DECISIONS (No horizontal divider line) */}
            <section id="cs-section-process" className="space-y-6 pt-4">
              <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${light ? 'text-sky-600' : 'text-sky-400'}`}>
                <Layers className="w-4 h-4" />
                <span>Design Decisions & Workflows</span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {currentStudy.designDecisions.map((decision, idx) => (
                  <div
                    key={idx}
                    className={`glass-thin p-5 rounded-2xl border space-y-2 ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.04] border-white/10'}`}
                  >
                    <div className={`flex items-center gap-2 text-sm font-bold ${light ? 'text-stone-950' : 'text-white'}`}>
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${light ? 'bg-stone-900 text-white' : 'bg-white/20 text-white'}`}>
                        {idx + 1}
                      </span>
                      <span>{decision.title}</span>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed pl-7 ${light ? 'text-stone-700' : 'text-white/80'}`}>
                      {decision.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Interactive Screen Switcher with High-Res UI Mockup */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className={`text-base font-bold ${light ? 'text-stone-950' : 'text-white'}`}>
                    Key Interaction Workflows & UI Prototype Screens
                  </h3>
                  <span className={`text-xs font-mono ${light ? 'text-stone-500' : 'text-white/50'}`}>
                    Screen {activeScreenIndex + 1} of {currentStudy.prototypeScreens.length}
                  </span>
                </div>

                {/* Workflow Screen Selector Pills */}
                <div className="flex gap-2 pb-1 overflow-x-auto">
                  {currentStudy.prototypeScreens.map((screen, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        sounds.playTap();
                        setActiveScreenIndex(idx);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                        activeScreenIndex === idx
                          ? light
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-sky-500/25 text-sky-200 border-sky-400/40'
                          : light
                            ? 'bg-white/95 text-stone-800 hover:bg-white border-black/10 shadow-xs'
                            : 'bg-white/12 text-white hover:bg-white/20 border-white/15'
                      }`}
                    >
                      {screen.name}
                    </button>
                  ))}
                </div>

                {/* Rich UI Mockup Display for Active Screen */}
                <div className={`relative rounded-2xl overflow-hidden aspect-[16/9] max-h-80 w-full group border ${light ? 'bg-stone-100 border-black/10' : 'bg-black/40 border-white/15'}`}>
                  <img
                    src={currentScreenImage}
                    alt={currentStudy.prototypeScreens[activeScreenIndex]?.name || 'UI Workflow'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent flex items-end p-5 sm:p-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-white">
                          {currentStudy.prototypeScreens[activeScreenIndex].name}
                        </span>
                        <span className="text-[11px] text-sky-300 font-mono bg-sky-500/20 px-2 py-0.5 rounded-md border border-sky-400/30">
                          {currentStudy.prototypeScreens[activeScreenIndex].tag}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-white/85 mt-1.5 max-w-2xl leading-relaxed">
                        {currentStudy.prototypeScreens[activeScreenIndex].caption}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3: SYSTEM SPECIFICATIONS (No horizontal divider line) */}
            <section id="cs-section-tokens" className="space-y-6 pt-4">
              <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${light ? 'text-emerald-700' : 'text-emerald-400'}`}>
                <SlidersHorizontal className="w-4 h-4" />
                <span>System Specifications & Tokens</span>
              </div>

              {/* Design System UI Specimen Preview Image */}
              <div className={`rounded-2xl overflow-hidden aspect-[21/9] max-h-52 w-full relative group border ${light ? 'bg-stone-100 border-black/10' : 'bg-black/40 border-white/15'}`}>
                <img
                  src={gallery.systemSpecImage}
                  alt="Design System Specimen"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex items-end p-5">
                  <div className="text-xs font-mono text-emerald-300">
                    Design Tokens, Radial Ratios & Component Elevation Spec Sheet
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.04] border-white/10'}`}>
                <div className={`flex items-center gap-2 text-sm font-bold mb-2 ${light ? 'text-stone-950' : 'text-white'}`}>
                  <ShieldCheck className={`w-4 h-4 ${light ? 'text-emerald-600' : 'text-emerald-400'}`} />
                  <span>Technical Architecture & Token Rationale</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${light ? 'text-stone-700' : 'text-white/75'}`}>
                  Engineered to align directly with visionOS spatial guidelines, sub-pixel rendering tolerances, and WCAG AA contrast standards.
                </p>
              </div>

              <div className="space-y-2.5">
                {currentStudy.systemSpecs.map((spec, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border gap-1 ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.03] border-white/10'}`}
                  >
                    <span className={`text-xs font-semibold ${light ? 'text-stone-600' : 'text-white/60'}`}>
                      {spec.key}
                    </span>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-md border self-start sm:self-auto ${light ? 'text-stone-900 bg-white border-black/10' : 'text-white/90 bg-white/10 border-white/10'}`}>
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 4: METRICS & IMPACT (No horizontal divider line) */}
            <section id="cs-section-metrics" className="space-y-6 pt-4 pb-6">
              <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${light ? 'text-indigo-600' : 'text-indigo-400'}`}>
                <BarChart3 className="w-4 h-4" />
                <span>Impact & Results</span>
              </div>

              {/* Production Telemetry Dashboard UI Preview */}
              <div className={`rounded-2xl overflow-hidden aspect-[21/9] max-h-52 w-full relative group border ${light ? 'bg-stone-100 border-black/10' : 'bg-black/40 border-white/15'}`}>
                <img
                  src={gallery.impactImage}
                  alt="Production Telemetry Dashboard"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex items-end p-5">
                  <div className="text-xs font-mono text-indigo-300">
                    Production Analytics: Squad Velocity, Adoption Rate & Gaze Accuracy
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {currentStudy.metrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className={`glass-thin p-5 rounded-2xl border ${light ? 'bg-stone-50 border-black/10' : 'bg-white/[0.04] border-white/15'}`}
                  >
                    <div className={`text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${light ? 'text-stone-950' : 'text-white'}`}>
                      {metric.value}
                    </div>
                    <div className={`text-xs sm:text-sm font-semibold mt-1 ${light ? 'text-stone-900' : 'text-white/90'}`}>
                      {metric.label}
                    </div>
                    <div className={`text-xs mt-1 leading-snug ${light ? 'text-stone-600' : 'text-white/60'}`}>
                      {metric.subtext}
                    </div>
                  </div>
                ))}
              </div>

              <div className={`p-5 rounded-2xl border ${light ? 'bg-emerald-50 border-emerald-200' : 'bg-emerald-500/[0.08] border-emerald-500/25'}`}>
                <h4 className={`text-sm font-bold ${light ? 'text-emerald-900' : 'text-emerald-300'}`}>
                  Business & Architectural Longevity
                </h4>
                <p className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${light ? 'text-stone-700' : 'text-white/80'}`}>
                  The token architecture and ergonomic guidelines established in {currentStudy.title} now serve as the baseline foundation for production shipping across 3 multi-platform core squads.
                </p>
              </div>
            </section>
          </div>
        </>
      )}
    </motion.div>

    {/* Floating Tooltip below cursor on Prev/Next hover */}
    <AnimatePresence>
      {hoveredNavTooltip && (
        <motion.div
          initial={{ opacity: 0, y: -4, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -2, scale: 0.95 }}
          transition={{ duration: 0.12 }}
          className={`fixed pointer-events-none z-[99999] px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium tracking-tight shadow-lg backdrop-blur-md whitespace-nowrap select-none force-white keep-white text-white ${
            light
              ? 'bg-black/80 shadow-stone-950/25 border border-black/10'
              : 'bg-black/75 border border-white/15 shadow-black/50'
          }`}
          style={{
            color: '#ffffff',
            left:
              typeof window !== 'undefined'
                ? Math.min(Math.max(70, hoveredNavTooltip.x), window.innerWidth - 70)
                : hoveredNavTooltip.x,
            top: hoveredNavTooltip.y + 20,
            transform: 'translateX(-50%)'
          }}
        >
          {hoveredNavTooltip.text}
        </motion.div>
      )}
    </AnimatePresence>
  </div>
        )}
      </AnimatePresence>,
      document.body
    )
  : null;
};
