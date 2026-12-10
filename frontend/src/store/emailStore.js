import { create } from 'zustand';

export const useEmailStore = create((set) => ({
  generatedEmail: null,
  isGenerating: false,
  history: [],

  setGeneratedEmail: (email) => set({ generatedEmail: email }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  clearGenerated: () => set({ generatedEmail: null }),

  updateGeneratedEmail: (updates) =>
    set((state) => ({
      generatedEmail: state.generatedEmail
        ? { ...state.generatedEmail, ...updates }
        : null,
    })),

  setHistory: (history) => set({ history }),
  removeHistoryItem: (id) =>
    set((state) => ({
      history: state.history.filter((item) => item._id !== id),
    })),
}));
