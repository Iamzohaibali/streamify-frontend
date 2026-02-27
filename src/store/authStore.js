import { create } from 'zustand';
import api from '../api/axios';

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: true, loading: false }),

  // Always fetches fresh user data (storage counts, avatar, etc.)
  fetchMe: async () => {
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.data.user, isAuthenticated: true, loading: false });
    } catch {
      // Only clear auth on initial load (loading: true); don't log out on background refreshes
      if (get().loading) {
        set({ user: null, isAuthenticated: false, loading: false });
      }
    }
  },

  logout: async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    set({ user: null, isAuthenticated: false, loading: false });
  },
}));