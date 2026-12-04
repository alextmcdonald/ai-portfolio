import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MoreHorizontal,
  Send,
  Check,
  Copy,
  ArrowUpRight,
  FileText,
  ChevronDown
} from 'lucide-react';
import { DESIGNER_INFO } from '../data/portfolioData';
import { sounds } from '../utils/audio';
import { SocialIcon } from './SocialIcons';

const NAV_ITEMS = [
  { id: 'work', label: 'Work' },
  { id: 'resume', label: 'About' },
  { id: 'contact', label: 'Contact' }
] as const;

type NavId = (typeof NAV_ITEMS)[number]['id'];

interface ProfileHeaderProps {
  onOpenContact: () => void;
  onOpenResume: () => void;
  onScrollToSection: (sectionId: string) => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
  isLightMode: boolean;
  onToggleTheme: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  onOpenContact,
  onOpenResume,
  onScrollToSection,
  onCopyEmail,
  emailCopied,
  isLightMode,
  onToggleTheme
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [activeMobileNavId, setActiveMobileNavId] = useState<NavId>('work');
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [pillRect, setPillRect] = useState<{ left: number; width: number } | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const navBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeMobileNav = NAV_ITEMS.find((item) => item.id === activeMobileNavId) ?? NAV_ITEMS[0];
  const otherMobileNavItems = NAV_ITEMS.filter((item) => item.id !== activeMobileNavId);

  const handleNavHover = (id: string) => {
    setHoveredNavId(id);
    const btn = navBtnRefs.current[id];
    if (btn) {
      setPillRect({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
  };

  const handleNavLeave = () => {
    setHoveredNavId(null);
    setPillRect(null);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (isMenuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setIsMenuOpen(false);
      }
      if (isMobileNavOpen && mobileNavRef.current && !mobileNavRef.current.contains(target)) {
        setIsMobileNavOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        setIsMobileNavOpen(false);
      }
    };

    if (isMenuOpen || isMobileNavOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen, isMobileNavOpen]);

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14 sm:h-16 pl-4 sm:pl-7 pr-[18px] grid grid-cols-[1fr_auto_1fr] items-center gap-3 select-none">
      {/* Progressive Top Gradient Blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-20 sm:h-24"
      >
        <div className="absolute inset-0 backdrop-blur-xl [mask-image:linear-gradient(to_bottom,black_28%,rgba(0,0,0,0.6)_62%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_28%,rgba(0,0,0,0.6)_62%,transparent_100%)]" />
        <div
          className={`absolute inset-0 bg-gradient-to-b transition-colors duration-200 ${
            isLightMode
              ? 'from-white/85 via-white/45 to-transparent'
              : 'from-[#0A0A0A]/85 via-[#0A0A0A]/45 to-transparent'
          }`}
        />
      </div>

      {/* Left: Logo */}
      <div className="relative z-10 flex items-center justify-self-start min-w-0">
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            onScrollToSection('overview');
          }}
          aria-label="Alex McDonald — Back to top"
          className="group flex items-center cursor-pointer bg-transparent border-0 p-1 -ml-1 shrink-0"
        >
          <img
            src={isLightMode ? '/assets/icons/logo-black.svg' : '/assets/icons/logo-white.svg'}
            alt="Alex McDonald"
            className="h-[14px] w-auto object-contain rotate-1 opacity-80 group-hover:opacity-100 transition-opacity select-none"
            draggable={false}
          />
        </button>
      </div>

