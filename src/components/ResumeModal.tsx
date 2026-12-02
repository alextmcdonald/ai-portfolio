import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Loader2 } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightMode?: boolean;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  isLightMode = false
}) => {
  const light = isLightMode || (typeof document !== 'undefined' && document.documentElement.classList.contains('light-mode'));
  const [isIframeLoading, setIsIframeLoading] = useState(true);

  React.useEffect(() => {
    if (isOpen) {
      setIsIframeLoading(true);
    }
  }, [isOpen]);

  // Close modal when Esc key is pressed
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sounds.playTap();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resumePdfPath = '/assets/Alex%20McDonald%20Product%20Designer%20Resume%20ATS.pdf';

  const handleDownloadResume = () => {
    sounds.playSuccess();
    const link = document.createElement('a');
    link.href = resumePdfPath;
    link.download = 'Alex McDonald Product Designer Resume ATS.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return typeof document !== 'undefined'
    ? createPortal(
        <AnimatePresence>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-6 overflow-hidden overscroll-none">
            {/* Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                sounds.playTap();
                onClose();
              }}
              className={`fixed inset-0 backdrop-blur-xl overscroll-none touch-none ${
                light ? 'bg-black/45' : 'bg-black/85'
              }`}
            />

            {/* Modal Window Container (No border or shadow on the PDF viewer container per user request) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className={`relative w-full max-w-5xl h-[92vh] sm:h-[90vh] rounded-[24px] sm:rounded-[32px] flex flex-col overflow-hidden z-10 my-auto backdrop-blur-2xl transition-colors duration-200 border-0 shadow-none ${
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
              {/* Header */}
              <div className={`flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 border-b border-0 border-b-transparent shrink-0 select-none ${
                light ? 'bg-white text-stone-950 border-b border-black/[0.06]' : 'bg-stone-900 text-white'
              }`}>
                <div>
                  <h2 className={`text-[24px] sm:text-[28px] font-medium tracking-tight leading-tight ${
                    light ? 'text-stone-950' : 'text-white'
                  }`}>
                    Alex McDonald&apos;s Resume
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadResume}
                    className={`h-9 px-4 rounded-full flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-all active:scale-95 shadow-none border-0 cursor-pointer ${
                      light
                        ? 'bg-[#111111] hover:bg-black/85 text-white'
                        : 'bg-white hover:bg-neutral-200 text-[#111111]'
                    }`}
                    title="Download resume"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>

                  <button
                    onClick={() => {
                      sounds.playTap();
                      onClose();
                    }}
                    aria-label="Close resume modal"
                    title="Close resume modal"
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

              {/* PDF Viewer Body (No border, no shadow) */}
              <div
                className={`relative flex-1 w-full h-full overflow-auto p-0 m-0 border-0 shadow-none ${
                  light ? 'bg-stone-100' : 'bg-stone-900'
                }`}
                style={{
                  WebkitOverflowScrolling: 'touch',
                  touchAction: 'auto',
                }}
              >
                {/* Loading Spinner Indicator */}
                {isIframeLoading && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 transition-opacity duration-300">
                    <Loader2 className={`w-7 h-7 animate-spin ${
                      light ? 'text-stone-400' : 'text-stone-500'
                    }`} />
                    <span className={`text-xs font-mono tracking-wider uppercase ${
                      light ? 'text-stone-400' : 'text-stone-500'
                    }`}>
                      Loading resume...
                    </span>
                  </div>
                )}

                <iframe
                  src={`${resumePdfPath}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
                  title="Alex McDonald Product Designer Resume"
                  onLoad={() => setIsIframeLoading(false)}
                  className={`w-full h-full min-h-full border-0 outline-none shadow-none transition-opacity duration-300 ${
                    isIframeLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                  style={{
                    border: 'none',
                    outline: 'none',
                    boxShadow: 'none',
                    touchAction: 'auto',
                  }}
                />
              </div>
            </motion.div>
          </div>
        </AnimatePresence>,
        document.body
      )
    : null;
};
