import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Image, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

const ACCEPTED_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
};

export default function UploadModal({ onClose, onSuccess }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((accepted, rejected) => {
    setError('');
    if (rejected.length > 0) {
      const msgs = rejected.map((r) => {
        const name = r.file.name;
        const reason = r.errors[0]?.message ?? 'Invalid file';
        return `${name}: ${reason}`;
      });
      setError(msgs.join(' | '));
      return;
    }
    setFiles((prev) => {
      const combined = [...prev, ...accepted];
      return combined.slice(0, 10); // max 10 files
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: 5 * 1024 * 1024,
    maxFiles: 10,
    multiple: true,
  });

  const removeFile = (idx) =>
    setFiles((prev) => prev.filter((_, i) => i !== idx));

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setError('');
    setProgress(0);

    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));

    try {
      const { data } = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      toast.success(data.message ?? `${files.length} file(s) uploaded!`);
      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ?? 'Upload failed. Please try again.'
      );
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 rounded-2xl w-full max-w-lg border border-gray-700 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            <Upload size={20} className="text-violet-400" />
            Upload Images
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
              ${
                isDragActive
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-gray-600 hover:border-violet-400 hover:bg-gray-800/50'
              }`}
          >
            <input {...getInputProps()} />
            <Upload
              className={`mx-auto mb-3 ${isDragActive ? 'text-violet-400' : 'text-gray-500'}`}
              size={36}
            />
            <p className="text-white font-medium">
              {isDragActive ? 'Drop here!' : 'Drag & drop images or click to select'}
            </p>
            <p className="text-gray-500 text-xs mt-1.5">
              JPG · PNG · GIF · WebP · SVG &nbsp;|&nbsp; Max 5 MB per file &nbsp;|&nbsp; Up to 10 files
            </p>
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 bg-gray-800 rounded-xl p-2.5"
                >
                  <CheckCircle2 size={15} className="text-green-400 shrink-0" />
                  <span className="text-white text-sm truncate flex-1">
                    {file.name}
                  </span>
                  <span className="text-gray-400 text-xs shrink-0">
                    {formatBytes(file.size)}
                  </span>
                  <button
                    onClick={() => removeFile(idx)}
                    className="text-gray-500 hover:text-red-400 transition shrink-0"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              <p className="text-gray-500 text-xs text-right">
                {files.length} file(s) · {formatBytes(totalSize)} total
              </p>
            </div>
          )}

          {/* Upload progress */}
          {uploading && progress > 0 && (
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={!files.length || uploading}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload {files.length > 0 ? `${files.length} file(s)` : 'Files'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}