      {/* Center: Work, About, Contact Navigation Links */}
      <nav
        ref={mobileNavRef}
        aria-label="Primary navigation"
        onMouseLeave={handleNavLeave}
        className="relative z-10 flex items-center justify-self-center"
      >
        {/* Mobile Portrait Dropdown Trigger + Menu */}
        <div className="sm:hidden relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setIsMenuOpen(false);
              setIsMobileNavOpen((prev) => !prev);
            }}
            aria-expanded={isMobileNavOpen}
            aria-haspopup="menu"
            className={`relative flex items-center justify-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 cursor-pointer bg-transparent border-0 whitespace-nowrap ${
              isLightMode
                ? isMobileNavOpen
                  ? 'text-[#111111]'
                  : 'text-stone-500 hover:text-[#111111]'
                : isMobileNavOpen
                  ? 'text-white'
                  : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span>{activeMobileNav.label}</span>
            <ChevronDown
              className={`pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[-4px] w-3 h-3 transition-transform duration-150 ${
                isMobileNavOpen ? 'rotate-180' : ''
              } ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {isMobileNavOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 2, scale: 0.96 }}
                transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute left-1/2 -translate-x-1/2 top-full mt-3 z-50 min-w-[116px] p-1.5 rounded-2xl backdrop-blur-xl flex flex-col gap-0.5 ${
                  isLightMode
                    ? 'bg-white/75 shadow-[0_18px_48px_rgba(0,0,0,0.09)] text-[#111111]'
                    : 'bg-[#141414]/75 shadow-[0_18px_48px_rgba(0,0,0,0.65)] text-neutral-100'
                }`}
              >
                {otherMobileNavItems.map((nav) => (
                  <button
                    key={nav.id}
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setActiveMobileNavId(nav.id);
                      setIsMobileNavOpen(false);
                      onScrollToSection(nav.id);
                    }}
                    className={`w-full text-center px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer bg-transparent border-0 whitespace-nowrap ${
                      isLightMode
                        ? 'text-stone-600 hover:text-[#111111] hover:bg-black/[0.05]'
                        : 'text-neutral-300 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    {nav.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tablet & Desktop Horizontal Links */}
        <div className="hidden sm:flex items-center gap-2.5 relative">
          <AnimatePresence>
            {pillRect && (
              <motion.div
                key="header-nav-hover-pill"
                initial={{ opacity: 0, left: pillRect.left, width: pillRect.width, scale: 0.96 }}
                animate={{ opacity: 1, left: pillRect.left, width: pillRect.width, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  left: { type: 'spring', stiffness: 450, damping: 34 },
                  width: { type: 'spring', stiffness: 450, damping: 34 },
                  opacity: { duration: 0.14 },
                  scale: { duration: 0.14 }
                }}
                className={`pointer-events-none absolute inset-y-0 rounded-full z-0 ${
                  isLightMode ? 'bg-[#f5f5f5]' : 'bg-white/[0.08]'
                }`}
                aria-hidden="true"
              />
            )}
          </AnimatePresence>

          {NAV_ITEMS.map((nav) => {
            const isHovered = hoveredNavId === nav.id;
            return (
              <button
                key={nav.id}
                ref={(el) => {
                  navBtnRefs.current[nav.id] = el;
                }}
                type="button"
                onMouseEnter={() => handleNavHover(nav.id)}
                onFocus={() => handleNavHover(nav.id)}
                onBlur={handleNavLeave}
                onClick={() => {
                  sounds.playTap();
                  onScrollToSection(nav.id);
                }}
                className={`relative z-10 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 cursor-pointer bg-transparent border-0 whitespace-nowrap shrink-0 ${
                  isLightMode
                    ? isHovered
                      ? 'text-[#111111]'
                      : 'text-stone-500 hover:text-[#111111]'
                    : isHovered
                      ? 'text-white'
                      : 'text-neutral-400 hover:text-white'
                }`}
              >
                {nav.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Right: Theme Toggle + Minimal Ellipsis Menu */}
      <div className="relative z-10 justify-self-end flex items-center gap-1" ref={menuRef}>
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            onToggleTheme();
          }}
          title={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-label={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-pressed={!isLightMode}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer bg-transparent border-0 ${
            isLightMode
              ? 'text-stone-600 hover:text-[#111111] hover:bg-black/[0.04]'
              : 'text-neutral-400 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className={`w-4 h-4 transition-transform duration-200 ease-in-out ${
              isLightMode ? 'scale-x-100' : '-scale-x-100'
            }`}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2" />
            <path d="M12 2.5A9.5 9.5 0 0 0 12 21.5Z" fill="currentColor" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            setIsMobileNavOpen(false);
            setIsMenuOpen((prev) => !prev);
          }}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer bg-transparent border-0 ${
            isLightMode
              ? 'text-stone-500 hover:text-[#111111] hover:bg-black/[0.04]'
              : 'text-neutral-400 hover:text-white hover:bg-white/[0.08]'
          }`}
          title="Menu & Contact"
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
        >
          <MoreHorizontal className="w-5 h-5 stroke-[2]" />
        </button>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute right-0 top-11 z-50 w-72 p-3 rounded-2xl border space-y-2.5 ${
                isLightMode
                  ? 'bg-white border-black/10 shadow-[0_18px_48px_rgba(0,0,0,0.09)] text-[#111111]'
                  : 'bg-[#141414] border-white/12 shadow-[0_18px_48px_rgba(0,0,0,0.65)] text-neutral-100'
              }`}
            >
              {/* Actions */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setIsMenuOpen(false);
                    onOpenContact();
                  }}
                  className={`flex-1 py-2 px-3 rounded-full text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isLightMode
                      ? 'bg-[#111111] hover:bg-black/85 text-white'
                      : 'bg-white hover:bg-neutral-200 text-[#111111]'
                  }`}
                >
                  <Send className="w-3 h-3" />
                  <span>Message me</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setIsMenuOpen(false);
                    onOpenResume();
                  }}
                  className={`py-2 px-3 rounded-full border text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isLightMode
                      ? 'border-black/15 hover:border-black/35 text-[#111111] bg-[#FAFAF9]'
                      : 'border-white/15 hover:border-white/35 text-white bg-[#141414]'
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  <span>Resume</span>
                </button>
              </div>

              {/* Copyable Email */}
              <div
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
                  isLightMode
                    ? 'bg-stone-50 border-black/[0.06]'
                    : 'bg-neutral-900 border-white/[0.08]'
                }`}
              >
                <span
                  className={`text-xs font-mono truncate ${
                    isLightMode ? 'text-stone-700' : 'text-neutral-300'
                  }`}
                >
                  {DESIGNER_INFO.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playSuccess();
                    onCopyEmail();
                  }}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors flex items-center gap-1 shrink-0 cursor-pointer ${
                    isLightMode
                      ? 'bg-[#FAFAF9] border-black/15 hover:border-black/35 text-[#111111]'
                      : 'bg-[#141414] border-white/15 hover:border-white/40 text-white'
                  }`}
                >
                  {emailCopied ? (
                    <>
                      <Check className={`w-3 h-3 ${isLightMode ? 'text-emerald-600' : 'text-emerald-400'}`} />
                      <span className={isLightMode ? 'text-emerald-600' : 'text-emerald-400'}>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Social Links */}
              <div className={`divide-y ${isLightMode ? 'divide-black/[0.05]' : 'divide-white/[0.07]'}`}>
                {[
                  { name: 'LinkedIn', url: DESIGNER_INFO.socials.linkedin },
                  { name: 'Dribbble', url: DESIGNER_INFO.socials.dribbble },
                  { name: 'Behance', url: DESIGNER_INFO.socials.behance },
                  { name: 'GitHub', url: DESIGNER_INFO.socials.github },
                  { name: 'X / Twitter', url: DESIGNER_INFO.socials.twitter },
                  { name: 'On Design', url: DESIGNER_INFO.socials.ondesign }
                ].map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      sounds.playTap();
                      setIsMenuOpen(false);
                    }}
                    className={`flex items-center justify-between py-2 px-1 text-xs font-medium transition-colors group ${
                      isLightMode
                        ? 'text-stone-600 hover:text-[#111111]'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SocialIcon
                        name={social.name}
                        className={`w-3.5 h-3.5 fill-current shrink-0 transition-colors ${
                          isLightMode
                            ? 'text-stone-400 group-hover:text-[#111111]'
                            : 'text-neutral-500 group-hover:text-white'
                        }`}
                      />
                      <span className="truncate">{social.name}</span>
                    </div>
                    <ArrowUpRight
                      className={`w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ${
                        isLightMode
                          ? 'text-stone-400 group-hover:text-[#111111]'
                          : 'text-neutral-500 group-hover:text-white'
                      }`}
                    />
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
