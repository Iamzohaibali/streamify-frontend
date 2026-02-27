import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function ConfirmModal({ isOpen, onConfirm, onCancel, count = 1 }) {
  if (!isOpen) return null;

  const isBulk = count > 1;
  const title  = isBulk ? `Delete ${count} files?` : 'Delete file?';
  const body   = isBulk
    ? `You are about to permanently delete ${count} files. This action cannot be undone.`
    : 'You are about to permanently delete this file. This action cannot be undone.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in">
        {/* Top accent bar */}
        <div className="h-1 w-full bg-linear-to-r from-red-500 via-red-400 to-orange-400" />

        <div className="p-6">
          {/* Icon + Title */}
          <div className="flex items-start gap-4 mb-4">
            <div className="shrink-0 w-11 h-11 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center">
              <AlertTriangle className="text-red-400" size={22} />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg leading-tight">{title}</h3>
              <p className="text-gray-400 text-sm mt-1 leading-relaxed">{body}</p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800 my-5" />

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onCancel}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-600 transition-all"
            >
              <X size={15} /> Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-500 border border-red-500 hover:border-red-400 transition-all shadow-lg shadow-red-900/30"
            >
              <Trash2 size={15} /> Delete{isBulk ? ` ${count} files` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}