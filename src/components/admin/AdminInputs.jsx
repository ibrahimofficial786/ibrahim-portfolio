import { useState } from 'react';
import { Save, Trash2, Upload } from 'lucide-react';
import { deleteAssetRemote, resolveAssetUrl, uploadAssetRemote } from '../../lib/api.js';

export function AdminCard({ title, subtitle, actions, children }) {
  return (
    <div
      className="border-[1.5px] p-5 sm:p-6"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      {(title || actions) && (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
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
      <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
        {label}
      </label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border-[1.5px] px-3.5 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)]"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-primary)',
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
      <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
        {label}
      </label>
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full resize-y border-[1.5px] px-3.5 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)]"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-primary)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
}

export function ItemCrudToolbar({ title, onSave, onDelete, saving, extraActions }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
        {title}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {extraActions}
        {onSave && (
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1 border border-[#17191C] bg-[var(--accent-lime)] px-2.5 py-1 text-[11px] font-bold text-[#17191C] transition-colors hover:bg-[#17191C] hover:text-white disabled:opacity-50"
            title="Save item directly to database"
          >
            <Save className="h-3 w-3" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="border border-rose-600/40 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white"
          title="Delete item"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function FileUploadControl({
  label,
  accept,
  currentUrl,
  currentName,
  onUploaded,
  onClear,
  onError,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const previousUrl = currentUrl;
      const result = await uploadAssetRemote(file);
      onUploaded(result);
      if (previousUrl && previousUrl !== result.url) {
        deleteAssetRemote(previousUrl).catch(() => {});
      }
    } catch (err) {
      const msg = err.message || 'Upload failed.';
      setError(msg);
      if (onError) onError(msg);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async () => {
    if (currentUrl) {
      deleteAssetRemote(currentUrl).catch(() => {});
    }
    onClear();
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2.5">
        <label
          className="inline-flex cursor-pointer items-center gap-2 border-[1.5px] border-[#17191C] px-3.5 py-2 text-xs font-bold transition-colors hover:bg-[#17191C] hover:text-white"
          style={{
            backgroundColor: 'var(--accent-pale-blue)',
            color: '#17191C',
          }}
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? 'Uploading...' : currentUrl ? 'Replace File' : 'Choose Photo or PDF'}
          <input type="file" accept={accept} onChange={handleFile} className="hidden" disabled={uploading} />
        </label>

        {currentUrl && (
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex items-center gap-1.5 border border-rose-600/40 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}

        {currentUrl && (
          <span className="truncate font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {currentName || resolveAssetUrl(currentUrl).split('/').pop()?.split('?')[0]}
          </span>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
