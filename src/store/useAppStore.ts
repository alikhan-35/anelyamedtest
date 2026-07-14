"use client";

import { create } from "zustand";
import { storageService } from "@/services/storageService";
import type { ActiveAttempt, AttemptResult } from "@/types/test";

interface AppStore {
  activeAttempt: ActiveAttempt | null;
  history: AttemptResult[];
  hydrate: () => void;
  setActiveAttempt: (attempt: ActiveAttempt | null) => void;
  saveResult: (result: AttemptResult) => void;
  removeResult: (resultId: string) => void;
  clearHistory: () => void;
  replaceHistory: (history: AttemptResult[]) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  activeAttempt: null,
  history: [],

  hydrate: () => {
    const data = storageService.load();
    set({ activeAttempt: data.activeAttempt, history: data.history });
  },

  setActiveAttempt: (attempt) => {
    const data = storageService.setActiveAttempt(attempt);
    set({ activeAttempt: data.activeAttempt, history: data.history });
  },

  saveResult: (result) => {
    const data = storageService.addResult(result);
    set({ activeAttempt: data.activeAttempt, history: data.history });
  },

  removeResult: (resultId) => {
    const data = storageService.removeResult(resultId);
    set({ activeAttempt: data.activeAttempt, history: data.history });
  },

  clearHistory: () => {
    const data = storageService.clearHistory();
    set({ activeAttempt: data.activeAttempt, history: data.history });
  },

  replaceHistory: (history) => {
    const data = storageService.replaceHistory(history);
    set({ activeAttempt: data.activeAttempt, history: data.history });
  }
}));
