import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, CheckCircle2 } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
  isLightMode?: boolean;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  isLightMode = true
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !note.trim()) return;

    sounds.playTap();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('https://formspree.io/f/mbgdawzg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: note.trim()
        })
      });

      if (response.ok) {
        setIsSubmitting(false);
        setSent(true);
        sounds.playSuccess();
        setName('');
        setEmail('');
        setNote('');
      } else {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Failed to send message');
      }
    } catch {
      setIsSubmitting(false);
      setSubmitError('Unable to send right now. Please email hi@alexmcdonald.site directly.');
    }
  };

  return typeof document !== 'undefined'
    ? createPortal(
        <AnimatePresence>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => {
                sounds.playTap();
                onClose();
              }}
              className={`fixed inset-0 backdrop-blur-xl overscroll-none touch-none ${
                isLightMode ? 'bg-black/45' : 'bg-black/80'
              }`}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className={`relative w-full max-w-lg rounded-3xl border overflow-hidden z-10 my-auto p-6 sm:p-8 ${
                isLightMode
                  ? 'bg-white text-[#111111] border-black/10 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.18)]'
                  : 'bg-[#141414] text-white border-white/12 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.75)]'
              }`}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className={`text-2xl font-medium tracking-tight ${isLightMode ? 'text-[#111111]' : 'text-white'}`}>
                  Message me
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    onClose();
                  }}
                  aria-label="Close message window"
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                    isLightMode
                      ? 'border-black/15 hover:border-black/35 text-stone-700 hover:text-[#111111] bg-[#FAFAF9]'
                      : 'border-white/15 hover:border-white/40 text-neutral-300 hover:text-white bg-[#141414]'
                  }`}
                >
                  <X className="w-4 h-4 stroke-[2]" />
                </button>
              </div>

              {sent ? (
                <div className="py-10 text-center space-y-3">
                  <div className={`flex items-center justify-center mx-auto ${isLightMode ? 'text-emerald-600' : 'text-emerald-400'}`}>
                    <CheckCircle2 className="w-11 h-11 stroke-[1.5]" />
                  </div>
                  <h3 className={`text-xl font-medium ${isLightMode ? 'text-[#111111]' : 'text-white'}`}>Message sent!</h3>
                  <p className={`text-sm sm:text-base max-w-md mx-auto ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}>
                    Thanks for reaching out. Your message has been successfully delivered. Talk soon!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <p className={`text-sm sm:text-base leading-relaxed tracking-[-0.33px] ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}>
                    Have a 0-to-1 idea, ambitious project in mind, or just want to talk shop? Drop a note below and I&apos;ll respond within 24 hours.
                  </p>

                  <div>
                    <label htmlFor="modal-name" className={`block text-xs font-mono mb-1.5 ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}>
                      Name
                    </label>
                    <input
                      id="modal-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={`w-full py-2.5 bg-transparent border-0 border-b text-sm sm:text-base focus:outline-none transition-colors ${
                        isLightMode
                          ? 'border-black/15 focus:border-[#111111] text-[#111111] placeholder:text-stone-300'
                          : 'border-white/15 focus:border-white text-white placeholder:text-neutral-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="modal-email" className={`block text-xs font-mono mb-1.5 ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}>
                      Email
                    </label>
                    <input
                      id="modal-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className={`w-full py-2.5 bg-transparent border-0 border-b text-sm sm:text-base focus:outline-none transition-colors ${
                        isLightMode
                          ? 'border-black/15 focus:border-[#111111] text-[#111111] placeholder:text-stone-300'
                          : 'border-white/15 focus:border-white text-white placeholder:text-neutral-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="modal-note" className={`block text-xs font-mono mb-1.5 ${isLightMode ? 'text-stone-400' : 'text-neutral-500'}`}>
                      Message
                    </label>
                    <textarea
                      id="modal-note"
                      required
                      rows={4}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Tell me a little about what you're building..."
                      className={`w-full py-2.5 bg-transparent border-0 border-b text-sm sm:text-base focus:outline-none resize-none transition-colors ${
                        isLightMode
                          ? 'border-black/15 focus:border-[#111111] text-[#111111] placeholder:text-stone-300'
                          : 'border-white/15 focus:border-white text-white placeholder:text-neutral-600'
                      }`}
                    />
                  </div>

                  {submitError && (
                    <p className={`text-xs font-medium ${isLightMode ? 'text-rose-600' : 'text-rose-400'}`}>
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3.5 rounded-full text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                      isLightMode
                        ? 'bg-[#111111] hover:bg-black/85 text-white'
                        : 'bg-white hover:bg-neutral-200 text-[#111111]'
                    }`}
                  >
                    {isSubmitting ? (
                      <span>Sending message...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </AnimatePresence>,
        document.body
      )
    : null;
};
