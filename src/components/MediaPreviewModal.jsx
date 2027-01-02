import { useEffect, useState } from 'react';
import { ExternalLink, FileText, X, ZoomIn, ZoomOut } from 'lucide-react';
import { resolveAssetUrl } from '../lib/api.js';

export default function MediaPreviewModal({ item, onClose }) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title || 'Certificate Viewer'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border-[1.5px] border-[#17191C] shadow-2xl"
        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#17191C] bg-[var(--accent-pale-blue)]">
              <FileText className="h-4 w-4 text-[#2457D6]" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm font-bold sm:text-base">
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
            {!isPdf && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 border border-[#17191C] px-3 py-1.5 text-xs font-semibold hover:bg-[#17191C] hover:text-white"
              >
                {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                {zoomed ? 'Fit View' : 'Zoom'}
              </button>
            )}

            {url && !url.startsWith('data:') && (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#17191C] bg-[var(--accent-lime)] px-3 py-1.5 text-xs font-bold text-[#17191C] hover:bg-[#17191C] hover:text-white"
              >
                <span>Open Original</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate viewer"
              className="flex h-9 w-9 items-center justify-center border border-[#17191C] hover:bg-[#17191C] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="flex-1 overflow-auto bg-[#F1EFE7] p-3 sm:p-5">
          {isPdf ? (
            <iframe
              src={url}
              title={item.title || 'Certificate PDF'}
              className="h-[74vh] w-full border border-[#17191C]/20 bg-white"
            />
          ) : (
            <div className="flex min-h-[50vh] items-center justify-center">
              <img
                src={url}
                alt={item.title || 'Certificate Preview'}
                className={`border border-[#17191C]/15 bg-white shadow-lg transition-transform duration-200 ${
                  zoomed ? 'max-w-none scale-125 cursor-zoom-out' : 'max-h-[75vh] max-w-full object-contain cursor-zoom-in'
                }`}
                onClick={() => setZoomed((z) => !z)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
