import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, ArrowUpRight, Check, CheckCircle2, Copy } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { submitContactMessage } from '../lib/api.js';

const INITIAL_FORM = { name: '', email: '', subject: '', message: '' };

export default function ContactSection() {
  const { portfolio, backendConnected } = usePortfolio();
  const social = portfolio?.social || {};

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null);
  const [copied, setCopied] = useState(false);

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 3) next.subject = 'Subject must be at least 3 characters.';
    if (form.message.trim().length < 10) next.message = 'Message must be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleCopyEmail = async () => {
    if (!social.email) return;
    try {
      await navigator.clipboard.writeText(social.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState(null);

    if (!validate()) return;

    if (!backendConnected) {
      setSubmitState({
        type: 'error',
        text: 'Backend API is disconnected, so form submission is paused. Please reach out directly via email.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmitState({
        type: 'success',
        text: res.message || 'Thank you! Your message has been delivered and recorded.',
      });
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (err) {
      setSubmitState({
        type: 'error',
        text: err.message || 'Unable to deliver your message right now. Please try emailing directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const customLinks = (social.customLinks || []).filter((l) => l.visible !== false && l.url);

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Contact Identity & Staggered Social Links */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
                08 / Contact
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold leading-[1.06] sm:text-5xl" style={{ color: 'var(--text-primary)' }}>
                Let&apos;s build something{' '}
                <span className="inline-block px-2" style={{ backgroundColor: 'var(--accent-coral)', color: '#17191C' }}>
                  meaningful.
                </span>
              </h2>
              <p className="mt-5 text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Interested in discussing AI &amp; ML ideas, hackathon collaborations, software engineering projects, or learning opportunities? Send a note directly.
              </p>
            </div>

            {/* Creatively Arranged Social Links */}
            <div className="mt-10 space-y-4">
              {social.email && (
                <div
                  className="flex items-center justify-between gap-3 border-[1.5px] border-[#17191C] p-4"
                  style={{ backgroundColor: 'var(--accent-lime)', color: '#17191C' }}
                >
                  <a href={`mailto:${social.email}`} className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold opacity-75">Email</p>
                    <p className="truncate font-display text-sm font-bold sm:text-base">{social.email}</p>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#17191C] bg-white hover:bg-[#17191C] hover:text-white"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                {social.github && (
                  <a
                    href={social.github}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link font-display text-base font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    GitHub <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {social.linkedin && (
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link font-display text-base font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    LinkedIn <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {social.website && (
                  <a
                    href={social.website}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link font-display text-base font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Website <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {social.x && (
                  <a
                    href={social.x}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link font-display text-base font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    X <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {customLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link font-display text-base font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {link.platform} <ArrowUpRight className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Paper-Crisp Validated Form */}
          <div
            className="border-[1.5px] border-[#17191C] p-6 sm:p-8 lg:col-span-7"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="mb-6 flex items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <h3 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Send a Message
              </h3>
              <span
                className="inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] font-medium"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: backendConnected ? 'var(--accent-mint)' : '#FEE2E2',
                  color: '#17191C',
                }}
              >
                <span className={`h-2 w-2 rounded-full ${backendConnected ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                {backendConnected ? 'API Connected' : 'API Offline'}
              </span>
            </div>

            {!backendConnected && (
              <div className="mb-5 flex items-start gap-2.5 border border-[#FF7657] bg-[#FF7657]/10 p-3.5 text-xs text-[#17191C]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E05336]" />
                <span>
                  The contact backend is currently unreachable, so form submissions are not faked. Please email directly at{' '}
                  <a href={`mailto:${social.email}`} className="font-semibold underline">
                    {social.email}
                  </a>
                  .
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full border-[1.5px] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                    style={{
                      borderColor: errors.name ? '#DC2626' : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full border-[1.5px] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                    style={{
                      borderColor: errors.email ? '#DC2626' : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Collaboration, project inquiry, or opportunity"
                  className="w-full border-[1.5px] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                  style={{
                    borderColor: errors.subject ? '#DC2626' : 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                  }}
                />
                {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write your message here..."
                  className="w-full resize-y border-[1.5px] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                  style={{
                    borderColor: errors.message ? '#DC2626' : 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                  }}
                />
                {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
              </div>

              {submitState && (
                <div
                  className={`flex items-start gap-2.5 border p-3.5 text-xs font-medium ${
                    submitState.type === 'success'
                      ? 'border-emerald-700 bg-[#DCEFE4] text-[#17191C]'
                      : 'border-rose-600 bg-rose-50 text-rose-800'
                  }`}
                >
                  {submitState.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <span>{submitState.text}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-studio-offset group inline-flex items-center gap-3 border-[1.5px] border-[#17191C] px-6 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
