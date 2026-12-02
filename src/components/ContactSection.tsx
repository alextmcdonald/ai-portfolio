import React, { useState } from 'react';
import { Send, CheckCircle2, Copy, ArrowUpRight, X } from 'lucide-react';
import { DESIGNER_INFO } from '../data/portfolioData';
import { sounds } from '../utils/audio';
import { SocialIcon } from './SocialIcons';

interface ContactSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  onCopyEmail,
  emailCopied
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
    <div className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-16">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-12 sm:mb-14">
        <h2 className="text-2xl sm:text-4xl font-normal tracking-[-0.03em] text-[#111111]">
          Get in touch
        </h2>
        <span className="text-xs font-mono text-emerald-700 bg-[#CEFFF2] rounded-md px-2.5 py-1 self-start sm:self-auto">
          {DESIGNER_INFO.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
        {/* Left Column: Direct Email & Hairline Social Links */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-black/15">
            <span className="text-sm sm:text-base font-mono text-[#111111] truncate">
              {DESIGNER_INFO.email}
            </span>
            <button
              type="button"
              onClick={() => {
                sounds.playSuccess();
                onCopyEmail();
              }}
              className="px-3.5 py-1.5 rounded-full border border-black/15 hover:border-black/35 text-xs font-medium text-[#111111] transition-colors shrink-0 inline-flex items-center gap-1.5 cursor-pointer bg-white"
            >
              {emailCopied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="divide-y divide-black/[0.08] border-b border-black/[0.08]">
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
                className="flex items-center justify-between py-3.5 text-sm font-normal text-stone-600 hover:text-[#111111] transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SocialIcon name={item.name} className="w-4 h-4 fill-current shrink-0 text-stone-400 group-hover:text-[#111111] transition-colors" />
                  <span className="truncate">{item.name}</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Right Column: Minimalist Message Form */}
        <div className="lg:col-span-7 flex flex-col">
          <p className="text-base sm:text-lg text-stone-600 font-normal leading-relaxed mb-6">
            Have a 0-to-1 idea, ambitious project in mind, or just want to talk shop? Drop a note below and I&apos;ll respond ASAP.
          </p>

          {isSubmitted ? (
            <div className="relative py-12 px-6 border border-black/10 rounded-2xl text-center space-y-3 bg-stone-50/60">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setIsSubmitted(false);
                }}
                aria-label="Close success message"
                className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-[#111111] transition-colors cursor-pointer bg-transparent border-0"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              <div className="flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-10 h-10 stroke-[1.5]" />
              </div>
              <h4 className="text-xl font-medium text-[#111111]">Message sent</h4>
              <p className="text-sm sm:text-base text-stone-600 max-w-md mx-auto">
                Thanks for reaching out. Your message has been successfully delivered. Talk soon!
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono text-stone-400 mb-1.5">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full py-2 bg-transparent border-0 border-b border-black/15 focus:border-[#111111] text-sm sm:text-base text-[#111111] placeholder:text-stone-300 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-mono text-stone-400 mb-1.5">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full py-2 bg-transparent border-0 border-b border-black/15 focus:border-[#111111] text-sm sm:text-base text-[#111111] placeholder:text-stone-300 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono text-stone-400 mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me a little about what you're building..."
                    className="w-full py-2 bg-transparent border-0 border-b border-black/15 focus:border-[#111111] text-sm sm:text-base text-[#111111] placeholder:text-stone-300 focus:outline-none resize-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {submitError && (
                  <p className="text-xs text-rose-600 font-medium">{submitError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-3.5 rounded-full bg-[#111111] hover:bg-black/85 active:scale-97 text-white text-sm font-medium transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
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
