import { useEffect } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { resolveAssetUrl } from '../lib/api.js';

export default function MediaPreviewModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const rawUrl = item.url || '';
  const url = resolveAssetUrl(rawUrl);
  const isPdf =
    item.type === 'application/pdf' ||
    rawUrl.toLowerCase().endsWith('.pdf') ||
    rawUrl.startsWith('data:application/pdf');

  const downloadHref = rawUrl.startsWith('/uploads/') ? `${url}?download=1` : url;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title || 'Media Preview'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="surface-card relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <FileText className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
            <div className="truncate">
              <h3 className="truncate font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {item.title}
              </h3>
              {item.subtitle && (
                <p className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {item.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {url && (
              <a
                href={downloadHref}
                download={item.fileName || undefined}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            )}
            {url && !url.startsWith('data:') && (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg border p-1.5 transition-colors hover:bg-white/[0.06]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-black/30 p-4">
          {isPdf ? (
            <iframe
              src={url}
              title={item.title || 'PDF Preview'}
              className="h-[72vh] w-full rounded-xl border bg-white"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          ) : (
            <img
              src={url}
              alt={item.title || 'Preview'}
              className="mx-auto max-h-[72vh] rounded-xl object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}
