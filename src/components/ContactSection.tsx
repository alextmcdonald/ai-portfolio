import React, { useState } from 'react';
import { Send, CheckCircle2, Copy, ArrowUpRight, X } from 'lucide-react';
import { DESIGNER_INFO } from '../data/portfolioData';
import { sounds } from '../utils/audio';
import { SocialIcon } from './SocialIcons';

interface ContactSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  isLightMode?: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  onCopyEmail,
  emailCopied,
  isLightMode = true
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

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
          message: message.trim()
        })
      });

      if (response.ok) {
        setIsSubmitting(false);
        setIsSubmitted(true);
        sounds.playSuccess();
        setName('');
        setEmail('');
        setMessage('');
      } else {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Failed to dispatch message');
      }
    } catch {
      setIsSubmitting(false);
      setSubmitError('Unable to send at this moment. Please email hi@alexmcdonald.site directly.');
    }
  };

  return (
    <div className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-24">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-12 sm:mb-14">
        <h2
          className={`text-2xl sm:text-4xl font-medium tracking-[-1.5px] ${
            isLightMode ? 'text-[#111111]' : 'text-white'
          }`}
        >
          Get in touch
        </h2>
        <span
          className={`text-xs font-mono rounded-md px-3 py-1.5 self-start sm:self-auto ${
            isLightMode
              ? 'text-emerald-700 bg-[#D2FFF9]'
              : 'text-white bg-[#0E3B35]'
          }`}
        >
          {DESIGNER_INFO.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
        {/* Left Column: Direct Email & Hairline Social Links */}
        <div className="lg:col-span-5 space-y-6">
          <div
            className={`flex items-center justify-between gap-3 pb-4 border-b ${
              isLightMode ? 'border-black/15' : 'border-white/15'
            }`}
          >
            <span
              className={`text-sm sm:text-base font-mono truncate ${
                isLightMode ? 'text-[#111111]' : 'text-neutral-100'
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
              className={`px-3.5 py-1.5 rounded-full border text-xs font-medium transition-colors shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                isLightMode
                  ? 'border-black/15 hover:border-black/35 text-[#111111] bg-[#FAFAF9]'
                  : 'border-white/15 hover:border-white/40 text-white bg-[#141414]'
              }`}
            >
              {emailCopied ? (
                <>
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isLightMode ? 'text-emerald-600' : 'text-emerald-400'}`} />
                  <span className={isLightMode ? 'text-emerald-600' : 'text-emerald-400'}>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div
            className={`divide-y border-b ${
              isLightMode
                ? 'divide-black/[0.08] border-black/[0.08]'
                : 'divide-white/[0.08] border-white/[0.08]'
            }`}
          >
            {[
              { name: 'LinkedIn', url: DESIGNER_INFO.socials.linkedin },
              { name: 'Dribbble', url: DESIGNER_INFO.socials.dribbble },
              { name: 'Behance', url: DESIGNER_INFO.socials.behance },
              { name: 'GitHub', url: DESIGNER_INFO.socials.github },
              { name: 'X / Twitter', url: DESIGNER_INFO.socials.twitter },
              { name: 'On Design', url: DESIGNER_INFO.socials.ondesign }
            ].map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sounds.playTap()}
                className={`flex items-center justify-between py-3.5 text-sm font-normal transition-colors group ${
                  isLightMode
                    ? 'text-stone-600 hover:text-[#111111]'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SocialIcon
                    name={item.name}
                    className={`w-4 h-4 fill-current shrink-0 transition-colors ${
                      isLightMode
                        ? 'text-stone-400 group-hover:text-[#111111]'
                        : 'text-neutral-500 group-hover:text-white'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </div>
                <ArrowUpRight
                  className={`w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ${
                    isLightMode
                      ? 'text-stone-400 group-hover:text-[#111111]'
                      : 'text-neutral-500 group-hover:text-white'
                  }`}
                />
              </a>
            ))}
          </div>
        </div>

        {/* Right Column: Minimalist Message Form */}
        <div className="lg:col-span-7 flex flex-col">
          <p
            className={`text-base sm:text-lg font-normal leading-relaxed tracking-[-0.33px] mb-6 ${
              isLightMode ? 'text-stone-600' : 'text-neutral-400'
            }`}
          >
            Have a 0-to-1 idea, ambitious project in mind, or just want to talk shop? Drop a note below and I&apos;ll respond within 24 hours.
          </p>

          {isSubmitted ? (
            <div
              className={`relative py-12 px-6 border rounded-2xl text-center space-y-3 ${
                isLightMode
                  ? 'border-black/10 bg-stone-50/60'
                  : 'border-white/12 bg-neutral-900/70'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setIsSubmitted(false);
                }}
                aria-label="Close success message"
                className={`absolute top-4 right-4 p-1.5 transition-colors cursor-pointer bg-transparent border-0 ${
                  isLightMode ? 'text-stone-400 hover:text-[#111111]' : 'text-neutral-500 hover:text-white'
                }`}
              >
                <X className="w-4.5 h-4.5" />
              </button>

              <div className={`flex items-center justify-center mx-auto ${isLightMode ? 'text-emerald-600' : 'text-emerald-400'}`}>
                <CheckCircle2 className="w-10 h-10 stroke-[1.5]" />
              </div>
              <h4 className={`text-xl font-medium ${isLightMode ? 'text-[#111111]' : 'text-white'}`}>Message sent</h4>
              <p className={`text-sm sm:text-base max-w-md mx-auto ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}>
                Thanks for reaching out. Your message has been successfully delivered. Talk soon!
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className={`block text-xs font-mono mb-1.5 ${
                        isLightMode ? 'text-stone-400' : 'text-neutral-500'
                      }`}
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={`w-full py-2 bg-transparent border-0 border-b text-sm sm:text-base focus:outline-none transition-colors ${
                        isLightMode
                          ? 'border-black/15 focus:border-[#111111] text-[#111111] placeholder:text-stone-300'
                          : 'border-white/15 focus:border-white text-white placeholder:text-neutral-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className={`block text-xs font-mono mb-1.5 ${
                        isLightMode ? 'text-stone-400' : 'text-neutral-500'
                      }`}
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className={`w-full py-2 bg-transparent border-0 border-b text-sm sm:text-base focus:outline-none transition-colors ${
                        isLightMode
                          ? 'border-black/15 focus:border-[#111111] text-[#111111] placeholder:text-stone-300'
                          : 'border-white/15 focus:border-white text-white placeholder:text-neutral-600'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className={`block text-xs font-mono mb-1.5 ${
                      isLightMode ? 'text-stone-400' : 'text-neutral-500'
                    }`}
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me a little about what you're building..."
                    className={`w-full py-2 bg-transparent border-0 border-b text-sm sm:text-base focus:outline-none resize-none transition-colors ${
                      isLightMode
                        ? 'border-black/15 focus:border-[#111111] text-[#111111] placeholder:text-stone-300'
                        : 'border-white/15 focus:border-white text-white placeholder:text-neutral-600'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-3">
                {submitError && (
                  <p className={`text-xs font-medium ${isLightMode ? 'text-rose-600' : 'text-rose-400'}`}>
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-7 py-3.5 rounded-full text-sm font-medium transition-all active:scale-97 inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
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
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
