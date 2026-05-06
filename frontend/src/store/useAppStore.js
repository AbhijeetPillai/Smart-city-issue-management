import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAppStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      theme: 'light',
      issues: [],
      categories: [],
      isReportModalOpen: false,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),

      login: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),

      toggleTheme: () => set((state) => {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.classList.remove(state.theme);
        document.documentElement.classList.add(newTheme);
        return { theme: newTheme };
      }),

      setIssues: (issues) => set({ issues }),
      addIssue: (issue) => set((state) => ({ issues: [issue, ...state.issues] })),
      updateIssue: (updated) => set((state) => ({
        issues: state.issues.map(i => i.id === updated.id ? updated : i),
      })),
      removeIssue: (id) => set((state) => ({
        issues: state.issues.filter(i => i.id !== id),
      })),

      setCategories: (categories) => set({ categories }),
      openReportModal: () => set({ isReportModalOpen: true }),
      closeReportModal: () => set({ isReportModalOpen: false }),
    }),
    {
      name: 'civicpulse-auth',
      partialize: (state) => ({ user: state.user, token: state.token, theme: state.theme }),
    }
  )
);
