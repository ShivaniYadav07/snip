'use client';
import { useState } from 'react';
import { urlService } from '@/lib/api';
import Modal from '@/components/Modal';
import { AlertIcon, SpinnerIcon, TrashIcon } from '@/components/icons';

export default function DeleteUrlModal({ url, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    setError('');
    setDeleting(true);

    try {
      await urlService.remove(url._id);
      onDeleted?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal
      title="Delete this link?"
      description="This can't be undone. Anyone visiting the short link will get a 404."
      onClose={onClose}
    >
      <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
        <p className="font-mono text-sm text-indigo-300">/{url.shortCode}</p>
        <p className="mt-1 truncate text-xs text-slate-500">{url.originalUrl}</p>
        <p className="mt-2 text-xs text-slate-400">{url.clicks ?? 0} clicks recorded</p>
      </div>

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
          Keep it
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400 disabled:opacity-60"
        >
          {deleting ? (
            <SpinnerIcon className="h-4 w-4 animate-spin" />
          ) : (
            <TrashIcon className="h-4 w-4" />
          )}
          {deleting ? 'Deleting…' : 'Delete link'}
        </button>
      </div>
    </Modal>
  );
}
