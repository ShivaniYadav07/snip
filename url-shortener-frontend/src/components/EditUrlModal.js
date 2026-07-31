'use client';
import { useState } from 'react';
import { urlService } from '@/lib/api';
import { toDateInput } from '@/lib/format';
import Modal from '@/components/Modal';
import { AlertIcon, SpinnerIcon } from '@/components/icons';

export default function EditUrlModal({ url, onClose, onSaved }) {
  const [originalUrl, setOriginalUrl] = useState(url.originalUrl || '');
  const [expiryDate, setExpiryDate] = useState(toDateInput(url.expiryDate));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await urlService.update(url._id, {
        originalUrl: originalUrl.trim(),
        expiryDate: expiryDate || null
      });
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit link" description={`/${url.shortCode}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <label htmlFor="editOriginalUrl" className="mb-2 block text-sm font-medium text-slate-300">
          Destination URL
        </label>
        <input
          id="editOriginalUrl"
          type="url"
          required
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10"
        />

        <label htmlFor="editExpiryDate" className="mb-2 mt-4 block text-sm font-medium text-slate-300">
          Expires on <span className="font-normal text-slate-500">(leave blank for never)</span>
        </label>
        <input
          id="editExpiryDate"
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition [color-scheme:dark] focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10"
        />

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-3 text-sm text-rose-200">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40 disabled:opacity-60"
          >
            {saving && <SpinnerIcon className="h-4 w-4 animate-spin" />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
