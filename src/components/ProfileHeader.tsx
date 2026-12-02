import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MoreHorizontal,
  Send,
  Check,
  Copy,
  ArrowUpRight,
  FileText
} from 'lucide-react';
import { DESIGNER_INFO } from '../data/portfolioData';
import { sounds } from '../utils/audio';
import { SocialIcon } from './SocialIcons';

interface ProfileHeaderProps {
  onOpenContact: () => void;
  onOpenResume: () => void;
  onScrollToSection: (sectionId: string) => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  onOpenContact,
  onOpenResume,
  onScrollToSection,
  onCopyEmail,
  emailCopied
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14 sm:h-16 px-4 sm:px-7 bg-white/88 backdrop-blur-md grid grid-cols-[1fr_auto_1fr] items-center gap-3 select-none">
      {/* Left: Logo */}
      <div className="flex items-center justify-self-start min-w-0">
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
            src="/assets/icons/logo-black.svg"
            alt="Alex McDonald"
            className="h-[15px] w-auto object-contain opacity-80 group-hover:opacity-100 transition-opacity select-none"
            draggable={false}
          />
        </button>
      </div>

      {/* Center: Work, About, Contact Navigation Links */}
      <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-7 justify-self-center">
        {[
          { id: 'work', label: 'Work' },
          { id: 'resume', label: 'About' },
          { id: 'contact', label: 'Contact' }
        ].map((nav) => (
          <button
            key={nav.id}
            type="button"
            onClick={() => {
              sounds.playTap();
              onScrollToSection(nav.id);
            }}
            className="text-xs sm:text-sm font-medium text-stone-500 hover:text-[#111111] hover:underline underline-offset-4 transition-colors cursor-pointer bg-transparent border-0 whitespace-nowrap shrink-0 py-1"
          >
            {nav.label}
          </button>
        ))}
      </nav>

      {/* Right: Minimal Ellipsis Menu */}
      <div className="relative justify-self-end" ref={menuRef}>
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            setIsMenuOpen((prev) => !prev);
          }}
          className="w-9 h-9 rounded-full flex items-center justify-center text-stone-500 hover:text-[#111111] hover:bg-black/[0.04] transition-colors cursor-pointer bg-transparent border-0"
          title="Menu & Contact"
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
        >
          <MoreHorizontal className="w-4.5 h-4.5 stroke-[2]" />
        </button>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-11 z-50 w-72 p-3 rounded-2xl bg-white border border-black/10 shadow-[0_18px_48px_rgba(0,0,0,0.09)] space-y-2.5 text-[#111111]"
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
                  className="flex-1 py-2 px-3 rounded-full bg-[#111111] hover:bg-black/85 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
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
                  className="py-2 px-3 rounded-full border border-black/15 hover:border-black/35 text-[#111111] text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <FileText className="w-3 h-3" />
                  <span>Resume</span>
                </button>
              </div>

              {/* Copyable Email */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-stone-50 border border-black/[0.06]">
                <span className="text-xs font-mono text-stone-700 truncate">
                  {DESIGNER_INFO.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playSuccess();
                    onCopyEmail();
                  }}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white border border-black/10 hover:border-black/25 text-stone-800 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-600">Copied</span>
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
              <div className="divide-y divide-black/[0.05]">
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
                    className="flex items-center justify-between py-2 px-1 text-xs font-medium text-stone-600 hover:text-[#111111] transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SocialIcon name={social.name} className="w-3.5 h-3.5 fill-current shrink-0 text-stone-400 group-hover:text-[#111111] transition-colors" />
                      <span className="truncate">{social.name}</span>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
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
