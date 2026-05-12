import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/client';

const useAuth = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (username, password) => {
        set({ isLoading: true, error: null });
        try {
          // The FastAPI OAuth2PasswordRequestForm expects form-data
          const formData = new URLSearchParams();
          formData.append('username', username);
          formData.append('password', password);
          
          const response = await api.post('/auth/login', formData, {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          });
          
          const { access_token, staff } = response.data;
          
          localStorage.setItem('token', access_token);
          set({
            user: staff,
            token: access_token,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (err) {
          set({
            error: err.response?.data?.detail || 'Login failed',
            isLoading: false,
          });
          return false;
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'terrasuite-auth', // name of item in the storage (must be unique)
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }), // only save these fields
    }
  )
);

// Listen for the custom event from the axios interceptor
window.addEventListener('auth-expired', () => {
  useAuth.getState().logout();
});

export default useAuth;
