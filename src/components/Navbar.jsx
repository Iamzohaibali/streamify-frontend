import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, Images, Menu, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

function StorageBar() {
  // Subscribe directly so any fetchMe() call re-renders this component
  const user = useAuthStore((s) => s.user);
  const used  = user?.storageUsed  ?? 0;
  const limit = user?.storageLimit ?? 5 * 1024 * 1024;
  const pct   = Math.min(Math.round((used / limit) * 100), 100);
  const mb    = (used / 1024 / 1024).toFixed(2);
  const isHigh = pct > 80;

  return (
    <div className="text-sm text-gray-400 min-w-35">
      <div className="flex justify-between mb-1">
        <span>
          <span className={`font-semibold ${isHigh ? 'text-red-400' : 'text-white'}`}>{mb} MB</span>
          <span className="text-gray-500"> / 5 MB</span>
        </span>
        <span className={`text-xs font-medium ${isHigh ? 'text-red-400' : 'text-gray-500'}`}>{pct}%</span>
      </div>
      <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isHigh ? 'bg-red-500' : 'bg-violet-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Navbar() {
  const user    = useAuthStore((s) => s.user);
  const logout  = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login', { replace: true });
  };

  const avatarFallback = user?.username?.[0]?.toUpperCase() ?? '?';

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 text-white font-bold text-xl shrink-0">
          <Images className="text-violet-400" size={24} />
          <span className="hidden sm:block">Streamify</span>
        </Link>

        {/* Desktop right side */}
        <div className="hidden md:flex items-center gap-6">
          <StorageBar />

          <Link to="/profile" className="flex items-center gap-2 text-gray-300 hover:text-white transition">
            {user?.avatar?.url ? (
              <img src={user.avatar.url} className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/30" alt="avatar" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-sm font-bold text-white">
                {avatarFallback}
              </div>
            )}
            <span className="text-sm font-medium">{user?.username}</span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 transition text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-white p-1" onClick={() => setMenuOpen((o) => !o)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-gray-900 border-t border-gray-800 px-4 py-4 flex flex-col gap-4">
          <StorageBar />
          <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-white transition text-sm">
            Profile
          </Link>
          <button onClick={handleLogout} className="text-red-400 hover:text-red-300 transition text-left text-sm">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}