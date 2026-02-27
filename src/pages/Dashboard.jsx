import { useState, useEffect, useCallback } from 'react';
import { Upload, Trash2, Images, RefreshCw, Search, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import FileCard from '../components/FileCard';
import UploadModal from '../components/UploadModal';
import ConfirmModal from '../components/ConfirmModal';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [files, setFiles]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selected, setSelected]     = useState(new Set());
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch]         = useState('');

  // Per-file deleting state  { fileId: true }
  const [deletingIds, setDeletingIds] = useState({});

  // Confirm modal state
  const [confirmState, setConfirmState] = useState({
    open: false,
    fileId: null,   // single delete
    bulk: false,    // bulk delete
  });

  // const fetchMe = useAuthStore((s) => s.fetchMe);

  const fetchFiles = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/files?page=${page}&limit=20`);
      setFiles(data.data.files);
      setPagination(data.data.pagination);
    } catch (err) {
      if (err.response?.status !== 401) toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFiles(1); }, []); // eslint-disable-line

  // ── Refresh user so Navbar storage bar updates ────────────────────────────
  const refreshUser = () => {
    useAuthStore.setState({ loading: true });
    useAuthStore.getState().fetchMe();
  };

  // ── Selection helpers ─────────────────────────────────────────────────────
  const toggleSelect = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const selectAll = () =>
    setSelected(
      selected.size === files.length ? new Set() : new Set(files.map((f) => f._id))
    );

  // ── Open confirm for single delete ────────────────────────────────────────
  const askDelete = (fileId) =>
    setConfirmState({ open: true, fileId, bulk: false });

  // ── Open confirm for bulk delete ──────────────────────────────────────────
  const askBulkDelete = () =>
    setConfirmState({ open: true, fileId: null, bulk: true });

  const closeConfirm = () =>
    setConfirmState({ open: false, fileId: null, bulk: false });

  // ── Perform single delete ─────────────────────────────────────────────────
  const doDelete = async () => {
    const { fileId } = confirmState;
    closeConfirm();
    setDeletingIds((p) => ({ ...p, [fileId]: true }));
    try {
      await api.delete(`/files/${fileId}`);
      setFiles((prev) => prev.filter((f) => f._id !== fileId));
      setSelected((prev) => { const n = new Set(prev); n.delete(fileId); return n; });
      refreshUser();
      toast.success('File deleted');
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingIds((p) => { const n = { ...p }; delete n[fileId]; return n; });
    }
  };

  // ── Perform bulk delete ───────────────────────────────────────────────────
  const doBulkDelete = async () => {
    const ids = [...selected];
    closeConfirm();
    // Mark all selected as deleting
    const delMap = {};
    ids.forEach((id) => { delMap[id] = true; });
    setDeletingIds((p) => ({ ...p, ...delMap }));
    try {
      await api.delete('/files/bulk', { data: { fileIds: ids } });
      setFiles((prev) => prev.filter((f) => !ids.includes(f._id)));
      setSelected(new Set());
      refreshUser();
      toast.success(`${ids.length} file(s) deleted`);
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Bulk delete failed');
    } finally {
      setDeletingIds((p) => {
        const n = { ...p };
        ids.forEach((id) => delete n[id]);
        return n;
      });
    }
  };

  const handleUploadSuccess = () => {
    fetchFiles(1);
    refreshUser();
  };

  const filtered = search.trim()
    ? files.filter((f) => f.originalName.toLowerCase().includes(search.toLowerCase()))
    : files;

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-white text-2xl font-bold">My Images</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              {pagination.total} file{pagination.total !== 1 ? 's' : ''} total
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {selected.size > 0 && (
              <button
                onClick={askBulkDelete}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition text-sm font-medium"
              >
                <Trash2 size={15} /> Delete ({selected.size})
              </button>
            )}
            <button
              onClick={() => fetchFiles(pagination.page)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition"
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl transition text-sm font-semibold"
            >
              <Upload size={16} /> Upload
            </button>
          </div>
        </div>

        {/* Search + select all */}
        {files.length > 0 && (
          <div className="flex items-center gap-3 mb-5">
            <div className="relative flex-1 max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search files…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition"
              />
            </div>
            <button
              onClick={selectAll}
              className="text-xs text-gray-400 hover:text-white transition px-3 py-2 rounded-xl hover:bg-gray-800"
            >
              {selected.size === files.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array(10).fill(0).map((_, i) => (
              <div key={i} className="aspect-square bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Images className="mx-auto text-gray-700 mb-4" size={64} />
            {search ? (
              <>
                <p className="text-gray-400 text-lg">No results for "{search}"</p>
                <button onClick={() => setSearch('')} className="mt-3 text-violet-400 hover:text-violet-300 text-sm transition">
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-gray-400 text-lg font-medium">No images yet</p>
                <p className="text-gray-600 text-sm mt-1">Upload your first image to get started</p>
                <button
                  onClick={() => setShowUpload(true)}
                  className="mt-4 bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-xl transition font-medium"
                >
                  Upload Images
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map((file) => (
              <FileCard
                key={file._id}
                file={file}
                onDelete={askDelete}
                selected={selected.has(file._id)}
                onSelect={toggleSelect}
                isDeleting={!!deletingIds[file._id]}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && !search && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => fetchFiles(page)}
                className={`w-9 h-9 rounded-xl text-sm font-medium transition ${
                  pagination.page === page ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showUpload && (
        <UploadModal onClose={() => setShowUpload(false)} onSuccess={handleUploadSuccess} />
      )}

      <ConfirmModal
        isOpen={confirmState.open}
        count={confirmState.bulk ? selected.size : 1}
        onCancel={closeConfirm}
        onConfirm={confirmState.bulk ? doBulkDelete : doDelete}
      />
    </div>
  );
}