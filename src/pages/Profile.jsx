import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Save, Lock, Trash2, ArrowLeft, HardDrive } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import DeleteAccountModal from '../components/DeleteAccountModal'; // Import the modal

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const fileRef = useRef();

  const [username, setUsername] = useState(user?.username ?? '');
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false); // Modal state

  const storageUsed = user?.storageUsed ?? 0;
  const storageLimit = user?.storageLimit ?? 5 * 1024 * 1024;
  const storagePercent = Math.min(Math.round((storageUsed / storageLimit) * 100), 100);
  const isHigh = storagePercent > 80;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Only images are allowed');
    if (file.size > 5 * 1024 * 1024) return toast.error('Avatar must be under 5 MB');

    setAvatarLoading(true);
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      await api.put('/auth/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // Force re-fetch so avatar URL updates globally
      useAuthStore.setState({ loading: true });
      await fetchMe();
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to update avatar');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!username.trim()) return toast.error('Username cannot be empty');
    if (username.trim().length < 3) return toast.error('Username must be at least 3 characters');

    setProfileLoading(true);
    try {
      await api.put('/auth/update-profile', { username: username.trim() });
      useAuthStore.setState({ loading: true });
      await fetchMe();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword) return toast.error('Current password is required');
    if (passwords.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (passwords.currentPassword === passwords.newPassword)
      return toast.error('New password must be different');

    setPassLoading(true);
    try {
      await api.put('/auth/change-password', passwords);
      toast.success('Password changed. Please login again.');
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Password change failed');
    } finally {
      setPassLoading(false);
    }
  };

  // Updated delete handler that uses the modal
  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await api.delete('/auth/delete-account');
      await logout();
      toast.success('Account deleted successfully');
      navigate('/login', { replace: true });
      setIsDeleteModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to delete account');
    } finally {
      setDeleteLoading(false);
    }
  };

  const avatarFallback = user?.username?.[0]?.toUpperCase() ?? '?';

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition text-sm"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <h1 className="text-white text-2xl font-bold mb-6">Profile Settings</h1>

        {/* ── Avatar card ───────────────────────────────── */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 mb-4">
          <h2 className="text-white font-semibold mb-4">Avatar</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              {user?.avatar?.url ? (
                <img
                  src={user.avatar.url}
                  className="w-20 h-20 rounded-full object-cover ring-2 ring-violet-500/40"
                  alt="avatar"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-violet-600 flex items-center justify-center text-2xl font-bold text-white">
                  {avatarFallback}
                </div>
              )}
              <button
                onClick={() => fileRef.current?.click()}
                disabled={avatarLoading}
                className="absolute bottom-0 right-0 bg-violet-600 hover:bg-violet-700 p-1.5 rounded-full text-white transition disabled:opacity-60"
                title="Change avatar"
              >
                {avatarLoading ? (
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera size={14} />
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <p className="text-white font-semibold">{user?.username}</p>
              <p className="text-gray-400 text-sm">{user?.email}</p>
              <p className="text-gray-500 text-xs mt-1">
                Member since{' '}
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                    })
                  : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* ── Storage card ──────────────────────────────── */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 mb-4">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <HardDrive size={18} className="text-violet-400" /> Storage
          </h2>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-300 font-medium">
              {(storageUsed / 1024 / 1024).toFixed(2)} MB used
            </span>
            <span className="text-gray-500">5 MB limit</span>
          </div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isHigh ? 'bg-red-500' : 'bg-violet-500'
              }`}
              style={{ width: `${storagePercent}%` }}
            />
          </div>
          <p
            className={`text-xs mt-2 ${isHigh ? 'text-red-400' : 'text-gray-400'}`}
          >
            {storagePercent}% used
            {isHigh && ' — Running low on storage!'}
          </p>
        </div>

        {/* ── Update username ───────────────────────────── */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 mb-4">
          <h2 className="text-white font-semibold mb-4">Update Profile</h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">
                Username
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                minLength={3}
                maxLength={20}
                placeholder="Enter username"
              />
            </div>
            <button
              type="submit"
              disabled={profileLoading}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl transition font-medium"
            >
              <Save size={16} />
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* ── Change password ───────────────────────────── */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 mb-4">
          <h2 className="text-white font-semibold mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">
                Current Password
              </label>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
                }
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                autoComplete="current-password"
                required
              />
            </div>
            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">
                New Password
              </label>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, newPassword: e.target.value }))
                }
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
            <button
              type="submit"
              disabled={passLoading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl transition font-medium"
            >
              <Lock size={16} />
              {passLoading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>

        {/* ── Danger zone ───────────────────────────────── */}
        <div className="bg-gray-900 rounded-2xl border border-red-900/40 p-6">
          <h2 className="text-red-400 font-semibold mb-2">Danger Zone</h2>
          <p className="text-gray-400 text-sm mb-4">
            Permanently delete your account and all uploaded files. This action
            cannot be undone.
          </p>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            disabled={deleteLoading}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl transition font-medium"
          >
            <Trash2 size={16} />
            {deleteLoading ? 'Deleting...' : 'Delete Account'}
          </button>
        </div>
      </div>

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        deleteLoading={deleteLoading}
      />
    </div>
  );
}