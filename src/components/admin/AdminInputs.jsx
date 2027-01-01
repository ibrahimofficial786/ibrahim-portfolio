import { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { fileToDataUrl, uploadAssetRemote } from '../../lib/api.js';

export function AdminCard({ title, subtitle, actions, children }) {
  return (
    <div className="surface-card rounded-2xl p-5 sm:p-6">
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            {title && (
              <h3 className="font-display text-base font-bold sm:text-lg" style={{ color: 'var(--text-primary)' }}>
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export function Field({ label, value, onChange, placeholder, type = 'text', hint }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)]"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
        }}
      />
      {hint && (
        <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextArea({ label, value, onChange, rows = 3, placeholder }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)]"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
}

export function FileUploadControl({
  label,
  accept,
  currentUrl,
  currentName,
  backendConnected,
  localEditingMode,
  onUploaded,
  onClear,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const result =
        backendConnected && !localEditingMode
          ? await uploadAssetRemote(file)
          : await fileToDataUrl(file);
      onUploaded(result);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2.5">
        <label
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-white/[0.05]"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
            background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
            color: 'var(--accent-secondary)',
          }}
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? 'Uploading...' : currentUrl ? 'Replace File' : 'Upload File'}
          <input type="file" accept={accept} onChange={handleFile} className="hidden" disabled={uploading} />
        </label>

        {currentUrl && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}

        {currentUrl && (
          <span className="truncate font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {currentName || (currentUrl.startsWith('data:') ? 'Attached locally' : currentUrl.split('/').pop())}
          </span>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
    </div>
  );
}
