import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { submitContactMessage } from '../lib/api.js';

const INITIAL_FORM = { name: '', email: '', subject: '', message: '' };

export default function ContactSection() {
  const { portfolio, backendConnected } = usePortfolio();
  const social = portfolio?.social || {};

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null); // { type: 'success' | 'error', text: string }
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
      // Fallback ignored
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState(null);

    if (!validate()) return;

    if (!backendConnected) {
      setSubmitState({
        type: 'error',
        text: 'Backend API is not connected right now, so form delivery is disabled. Please email directly using the email address on the left.',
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
        text: res.message || 'Thank you! Your message has been received and stored securely.',
      });
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (err) {
      setSubmitState({
        type: 'error',
        text:
          err.message ||
          'Unable to reach the contact backend. Please try emailing directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-10 flex items-center gap-3">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
              background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            <Mail className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
              07 // Contact
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Let&apos;s Build Something Meaningful
            </h2>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="space-y-4 lg:col-span-5">
            <div className="surface-card rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Direct Channels
              </h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Open to AI/ML internships, software engineering roles, hackathon collaborations, and research discussions.
              </p>

              <div className="mt-6 space-y-3">
                {social.email && (
                  <div
                    className="flex items-center justify-between gap-2 rounded-xl border p-3.5"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <a
                      href={`mailto:${social.email}`}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <Mail className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-secondary)' }}>
                          Email
                        </p>
                        <p className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                          {social.email}
                        </p>
                      </div>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="rounded-lg border px-2.5 py-1.5 text-xs transition-colors hover:bg-white/[0.06]"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                )}

                {social.linkedin && (
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border p-3.5 transition-colors hover:bg-white/[0.03]"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <Linkedin className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-secondary)' }}>
                        LinkedIn
                      </p>
                      <p className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {social.linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                      </p>
                    </div>
                  </a>
                )}

                {social.github && (
                  <a
                    href={social.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border p-3.5 transition-colors hover:bg-white/[0.03]"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <Github className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-secondary)' }}>
                        GitHub
                      </p>
                      <p className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {social.github.replace(/^https?:\/\/(www\.)?/, '')}
                      </p>
                    </div>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Validated Contact Form */}
          <div className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Send a Message
              </h3>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: backendConnected ? '#34d399' : '#fbbf24',
                }}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    backendConnected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {backendConnected ? 'Backend Connected' : 'Backend Offline'}
              </span>
            </div>

            {!backendConnected && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  The contact API server is currently offline. Form submissions are not faked—please start the backend server or reach out directly via{' '}
                  <a href={`mailto:${social.email}`} className="underline">
                    {social.email}
                  </a>
                  .
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                    style={{
                      borderColor: errors.name ? '#f87171' : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                    style={{
                      borderColor: errors.email ? '#f87171' : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Internship opportunity, collaboration, or inquiry"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                  style={{
                    borderColor: errors.subject ? '#f87171' : 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                />
                {errors.subject && <p className="mt-1 text-xs text-rose-400">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share details about your project, role, or inquiry..."
                  className="w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
                  style={{
                    borderColor: errors.message ? '#f87171' : 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                />
                {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
              </div>

              {submitState && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                    submitState.type === 'success'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  {submitState.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{submitState.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 8px 24px var(--accent-glow)',
                }}
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
