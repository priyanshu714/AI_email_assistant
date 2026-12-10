import { create } from 'zustand';

const storedToken = localStorage.getItem('mailmate_token');
const storedUser = (() => {
  try {
    const raw = localStorage.getItem('mailmate_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

export const useAuthStore = create((set) => ({
  user: storedUser,
  token: storedToken,
  isAuthenticated: Boolean(storedToken && storedUser),

  setAuth: (user, token) => {
    localStorage.setItem('mailmate_token', token);
    localStorage.setItem('mailmate_user', JSON.stringify(user));
    set({
      user,
      token,
      isAuthenticated: true,
    });
  },

  logout: () => {
    localStorage.removeItem('mailmate_token');
    localStorage.removeItem('mailmate_user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },
}));
