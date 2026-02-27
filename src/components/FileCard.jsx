import { useState } from 'react';
import { Trash2, Eye, FileImage, X, Calendar, HardDrive, Tag, Image, Loader2 } from 'lucide-react';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function getExtension(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop().toUpperCase() : 'IMG';
}

function FileDetailModal({ file, onClose, onDelete }) {
  const ext = getExtension(file.originalName);
  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-lg truncate pr-4">{file.originalName}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition shrink-0">
            <X size={20} />
          </button>
        </div>
        <div className="bg-gray-950 flex items-center justify-center" style={{ maxHeight: 300, overflow: 'hidden' }}>
          <img src={file.cloudinary.url} alt={file.originalName} className="max-w-full max-h-72 object-contain" />
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1"><Image size={12} /> File Name</div>
              <p className="text-white text-sm font-medium truncate">{file.originalName}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1"><Tag size={12} /> Extension</div>
              <p className="text-violet-400 text-sm font-bold">.{ext.toLowerCase()}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1"><HardDrive size={12} /> File Size</div>
              <p className="text-white text-sm font-medium">{formatBytes(file.size)}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1"><FileImage size={12} /> Type</div>
              <p className="text-white text-sm font-medium truncate">{file.mimeType}</p>
            </div>
          </div>
          <div className="bg-gray-800 rounded-xl p-3">
            <div className="flex items-center gap-2 text-gray-400 text-xs mb-1"><Calendar size={12} /> Uploaded</div>
            <p className="text-white text-sm font-medium">{formatDate(file.createdAt)}</p>
          </div>
          <div className="flex gap-3 pt-1">
            <a
              href={file.cloudinary.url}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-2.5 rounded-xl transition text-sm font-medium"
            >
              <Eye size={16} /> View Full Size
            </a>
            <button
              onClick={() => { onDelete(file._id); onClose(); }}
              className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl transition text-sm font-medium"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FileCard({ file, onDelete, selected, onSelect, isDeleting }) {
  const [showDetail, setShowDetail] = useState(false);
  const [imgError, setImgError]     = useState(false);
  const ext = getExtension(file.originalName);

  return (
    <>
      <div
        className={`relative group bg-gray-800 rounded-xl overflow-hidden border-2 transition-all
          ${selected    ? 'border-violet-500' : 'border-transparent hover:border-gray-600'}
          ${isDeleting  ? 'opacity-50 pointer-events-none' : ''}`}
      >
        {/* Deleting overlay */}
        {isDeleting && (
          <div className="absolute inset-0 z-20 bg-gray-900/70 flex flex-col items-center justify-center gap-2 rounded-xl">
            <Loader2 className="text-red-400 animate-spin" size={28} />
            <span className="text-red-300 text-xs font-medium">Deleting…</span>
          </div>
        )}

        {/* Checkbox */}
        <div className="absolute top-2 left-2 z-10" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(file._id)}
            className="w-4 h-4 accent-violet-500 cursor-pointer"
          />
        </div>

        {/* Extension badge */}
        <div className="absolute top-2 right-2 z-10 bg-black/60 text-xs text-violet-300 font-bold px-2 py-0.5 rounded-md">
          {ext}
        </div>

        {/* Image */}
        <div
          className="aspect-square bg-gray-900 flex items-center justify-center overflow-hidden cursor-pointer"
          onClick={() => setShowDetail(true)}
        >
          {!imgError ? (
            <img
              src={file.cloudinary.url}
              alt={file.originalName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImgError(true)}
            />
          ) : (
            <FileImage className="text-gray-600" size={48} />
          )}
        </div>

        {/* Info bar */}
        <div className="p-3 cursor-pointer" onClick={() => setShowDetail(true)}>
          <p className="text-white text-sm font-medium truncate">{file.originalName}</p>
          <div className="flex items-center justify-between mt-1">
            <p className="text-gray-400 text-xs">{formatBytes(file.size)}</p>
            <p className="text-gray-500 text-xs">
              {new Date(file.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Hover actions */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 pointer-events-none group-hover:pointer-events-auto">
          <button
            onClick={(e) => { e.stopPropagation(); setShowDetail(true); }}
            className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(file._id); }}
            className="p-2 bg-red-500/70 hover:bg-red-500 rounded-lg text-white transition"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {showDetail && (
        <FileDetailModal file={file} onClose={() => setShowDetail(false)} onDelete={onDelete} />
      )}
    </>
  );
}